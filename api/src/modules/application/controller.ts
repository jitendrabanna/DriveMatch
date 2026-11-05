import { Body,Controller,Get,Inject,Param,Post,Query,Req } from '@nestjs/common';
import { ApiOperation,ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { actor } from '../../shared/http.js';
import { searchPurchases } from './search.js';
import * as domainService from './service.js';
@ApiTags('Application')
@Controller('api/v1')
export class ApplicationController {
    constructor(
    @Inject('ApplicationService')
    private readonly service: typeof domainService) { }
    @Get('applications')
    async list(
    @Req()
    req: Request, 
    @Query()
    filters: Record<string, string>) { return searchPurchases(await actor(req), filters); }
    @Post('applications')
    async create(
    @Req()
    req: Request, 
    @Body()
    b: any) { return this.service.createDraft(await actor(req, true), { ...b, key: req.headers['idempotency-key'] || b.key }); }
    @Get('applications/:id')
    async details(
    @Req()
    req: Request, 
    @Param('id')
    id: string) { return this.service.details(await actor(req), id); }
    @Post('applications/:id/actions/:action')
    @ApiOperation({ summary: 'Explicit customer/quotation/evaluation/selection workflow action' })
    async action(
    @Req()
    req: Request, 
    @Param('id')
    id: string, 
    @Param('action')
    action: string, 
    @Body()
    b: any) { return this.service.action(await actor(req, true), id, action, b); }
    @Get('dashboard')
    async dashboard(
    @Req()
    req: Request) { return searchPurchases(await actor(req), {}); }
    @Post('applications/:id/selection')
    async selection(
    @Req()
    req: Request, 
    @Param('id')
    id: string, 
    @Body()
    b: any) { return this.service.select(await actor(req, true), id, b); }
    @Get('applications/:id/documents')
    async documents(
    @Req()
    req: Request, 
    @Param('id')
    id: string) { const d = await this.service.details(await actor(req), id); return { requirements: d.requirements, versions: d.documents }; }
    @Get('applications/:id/timeline')
    async timeline(
    @Req()
    req: Request, 
    @Param('id')
    id: string) { const d = await this.service.details(await actor(req), id); return { history: d.timeline, deliveries: d.deliveries }; }
}
