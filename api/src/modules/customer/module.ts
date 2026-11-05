import { Module } from '@nestjs/common';
import { CustomerConsentController } from './controller.js';
import * as service from './service.js';
@Module({ controllers: [CustomerConsentController], providers: [{ provide: 'CustomerConsentService', useValue: service }], exports: ['CustomerConsentService'] })
export class CustomerConsentModule {
}
