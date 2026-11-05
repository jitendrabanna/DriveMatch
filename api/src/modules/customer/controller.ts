import { Body,Controller,Inject,Param,Patch,Post,Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { actor } from '../../shared/http.js';
import { tenant } from '../../shared/platform.js';
import * as domainService from './service.js';
@ApiTags('CustomerConsent')
@Controller('api/v1')
export class CustomerConsentController {
    constructor(
    @Inject('CustomerConsentService')
    private readonly service: typeof domainService) { }
    @Post('applications/:id/profile-retrieval')
    async profileRetrieval(
    @Req()
    req: Request, 
    @Param('id')
    id: string, 
    @Body()
    b: any) { return this.service.execute(await actor(req, true), id, 'retrieve', b); }
    @Patch('applications/:id')
    async editProfile(
    @Req()
    req: Request, 
    @Param('id')
    id: string, 
    @Body()
    b: any) { return this.service.execute(await actor(req, true), id, 'profile', { ...b, version: req.headers['if-match'] ? Number(req.headers['if-match']) : b.version }); }
    @Post('verifications')
    async verification(
    @Req()
    req: Request, 
    @Body()
    b: any) { return this.service.execute(await actor(req, true), b.applicationId, 'challenge', b); }
    @Post('verifications/:id/check')
    async verificationCheck(
    @Req()
    req: Request, 
    @Param('id')
    id: string, 
    @Body()
    b: any) { const a = await actor(req, true); const v = await tenant(a.tenant, tx => tx.selectFrom('customer_verifications').select('application_id').where('id', '=', id).executeTakeFirstOrThrow()); return this.service.execute(a, v.application_id, 'verify', {...b,verificationId:id}); }
}
