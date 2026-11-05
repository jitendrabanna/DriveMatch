import { Module } from '@nestjs/common';
import { CatalogueQuoteController } from './controller.js';
import * as service from './service.js';
@Module({ controllers: [CatalogueQuoteController], providers: [{ provide: 'CatalogueQuoteService', useValue: service }], exports: ['CatalogueQuoteService'] })
export class CatalogueQuoteModule {
}
