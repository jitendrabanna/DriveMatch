import { BadRequestException,ConflictException,NotFoundException } from '@nestjs/common';
import { Kysely,PostgresDialect,sql,Transaction } from 'kysely';
import { createCipheriv,createDecipheriv,createHash,createHmac,randomBytes,randomUUID,scryptSync,timingSafeEqual } from 'node:crypto';
import { mkdirSync,readFileSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Pool } from 'pg';
export type DB = Record<string, any>;
export type Tx = Transaction<DB>;
export const settings = JSON.parse(readFileSync(process.env.SETTINGS_FILE || '/run/settings.json', 'utf8'));
if (!/^[a-f0-9]{64}$/.test(settings.key || '') || !/^[a-f0-9]{48}$/.test(settings.dbPassword || ''))
    throw new Error('Local key/credential configuration is missing or invalid. Restore the existing private settings; do not regenerate keys.');
export const pool = new Pool({ host: process.env.DB_HOST || 'postgres', port: Number(process.env.DB_PORT || 5432), database: process.env.DB_NAME || 'drivematch', user: 'drivematch_runtime', password: settings.dbPassword, max: 8 });
export const db = new Kysely<DB>({ dialect: new PostgresDialect({ pool }) });
export const storage = process.env.STORAGE_DIR || '/app/storage';
mkdirSync(storage, { recursive: true });
export const hash = (v: string | Buffer) => createHash('sha256').update(v).digest('hex');
export const hmac = (v: string) => createHmac('sha256', settings.key).update(v).digest('hex');
export function passwordHash(password: string, salt = randomBytes(16).toString('hex')) { return `${salt}:${scryptSync(password, salt, 32).toString('hex')}`; }
export function passwordValid(password: string, stored: string) { const [salt, value] = stored.split(':'); const candidate = passwordHash(password, salt).split(':')[1]; return value.length === candidate.length && timingSafeEqual(Buffer.from(value), Buffer.from(candidate)); }
export function encrypt(value: string) { const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', Buffer.from(settings.key, 'hex'), iv); const bytes = Buffer.concat([c.update(value, 'utf8'), c.final()]); return Buffer.concat([iv, c.getAuthTag(), bytes]).toString('base64'); }
export function decrypt(value: string | null) { if (!value)
    return ''; const b = Buffer.from(value, 'base64'), c = createDecipheriv('aes-256-gcm', Buffer.from(settings.key, 'hex'), b.subarray(0, 12)); c.setAuthTag(b.subarray(12, 28)); return Buffer.concat([c.update(b.subarray(28)), c.final()]).toString('utf8'); }
export function objectWrite(bytes: Buffer) { const key = randomUUID(); writeFileSync(join(storage, key), bytes, { flag: 'wx', mode: 0o600 }); if (hash(readFileSync(join(storage, key))) !== hash(bytes))
    throw new Error('Object integrity failure'); return key; }
export function objectRead(key: string, sha?: string) { if (!/^[a-f0-9-]{36}$/.test(key))
    throw new NotFoundException(); const b = readFileSync(join(storage, key)); if (sha && hash(b) !== sha)
    throw new ConflictException('Original hash changed; document is blocked.'); return b; }
export function privateWrite(value: unknown) { return objectWrite(Buffer.from(encrypt(JSON.stringify(value)))); }
export function privateRead(key: string, sha?: string) { return JSON.parse(decrypt(objectRead(key, sha).toString())); }
export const uuid = () => randomUUID();
export function requireValue(ok: unknown, message: string): asserts ok { if (!ok)
    throw new BadRequestException(message); }
export async function tenant<T>(tenantId: string, fn: (tx: Tx) => Promise<T>) { requireValue(typeof tenantId === 'string' && /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(tenantId), 'Invalid server tenant context.'); return db.transaction().execute(async (tx) => { await sql `select set_config('app.tenant_id',${tenantId},true)`.execute(tx); return fn(tx); }); }
export type Actor = {
    tenant: string;
    user: string;
    branch: string;
    session: string;
    csrf: string;
    name: string;
};
export const insert = (tx: Tx, table: string, tenantId: string, values: any) => tx.insertInto(table).values({ id: uuid(), tenant_id: tenantId, ...values }).returningAll().executeTakeFirstOrThrow();
