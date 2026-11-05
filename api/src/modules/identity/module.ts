import { Module } from '@nestjs/common';
import { IdentityController } from './controller.js';
import * as service from './service.js';
@Module({ controllers: [IdentityController], providers: [{ provide: 'IdentityService', useValue: service }], exports: ['IdentityService'] })
export class IdentityModule {
}
