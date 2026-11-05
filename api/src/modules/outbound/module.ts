import { Module } from '@nestjs/common';
import { OutboundController } from './controller.js';
import * as service from './service.js';
@Module({ controllers: [OutboundController], providers: [{ provide: 'OutboundService', useValue: service }], exports: ['OutboundService'] })
export class OutboundModule {
}
