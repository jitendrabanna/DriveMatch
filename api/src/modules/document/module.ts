import { Module } from '@nestjs/common';
import { DocumentController } from './controller.js';
import * as service from './service.js';
@Module({ controllers: [DocumentController], providers: [{ provide: 'DocumentService', useValue: service }], exports: ['DocumentService'] })
export class DocumentModule {
}
