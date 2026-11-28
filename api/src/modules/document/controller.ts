import { Body,Controller,Get,Inject,Param,Post,Put,Query,Req,Res } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Request,Response } from 'express';
import { actor } from '../../shared/http.js';
import { requireValue,tenant } from '../../shared/platform.js';
import { application } from '../application/state.js';
import { permission } from '../identity/authorization.js';
import * as domainService from './service.js';
@ApiTags('Document')
@Controller('api/v1')
export class DocumentController {
    constructor(
    @Inject('DocumentService')
    private readonly service: typeof domainService) { }
    @Get('applications/:id/attachment')
    async attachment(@Req() req:Request,@Param('id') id:string){return this.service.attachmentRead(await actor(req),id);}
    @Post('applications/:id/attachment/uploads')
    async attachmentUpload(@Req() req:Request,@Param('id') id:string,@Body() b:any){return this.service.reserve(await actor(req,true),id,{...b,slot:'GENERAL'});}
    @Post('applications/:id/attachment/remove')
    async removeAttachment(@Req() req:Request,@Param('id') id:string,@Body() b:any){return this.service.clearAttachment(await actor(req,true),id,b,true);}
    @Post('applications/:id/attachment/discard')
    async discardAttachment(@Req() req:Request,@Param('id') id:string,@Body() b:any){return this.service.clearAttachment(await actor(req,true),id,b,false);}
    @Post('applications/:id/samples')
    async samples(
    @Req()
    req: Request, 
    @Param('id')
    id: string) { return this.service.samples(await actor(req, true), id); }
    @Get('samples/:id')
    async sample(
    @Req()
    req: Request, 
    @Param('id')
    id: string, 
    @Res()
    res: Response) { const file = await this.service.sampleRead(await actor(req), id); res.type('application/pdf').attachment(file.name).send(file.bytes); }
    @Post('applications/:id/uploads')
    async reserve(
    @Req()
    req: Request, 
    @Param('id')
    id: string, 
    @Body()
    b: any) { return this.service.reserve(await actor(req, true), id, b); }
    @Put(['uploads/:id/bytes', 'uploads/:id/content'])
    async bytes(
    @Req()
    req: Request, 
    @Param('id')
    id: string) { requireValue(Buffer.isBuffer(req.body), 'Send binary content using application/octet-stream.'); return this.service.upload(await actor(req, true), id, req.body); }
    @Post('uploads/:id/finalize')
    async finalize(
    @Req()
    req: Request, 
    @Param('id')
    id: string) { return this.service.finalize(await actor(req, true), id); }
    @Post(['documents/:id/review', 'document-versions/:id/reviews'])
    async review(
    @Req()
    req: Request, 
    @Param('id')
    id: string, 
    @Body()
    b: any) { return this.service.review(await actor(req, true), id, b); }
    @Post('documents/:id/rescan')
    async rescan(
    @Req()
    req: Request, 
    @Param('id')
    id: string) { const a = await actor(req, true); return tenant(a.tenant, async (tx) => { await permission(tx, a, 'purchase.write'); const v = await tx.selectFrom('document_versions as v').innerJoin('documents as d', 'd.id', 'v.document_id').select(['v.scan_status', 'd.application_id']).where('v.id', '=', id).executeTakeFirstOrThrow(); await application(tx, a, v.application_id, true); requireValue(['BLOCKED', 'UNKNOWN'].includes(v.scan_status), 'Only an unavailable or unknown safety result can be retried. Infected files need a replacement.'); await tx.updateTable('document_versions').set({ scan_status: 'PENDING' }).where('id', '=', id).execute(); return { ok: true }; }); }
    @Get(['documents/:id/preview', 'document-versions/:id/preview'])
    async preview(
    @Req()
    req: Request, 
    @Param('id')
    id: string, 
    @Res()
    res: Response, @Query('page') page?:string) { const file = await this.service.documentRead(await actor(req), id,false,page===undefined?1:Number(page)); res.type(file.mime).send(file.bytes); }
    @Get('documents/:id/original')
    async original(
    @Req()
    req: Request, 
    @Param('id')
    id: string, 
    @Res()
    res: Response) { const file = await this.service.documentRead(await actor(req), id, true); res.type(file.mime).attachment(file.name).send(file.bytes); }
    @Post('document-versions/:id/matches')
    async match(
    @Req()
    req: Request, 
    @Param('id')
    id: string, 
    @Body()
    b: any) { return this.service.review(await actor(req, true), id, b); }
}
