import { Body,Controller,Get,Inject,Param,Post,Req,Res } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Request,Response } from 'express';
import { actor } from '../../shared/http.js';
import * as customer from '../customer/service.js';
import * as domainService from './service.js';
@ApiTags('Outbound')
@Controller('api/v1')
export class OutboundController {
    constructor(
    @Inject('OutboundService')
    private readonly service: typeof domainService) { }
    @Get('applications/:id/snapshot-vehicle')
    async snapshotVehicle(@Req() req:Request,@Param('id') id:string,@Res() res:Response){const file=await this.service.snapshotVehicle(await actor(req),id);res.setHeader('Cache-Control','private, no-store');res.type(file.mime).send(file.bytes);}
    @Get('applications/:id/preflight')
    async preflight(
    @Req()
    req: Request, 
    @Param('id')
    id: string) { return this.service.preflight(await actor(req), id); }
    @Post('applications/:id/sharing')
    async sharing(
    @Req()
    req: Request, 
    @Param('id')
    id: string, 
    @Body()
    b: any) { return this.service.consent(await actor(req, true), id, b); }
    @Post(['applications/:id/submit', 'applications/:id/submissions'])
    async submit(
    @Req()
    req: Request, 
    @Param('id')
    id: string, 
    @Body()
    b: any) { return this.service.submit(await actor(req, true), id, {...b,key:req.headers['idempotency-key']||b.key,version:req.headers['if-match']?Number(req.headers['if-match']):b.version}); }
    @Post('applications/:id/withdraw')
    async withdraw(
    @Req()
    req: Request, 
    @Param('id')
    id: string) { return this.service.withdraw(await actor(req, true), id); }
    @Post(['deliveries/:id/retry', 'submissions/:id/retry'])
    async retry(
    @Req()
    req: Request, 
    @Param('id')
    id: string) { return this.service.retry(await actor(req, true), id); }
    @Post('applications/:id/consents')
    async consents(
    @Req()
    req: Request, 
    @Param('id')
    id: string, 
    @Body()
    b: any) { return b.purpose === 'PROFILE' ? customer.execute(await actor(req, true), id, 'profile-consent', b) : this.service.consent(await actor(req, true), id, b); }
}
