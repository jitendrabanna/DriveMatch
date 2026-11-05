import { Module } from '@nestjs/common';
import { ApplicationController } from './controller.js';
import * as service from './service.js';
@Module({ controllers: [ApplicationController], providers: [{ provide: 'ApplicationService', useValue: service }], exports: ['ApplicationService'] })
export class ApplicationModule {
}
