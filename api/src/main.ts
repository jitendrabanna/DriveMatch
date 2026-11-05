import { NestFactory } from '@nestjs/core';
import { DocumentBuilder,SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import { json,raw,Request,Response } from 'express';
import 'reflect-metadata';
import { AppModule } from './app.module.js';
import { guardEnvironment } from './modules/simulation/service.js';
import { SafeErrors } from './shared/http.js';
import { assertRuntimeSecurity } from './shared/runtime-security.js';
import { completeInternalContracts } from './shared/openapi.js';
guardEnvironment();
async function main() { await assertRuntimeSecurity(); const app = await NestFactory.create(AppModule, { bodyParser: false, logger: ['error', 'warn'] }); app.use(cookieParser()); app.use((req: Request, res: Response, next: () => void) => { res.setHeader('Cache-Control', 'private, no-store'); res.setHeader('Referrer-Policy','no-referrer'); res.setHeader('Cross-Origin-Resource-Policy','same-origin'); res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('Content-Security-Policy', req.path.startsWith('/api/docs') ? "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'" : "default-src 'none'; frame-ancestors 'none'"); if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.headers.origin !== process.env.CANONICAL_ORIGIN) {
    res.status(403).json({ message: 'Open the canonical DriveMatch URL and retry (same-origin request required).' });
    return;
} next(); }); app.use('/api/v1/uploads', raw({ type: 'application/octet-stream', limit: '10mb' })); app.use(json({ limit: '128kb' })); app.useGlobalFilters(new SafeErrors()); const config = new DocumentBuilder().setTitle('Inoficia | DriveMatch Phase 1').setDescription('Local synthetic salesperson demonstration; cookie session and CSRF header required for protected writes. Request schemas describe internal client inputs; domain transactions enforce current evidence and permissions.').setVersion('1.0.0-demo').build(); SwaggerModule.setup('api/docs', app, completeInternalContracts(SwaggerModule.createDocument(app, config)), {swaggerOptions:{supportedSubmitMethods:[]}}); app.enableShutdownHooks(); await app.listen(3001, '0.0.0.0'); }
main().catch(()=>{console.error(JSON.stringify({event:'API_STARTUP_BLOCKED',action:'Check the local configuration and runtime database isolation. No configuration values logged.'}));process.exitCode=1;});
