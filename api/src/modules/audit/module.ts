import { Module } from '@nestjs/common';
import * as service from './service.js';
@Module({ providers: [{ provide: 'AuditService', useValue: service }], exports: ['AuditService'] })
export class AuditModule {
}
