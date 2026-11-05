import { Body,Controller,Inject,Param,Post,Put,Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { actor } from '../../shared/http.js';
import * as domainService from './service.js';
@ApiTags('Eligibility')
@Controller('api/v1')
export class EligibilityController {
    constructor(
    @Inject('EligibilityService')
    private readonly service: typeof domainService) { }
    @Put('applications/:id/loan-requirements')
    async requirements(
    @Req()
    req: Request, 
    @Param('id')
    id: string, 
    @Body()
    b: any) { return this.service.evaluate(await actor(req, true), id, b); }
    @Post('applications/:id/evaluations')
    async evaluations(
    @Req()
    req: Request, 
    @Param('id')
    id: string, 
    @Body()
    b: any) { return this.service.evaluate(await actor(req, true), id, b); }
}
