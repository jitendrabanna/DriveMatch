import {assertAttachmentRevision,assertCurrentReservation,GENERAL_ATTACHMENT} from './attachment.js';
export {attachmentRead,clearAttachment} from './attachment.js';
import { sampleFilename } from '../../shared/document-samples.js';
import { NotFoundException } from '@nestjs/common';
import { spawn } from 'node:child_process';
import { readFileSync,unlinkSync,existsSync } from 'node:fs';
import net from 'node:net';
import { join } from 'node:path';
import { PDFDocument,StandardFonts,rgb } from 'pdf-lib';
import sharp from 'sharp';
import { Actor,Tx,decrypt,encrypt,hash,insert,objectRead,objectWrite,requireValue,storage,tenant,uuid } from '../../shared/platform.js';
import { application,bump,invalidate,current } from '../application/state.js';
import { audit } from '../audit/service.js';
import { permission,workerPermission } from '../identity/authorization.js';
import { guardEnvironment,simulationBoundary } from '../simulation/service.js';
export async function clamd(command: string, bytes?: Buffer) { return new Promise<string>((resolve, reject) => { const s = net.connect({ host: process.env.CLAM_HOST || 'scanner', port: 3310 }), parts: Buffer[] = []; s.setTimeout(15000, () => s.destroy(new Error('SCANNER_TIMEOUT'))); s.on('connect', () => { s.write('z' + command + '\0'); if (bytes) {
    for (let offset = 0; offset < bytes.length; offset += 65536) {
        const chunk = bytes.subarray(offset, offset + 65536), size = Buffer.alloc(4);
        size.writeUInt32BE(chunk.length);
        s.write(size);
        s.write(chunk);
    }
    s.write(Buffer.alloc(4));
} }); s.on('data', d => { parts.push(d); if (d.includes(0)) {
    s.end();
    resolve(Buffer.concat(parts).toString().replace(/\0/g, ''));
} }); s.on('error', reject); s.on('end', () => resolve(Buffer.concat(parts).toString().replace(/\0/g, ''))); }); }
export function scannerVersion(version: string) { const parts = version.split('/'), date = new Date(parts.slice(2).join('/')); if (!Number.isFinite(date.getTime()) || Date.now() - date.getTime() > 72 * 3600000 || date.getTime() > Date.now() + 86400000)
    throw new Error('SCANNER_DEFINITIONS_STALE_OR_UNKNOWN'); return { engine: 'ClamAV', engine_version: parts[0], signature_version: parts[1], signature_date: date }; }
export async function antivirus(bytes: Buffer) { const provenance = scannerVersion(await clamd('VERSION')); const result = await clamd('INSTREAM', bytes); return { ...provenance, verdict: result.endsWith('OK') ? 'CLEAN' : result.includes('FOUND') ? 'INFECTED' : 'UNKNOWN', reason: result.endsWith('OK') ? 'Engine scanned exact uploaded bytes.' : result.slice(0, 200) }; }
function run(command: string, args: string[], timeout = 12000) { return new Promise<string>((resolve, reject) => { const p = spawn(command, args, { stdio: ['ignore', 'pipe', 'ignore'] }), out: Buffer[] = []; let count = 0; const timer = setTimeout(() => { p.kill('SIGKILL'); reject(new Error('PARSER_RESOURCE_LIMIT')); }, timeout); p.stdout.on('data', d => { count += d.length; if (count > 65536)
    p.kill('SIGKILL');
else
    out.push(d); }); p.on('error', e => { clearTimeout(timer); reject(e); }); p.on('close', code => { clearTimeout(timer); code === 0 ? resolve(Buffer.concat(out).toString()) : reject(new Error('MALFORMED_OR_UNSUPPORTED_FILE')); }); }); }
export async function validateBytes(bytes: Buffer, mime: string) { requireValue(bytes.length > 0 && bytes.length <= 10485760, 'Files must be between 1 byte and 10 MiB.'); const pdf = bytes.subarray(0, 5).toString() === '%PDF-', png = bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), jpg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255; requireValue((pdf && mime === 'application/pdf') || (png && mime === 'image/png') || (jpg && mime === 'image/jpeg'), 'File content does not match an allowed PDF, PNG or JPEG type.'); if (pdf) {
    const key = objectWrite(bytes);
    try {
        const info = await run('pdfinfo', [join(storage, key)]);
        const pages = Number(info.match(/Pages:\s+(\d+)/)?.[1]);
        requireValue(pages > 0 && pages <= 20, 'PDF must contain at most 20 pages.');
        requireValue(!/Encrypted:\s+yes/.test(info), 'Encrypted PDFs cannot be reviewed.');
        requireValue(!/\/(JavaScript|JS|OpenAction|AA|Launch|EmbeddedFiles|RichMedia)\b/.test(bytes.toString('latin1')), 'Active or embedded PDF content is not permitted.');
        return pages;
    }
    finally {
        unlinkSync(join(storage, key));
    }
}
else {
    const image = sharp(bytes, { limitInputPixels: 25000000, failOn: 'error' });
    const meta = await image.metadata();
    requireValue(meta.width && meta.height && meta.width * meta.height <= 25000000, 'Image exceeds 25 megapixels.');
    await image.resize({ width: 1200, height: 1200, fit: 'inside' }).png().toBuffer();
    return 1;
} }
export async function samples(a: Actor, id: string) { return tenant(a.tenant, async (tx) => { await permission(tx, a, 'document.read'); const app = await application(tx, a, id, true); requireValue(app.dm_reference, 'Select an offer and create the lead first.'); const c = await tx.selectFrom('customers').selectAll().where('id', '=', app.customer_id).executeTakeFirstOrThrow(); const types = await tx.selectFrom('application_document_requirements as r').innerJoin('document_types as t', 't.id', 'r.document_type_id').select(['t.id', 't.code', 't.name']).where('r.application_id', '=', id).where('r.is_current', '=', true).execute(); const quote = await current(tx, 'application_vehicle_quotes', id); requireValue(quote, 'Save the vehicle quotation first.');
const vehicle = await tx.selectFrom('vehicle_prices as p').innerJoin('vehicle_variants as v','v.id','p.variant_id').innerJoin('vehicle_models as m','m.id','v.model_id').innerJoin('vehicle_brands as b','b.id','m.brand_id').select(['b.name as brand','m.name as model','v.name as variant']).where('p.id','=',quote.price_id).executeTakeFirstOrThrow();
const vehicleName = [vehicle.brand,vehicle.model,vehicle.variant,quote.colour].join(' / ');
const result = []; for (const type of types) {
    const pdf = await PDFDocument.create(), page = pdf.addPage([595, 842]), font = await pdf.embedFont(StandardFonts.Helvetica), bold = await pdf.embedFont(StandardFonts.HelveticaBold);
    page.drawRectangle({ x: 0, y: 720, width: 595, height: 122, color: rgb(.07, .17, .30) });
    page.drawText('INOFICIA | DRIVEMATCH', { x: 42, y: 790, size: 18, font: bold, color: rgb(1, 1, 1) });
    page.drawText('FICTIONAL DEMONSTRATION - NOT A REAL RECORD', { x: 42, y: 755, size: 10, font, color: rgb(.7, .9, 1) });
    page.drawText(type.name, { x: 42, y: 660, size: 24, font: bold, color: rgb(.07, .17, .3) });
    const date = new Date().toISOString().slice(0, 10), amount = type.code === 'TOKEN' ? '10000.00' : app.requested_loan;
    const lines = [['Purchase reference', app.dm_reference], ['Fictional customer', c.full_name], ['Customer code', c.code], ['Vehicle', vehicleName], ['Quote version / on-road INR', 'v'+quote.version+' / '+quote.on_road_total], ['Amount (INR)', amount], ['Document date', date]];
    lines.forEach(([label, value], i) => { page.drawText(label, { x: 42, y: 610 - i * 61, size: 10, font, color: rgb(.35, .4, .5) }); page.drawText(String(value), { x: 42, y: 590 - i * 61, size: label === 'Vehicle' ? 11 : 15, font: bold, color: rgb(.07, .17, .3) }); });
    page.drawText('DEMO SAMPLE - NO IDENTITY, CREDIT OR PAYMENT VERIFICATION', { x: 42, y: 90, size: 10, font: bold, color: rgb(.55, .15, .12) });
    page.drawText('Upload, safety scan and human review are still required.', { x: 42, y: 65, size: 10, font });
    const bytes = Buffer.from(await pdf.save()), key = objectWrite(bytes), f = await insert(tx, 'document_fixtures', a.tenant, { application_id: id, document_type_id: type.id, sha256: hash(bytes), object_key: key, fixture_version: 'pdf-fixture-v2', quote_id: quote.id, expected_vehicle: vehicleName, created_by: a.user, expected_reference: app.dm_reference, expected_customer: c.code, expected_amount: amount, expected_date: date });
    result.push({ id: f.id, name: sampleFilename(type.code, app.dm_reference), typeId: type.id });
} await audit(tx, a, 'DEMO_SAMPLES_GENERATED', id); return result; }); }
export async function sampleRead(a: Actor, id: string) { return tenant(a.tenant, async (tx) => { await permission(tx, a, 'document.read'); const f = await tx.selectFrom('document_fixtures as f').innerJoin('document_types as t','t.id','f.document_type_id').selectAll('f').select('t.code as type_code').where('f.id', '=', id).executeTakeFirst(); if (!f)
    throw new NotFoundException(); await application(tx, a, f.application_id); return {bytes: objectRead(f.object_key, f.sha256), name: sampleFilename(f.type_code, f.expected_reference)}; }); }
export async function reserve(a: Actor, id: string, b: any) { return tenant(a.tenant, async (tx) => { await permission(tx, a, 'purchase.write'); const app = await application(tx, a, id, true); requireValue(app.dm_reference, 'Create a lead before uploading evidence.');
const general=b.slot==='GENERAL';
if(general){await simulationBoundary(tx,a.branch,app.simulation_dataset_id);const type=await tx.selectFrom('document_types').select('id').where('code','=',GENERAL_ATTACHMENT).where('active','=',true).executeTakeFirstOrThrow();b={...b,typeId:type.id};}
 requireValue(typeof b.key === 'string' && /^[a-zA-Z0-9-]{8,80}$/.test(b.key), 'Invalid upload operation key.'); const prior = await tx.selectFrom('upload_reservations').selectAll().where('application_id', '=', id).where('operation_key', '=', b.key).executeTakeFirst(); if (prior) {
    requireValue(prior.sha256 === b.sha256 && Number(prior.byte_count) === b.size && prior.document_type_id === b.typeId && prior.mime_type === b.mime && prior.file_name === b.name, 'This upload key already belongs to different bytes or checklist item.');
    requireValue((prior.attachment_revision!=null)===general,'Upload slot mismatch.');
    return { id: prior.id, state: prior.state, versionId: prior.document_version_id,revision:prior.attachment_revision };
} requireValue(typeof b.name === 'string' && b.name.length <= 160 && !/[\\/\x00-\x1f]/.test(b.name) && b.name !== '.' && b.name !== '..', 'Use a plain filename without directories.'); requireValue(/^[a-f0-9]{64}$/.test(b.sha256) && Number.isInteger(b.size) && b.size > 0 && b.size <= 10485760, 'Invalid size or hash; maximum is 10 MiB.'); requireValue(['application/pdf', 'image/png', 'image/jpeg'].includes(b.mime), 'Use PDF, PNG or JPEG.'); let slot:any=null;
if(general){slot=await tx.selectFrom('purchase_attachment_slots').selectAll().where('application_id','=',id).executeTakeFirst();assertAttachmentRevision(slot,b.revision);}
else {const type=await tx.selectFrom('document_types').select('code').where('id','=',b.typeId).executeTakeFirst();requireValue(type?.code!==GENERAL_ATTACHMENT,'Use the optional attachment slot.');const req=await tx.selectFrom('application_document_requirements').select('id').where('application_id','=',id).where('document_type_id','=',b.typeId).where('is_current','=',true).executeTakeFirst();requireValue(req,'This document type is not in the current checklist.');}
const old = await tx.selectFrom('documents').select('id').where('application_id', '=', id).where('document_type_id', '=', b.typeId).executeTakeFirst(); const row = await insert(tx, 'upload_reservations', a.tenant, { application_id: id, document_type_id: b.typeId, document_id: old?.id || null, operation_key: b.key, sha256: b.sha256, byte_count: b.size, file_name: b.name, mime_type: b.mime, state: 'RESERVED', attachment_revision:general?(slot?.revision||0)+1:null, expires_at: new Date(Date.now() + 3600000) }); if(general){await tx.insertInto('purchase_attachment_slots').values({tenant_id:a.tenant,application_id:id,revision:row.attachment_revision,active_version_id:slot?.active_version_id||null,pending_reservation_id:row.id}).onConflict(oc=>oc.columns(['tenant_id','application_id']).doUpdateSet({revision:row.attachment_revision,pending_reservation_id:row.id,updated_at:new Date()})).execute();await invalidate(tx,a,app,false);await bump(tx,a,app);await audit(tx,a,'OPTIONAL_UPLOAD_STARTED',id);}
return { id: row.id, state: row.state,revision:row.attachment_revision }; }); }
export async function upload(a: Actor, id: string, bytes: Buffer) { return tenant(a.tenant, async (tx) => { const r = await tx.selectFrom('upload_reservations').selectAll().where('id', '=', id).forUpdate().executeTakeFirst(); requireValue(r, 'Upload reservation not found.'); await permission(tx, a, 'purchase.write'); await application(tx, a, r.application_id, true); requireValue(bytes.length === Number(r.byte_count) && hash(bytes) === r.sha256, 'Uploaded bytes do not match the reserved size/hash.'); if (r.state === 'FINALIZED')
    return { state: r.state }; await assertCurrentReservation(tx,r); requireValue(new Date(r.expires_at) > new Date(), 'Upload expired. Start a fresh reservation.'); if (r.object_key) {
    objectRead(r.object_key, r.sha256);
    return { state: r.state };
} const key = objectWrite(bytes); await tx.updateTable('upload_reservations').set({ object_key: key, state: 'RECEIVED' }).where('id', '=', id).execute(); return { state: 'RECEIVED' }; }); }
export async function finalize(a: Actor, id: string) { return tenant(a.tenant, async (tx) => { const r = await tx.selectFrom('upload_reservations').selectAll().where('id', '=', id).forUpdate().executeTakeFirst(); requireValue(r, 'Upload reservation not found.'); await permission(tx, a, 'purchase.write'); const app = await application(tx, a, r.application_id, true); if (r.state === 'FINALIZED')
    return { versionId: r.document_version_id }; await assertCurrentReservation(tx,r); requireValue(r.state === 'RECEIVED' && r.object_key && new Date(r.expires_at) > new Date(), 'Upload is incomplete or expired; retry the original file.'); objectRead(r.object_key, r.sha256); const requirement=await tx.selectFrom('application_document_requirements').select('id').where('application_id','=',app.id).where('document_type_id','=',r.document_type_id).where('is_current','=',true).executeTakeFirst(); requireValue(r.attachment_revision!=null||requirement,'This checklist changed; start an upload for the current requirement.');
// Application row is locked: independently reserved uploads must resolve the same document.
const existingDocument=await tx.selectFrom('documents').select('id').where('application_id','=',app.id).where('document_type_id','=',r.document_type_id).executeTakeFirst(); let doc = existingDocument?.id; if (!doc) {
    const d = await insert(tx, 'documents', a.tenant, { branch_id: a.branch, customer_id: app.customer_id, document_type_id: r.document_type_id, application_id: app.id, display_name: r.file_name, capture_source: 'UPLOAD', received_at: new Date(), lifecycle: 'ACTIVE', deletion_status: 'RETAINED' });
    doc = d.id;
} const prior = await tx.selectFrom('document_versions').select('version').where('document_id', '=', doc).orderBy('version', 'desc').executeTakeFirst(); const v = await insert(tx, 'document_versions', a.tenant, { document_id: doc, version: (prior?.version || 0) + 1, file_name: r.file_name, mime_type: r.mime_type, byte_count: r.byte_count, sha256: r.sha256, object_key: r.object_key, scan_status: 'PENDING', uploaded_at: new Date() }); await tx.updateTable('document_lead_matches').set({ status: 'SUPERSEDED', superseded_at: new Date() }).where('document_id', '=', doc).where('superseded_at', 'is', null).execute(); await tx.updateTable('upload_reservations').set({ state: 'FINALIZED', document_id: doc, document_version_id: v.id }).where('id', '=', id).execute(); await invalidate(tx, a, app, false); await bump(tx, a, app); await audit(tx, a, 'DOCUMENT_VERSION_UPLOADED', app.id); return { versionId: v.id }; }); }
export async function processDocument(tx: Tx, tenantId: string, candidate: any) {
    guardEnvironment();
    const v = await tx.selectFrom('document_versions').selectAll().where('id','=',candidate.id).where('tenant_id','=',tenantId).where('scan_status','=','PENDING').forUpdate().executeTakeFirst();
    if (!v) return;
    const owner = await tx.selectFrom('documents as d').innerJoin('finance_applications as a','a.id','d.application_id').select(['a.branch_id','a.salesperson_id','a.simulation_dataset_id','a.id as application_id','a.last_submitted_at','d.document_type_id']).where('d.id','=',v.document_id).executeTakeFirstOrThrow();
    try {
        await simulationBoundary(tx,owner.branch_id,owner.simulation_dataset_id);
        await workerPermission(tx,{user:owner.salesperson_id,branch:owner.branch_id},'purchase.write');
    } catch {
        await insert(tx,'document_scan_runs',tenantId,{document_version_id:v.id,sha256:v.sha256,engine:'PROCESSING_BOUNDARY',verdict:'BLOCKED',reason:'Current staff permission or local simulation boundary is unavailable. No file was opened.',scanned_at:new Date()});
        await tx.updateTable('document_versions').set({scan_status:'BLOCKED'}).where('id','=',v.id).execute(); return;
    }
    const type=await tx.selectFrom('document_types').select('code').where('id','=',owner.document_type_id).executeTakeFirstOrThrow();
    const general=type.code===GENERAL_ATTACHMENT;
    let pageCount=1;
    let bytes = Buffer.alloc(0);
    let scan: any;
    try {
        bytes = objectRead(v.object_key, v.sha256);
        scan = await antivirus(bytes);
        if(scan.verdict === 'CLEAN') { try { pageCount = (await validateBytes(bytes, v.mime_type))!; } catch(e) { scan = {...scan, verdict:'BLOCKED', reason: 'File content failed type, structure or bounded decode validation. Recapture a supported original.'}; } }
    }
    catch (e) {
        scan = { engine: 'ClamAV', verdict: 'BLOCKED', reason: 'Scanner, signature freshness or original integrity check unavailable. File remains quarantined.' };
    }
    await insert(tx, 'document_scan_runs', tenantId, { document_version_id: v.id, sha256: v.sha256, ...scan, scanned_at: new Date() });
    if (scan.verdict !== 'CLEAN') {
        await tx.updateTable('document_versions').set({ scan_status: scan.verdict }).where('id', '=', v.id).execute();
        return;
    }
    let preview: Buffer|undefined;
    try {
        if (v.mime_type === 'application/pdf') {
            const key = uuid(), input = join(storage, v.object_key), out = join(storage, key);
            try { await run('pdftoppm', ['-f', '1', '-l', '1', '-singlefile', '-scale-to', '1400', '-png', input, out]); preview = readFileSync(out + '.png'); } finally { if(existsSync(out+'.png')) unlinkSync(out+'.png'); }
        }
        else
            preview = await sharp(bytes, { limitInputPixels: 25000000 }).resize({ width: 1400, height: 1400, fit: 'inside' }).png().toBuffer();
    }
    catch {
        if(!general){await insert(tx, 'document_scan_runs', tenantId, { document_version_id: v.id, sha256: v.sha256, engine: 'BOUNDED_PREVIEW', verdict: 'BLOCKED', reason: 'Safe preview could not be produced within parser limits. Supply a readable replacement.', scanned_at: new Date() });
        await tx.updateTable('document_versions').set({ scan_status: 'BLOCKED' }).where('id', '=', v.id).execute();
        return;}
    }
    const previewKey = preview?objectWrite(preview):null;
    await tx.updateTable('document_versions').set({ scan_status: 'CLEAN', preview_key: previewKey,page_count:pageCount }).where('id', '=', v.id).execute();
    if(general){
        // Serialize promotion with final freeze/removal. Only the latest slot reservation can activate.
        const app=await tx.selectFrom('finance_applications').selectAll().where('id','=',owner.application_id).forUpdate().executeTakeFirstOrThrow();
        const slot=await tx.selectFrom('purchase_attachment_slots').selectAll().where('application_id','=',app.id).executeTakeFirst();
        const reservation=slot?.pending_reservation_id?await tx.selectFrom('upload_reservations').selectAll().where('id','=',slot.pending_reservation_id).executeTakeFirst():null;
        if(slot&&reservation&&!app.last_submitted_at&&!app.withdrawn_at&&reservation.document_version_id===v.id&&reservation.attachment_revision===slot.revision){
            await tx.updateTable('purchase_attachment_slots').set({active_version_id:v.id,pending_reservation_id:null,updated_at:new Date()}).where('application_id','=',app.id).execute();
            await tx.updateTable('finance_applications').set({row_version:Number(app.row_version)+1,updated_at:new Date()}).where('id','=',app.id).execute();
        }
        return;
    }
    const doc = await tx.selectFrom('documents').selectAll().where('id', '=', v.document_id).executeTakeFirstOrThrow();
    const rule = await tx.selectFrom('ocr_rule_sets').selectAll().where('document_type_id', '=', doc.document_type_id).where('active', '=', true).executeTakeFirstOrThrow();
    const fixture = await tx.selectFrom('document_fixtures').selectAll().where('sha256', '=', v.sha256).executeTakeFirst();
    const job = await insert(tx, 'ocr_jobs', tenantId, { document_version_id: v.id, rule_set_id: rule.id, engine: fixture ? 'SHA256_FIXTURE' : 'MANUAL_TRANSCRIPTION_REQUIRED', engine_version: fixture?.fixture_version || 'manual-v1', fixture_id: fixture?.id || null, input_sha256: v.sha256, status: fixture ? 'COMPLETE' : 'REVIEW_REQUIRED', attempt_count: 1, queued_at: new Date(), started_at: new Date(), completed_at: new Date() });
    const fields: any = { reference: fixture?.expected_reference || '', customer: fixture?.expected_customer || '', amount: fixture?.expected_amount || '', date: fixture?.expected_date ? new Date(fixture.expected_date).toISOString().slice(0, 10) : '' };
    const defs = await tx.selectFrom('ocr_field_definitions').selectAll().where('rule_set_id', '=', rule.id).execute();
    for (const f of defs)
        await insert(tx, 'ocr_extracted_fields', tenantId, { job_id: job.id, field_definition_id: f.id, field_code: f.code, page: fixture ? 1 : null, occurrence: 1, original_cipher: fields[f.code] ? encrypt(fields[f.code]) : null, normalized_value: null, confidence: null, bounding_box: null });
}
export async function review(a: Actor, id: string, b: any) { return tenant(a.tenant, async (tx) => { await permission(tx, a, 'document.review'); const v = await tx.selectFrom('document_versions as v').innerJoin('documents as d', 'd.id', 'v.document_id').innerJoin('document_types as t', 't.id', 'd.document_type_id').selectAll('v').select(['d.application_id', 'd.document_type_id', 't.code']).where('v.id', '=', id).executeTakeFirst(); requireValue(v, 'Document not found.'); const app = await application(tx, a, v.application_id, true); requireValue(v.scan_status === 'CLEAN', 'Safety checks must pass before review.'); objectRead(v.object_key, v.sha256); const latest = await tx.selectFrom('document_versions').select('id').where('document_id', '=', v.document_id).orderBy('version', 'desc').executeTakeFirstOrThrow(); requireValue(latest.id === id, 'This version was replaced; review the current original.'); const c = await tx.selectFrom('customers').selectAll().where('id', '=', app.customer_id).executeTakeFirstOrThrow(); const job = await tx.selectFrom('ocr_jobs').selectAll().where('document_version_id', '=', id).executeTakeFirstOrThrow(); const fixture = job.fixture_id ? await tx.selectFrom('document_fixtures').selectAll().where('id','=',job.fixture_id).executeTakeFirstOrThrow() : await tx.selectFrom('document_fixtures').selectAll().where('sha256','=',v.sha256).executeTakeFirst(); const fields = await tx.selectFrom('ocr_extracted_fields').selectAll().where('job_id', '=', job.id).execute(); requireValue(typeof b.reason === 'string' && b.reason.trim().length >= 5 && b.reason.length <= 300, 'Record a review/correction reason of 5–300 characters.'); let mismatch = !!fixture && (fixture.sha256 !== v.sha256 || fixture.document_type_id !== v.document_type_id || fixture.application_id !== app.id || (fixture.quote_id && fixture.quote_id !== (await current(tx,'application_vehicle_quotes',app.id))?.id)); const target: any = { reference: app.dm_reference, customer: c.code, amount: v.code === 'TOKEN' ? '10000.00' : app.requested_loan }; for (const key of ['reference', 'customer', 'amount', 'date'])
    requireValue(typeof b.fields?.[key] === 'string' && b.fields[key].length <= 120, 'Complete all extracted fields.'); for (const f of fields) {
    const original = decrypt(f.original_cipher);
    if (f.field_code in target) {
        if (original && original !== target[f.field_code])
            mismatch = true;
        if (b.fields[f.field_code] !== target[f.field_code])
            mismatch = true;
    }
} requireValue(/^\d{4}-\d{2}-\d{2}$/.test(b.fields.date) && Number.isFinite(Date.parse(b.fields.date)) && new Date(b.fields.date).toISOString().slice(0,10) === b.fields.date, 'Choose a valid document date using the calendar.'); const r = await insert(tx, 'document_reviews', a.tenant, { document_version_id: id, ocr_job_id: job.id, assigned_user_id: a.user, decision: mismatch ? 'CRITICAL_MISMATCH' : 'APPROVED', started_at: new Date(), completed_at: new Date(), notes: b.reason }); for (const f of fields)
    await insert(tx, 'document_review_fields', a.tenant, { review_id: r.id, extracted_field_id: f.id, field_definition_id: f.field_definition_id, field_code: f.field_code, original_cipher: f.original_cipher, corrected_cipher: encrypt(b.fields[f.field_code]), reason: b.reason }); await tx.updateTable('document_lead_matches').set({ status: 'SUPERSEDED', superseded_at: new Date() }).where('document_version_id', '=', id).where('superseded_at', 'is', null).execute(); const req = await tx.selectFrom('application_document_requirements').select('id').where('application_id', '=', app.id).where('document_type_id', '=', v.document_type_id).where('is_current', '=', true).executeTakeFirst(); requireValue(req, 'This document is no longer in the current checklist.'); await insert(tx, 'document_lead_matches', a.tenant, { document_id: v.document_id, document_version_id: id, application_id: app.id, requirement_id: req?.id, review_id: r.id, method: 'EXACT_PURCHASE_TYPE_REFERENCE_CUSTOMER_AMOUNT_V2', confidence: null, status: mismatch ? 'BLOCKED' : 'CONFIRMED', confirmed_by: mismatch ? null : a.user, confirmed_at: mismatch ? null : new Date() }); await invalidate(tx, a, app, false); await bump(tx, a, app); await audit(tx, a, mismatch ? 'CRITICAL_MATCH_BLOCKED' : 'EXACT_VERSION_CONFIRMED', app.id); return { decision: r.decision, error: mismatch ? 'Critical purchase/type/quote/reference/customer/amount mismatch. Upload a correct replacement; editing fields cannot override this.' : undefined }; }); }
export async function documentRead(a: Actor, id: string, original = false, page = 1) { return tenant(a.tenant, async (tx) => { await permission(tx, a, 'document.read'); const v = await tx.selectFrom('document_versions as v').innerJoin('documents as d', 'd.id', 'v.document_id').selectAll('v').select('d.application_id').where('v.id', '=', id).executeTakeFirst(); if (!v)
    throw new NotFoundException(); await application(tx, a, v.application_id); requireValue(v.scan_status === 'CLEAN', 'This original remains quarantined.'); const bytes = objectRead(v.object_key, v.sha256); await audit(tx, a, original ? 'ORIGINAL_DOWNLOADED' : 'PREVIEW_VIEWED', v.application_id); let rendered:Buffer|undefined;
    if(!original){requireValue(Number.isInteger(page)&&page>=1&&page<=(v.page_count||1),'Choose an available document page.');
      if(page===1){requireValue(v.preview_key,'Inline preview unavailable. Download the original.');rendered=objectRead(v.preview_key);}
      else {requireValue(v.mime_type==='application/pdf','Only PDFs have additional pages.');const key=uuid(),out=join(storage,key);try{await run('pdftoppm',['-f',String(page),'-l',String(page),'-singlefile','-scale-to','1400','-png',join(storage,v.object_key),out]);rendered=readFileSync(out+'.png');}finally{if(existsSync(out+'.png'))unlinkSync(out+'.png');}}
    }
    return { bytes: original ? bytes : rendered!, mime: original ? v.mime_type : 'image/png', name: v.file_name }; }); }
