import { Module } from '@nestjs/common';
import { EligibilityController } from './controller.js';
import * as service from './service.js';
@Module({ controllers: [EligibilityController], providers: [{ provide: 'EligibilityService', useValue: service }], exports: ['EligibilityService'] })
export class EligibilityModule {
}
