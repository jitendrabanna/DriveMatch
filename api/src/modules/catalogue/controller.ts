import { Body,Controller,Get,Inject,Param,Post,Query,Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { actor } from '../../shared/http.js';
import * as domainService from './service.js';
@ApiTags('CatalogueQuote')
@Controller('api/v1')
export class CatalogueQuoteController {
    constructor(
    @Inject('CatalogueQuoteService')
    private readonly service: typeof domainService) { }
    @Get(['masters', 'catalogue'])
    async masters(
    @Req()
    req: Request) { return this.service.masters(await actor(req)); }
    @Get('applications/:id/quote-preview')
    async quotationPreview(@Req() req:Request,@Param('id') id:string,@Query('priceId') priceId:string){return this.service.quotationPreview(await actor(req),id,priceId);}
    @Post('applications/:id/quotes')
    async quotes(
    @Req()
    req: Request, 
    @Param('id')
    id: string, 
    @Body()
    b: any) { return this.service.quote(await actor(req, true), id, b); }
}
