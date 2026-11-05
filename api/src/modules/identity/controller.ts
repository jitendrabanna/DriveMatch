import { Body,Controller,Delete,Get,Inject,Post,Req,Res } from '@nestjs/common';
import { ApiBody,ApiOperation,ApiTags } from '@nestjs/swagger';
import { Request,Response } from 'express';
import { actor } from '../../shared/http.js';
import { tenant } from '../../shared/platform.js';
import { authorizedBranches } from './authorization.js';
import { canonicalOrigin } from '../simulation/service.js';
import { audit } from '../audit/service.js';
import * as domainService from './service.js';
@ApiTags('Identity')
@Controller('api/v1')
export class IdentityController {
    constructor(
    @Inject('IdentityService')
    private readonly service: typeof domainService) { }
    @Post(['session/login', 'session'])
    @ApiOperation({ summary: 'Local demo staff login; no production SSO claim' })
    @ApiBody({ schema: { type: 'object', required: ['username', 'password'], properties: { username: { type: 'string' }, password: { type: 'string' }, branchId: { type: 'string' } } } })
    async login(
    @Body()
    b: any, 
    @Req()
    req: Request, 
    @Res()
    res: Response) { const result = await this.service.login(b.username, b.password, b.branchId); if (req.cookies?.dm_session) {
        try {
            const old = await actor(req);
            await tenant(old.tenant, tx => tx.updateTable('staff_sessions').set({ revoked_at: new Date() }).where('id', '=', old.session).execute());
        }
        catch { }
    } res.cookie('dm_session', result.token, { httpOnly: true, sameSite: 'strict', secure: canonicalOrigin().startsWith('https:'), path: '/', maxAge: 8 * 3600000 }); res.cookie('dm_csrf', result.csrf, { httpOnly: false, sameSite: 'strict', secure: canonicalOrigin().startsWith('https:'), path: '/', maxAge: 8 * 3600000 }); res.json({ branch: result.branch, branches: result.branches }); }
    @Get(['session', 'me'])
    async session(
    @Req()
    req: Request) { const a = await actor(req); return tenant(a.tenant, async (tx) => ({ name: a.name, branch: a.branch, branchName: (await tx.selectFrom('dealer_branches').select('name').where('id', '=', a.branch).executeTakeFirstOrThrow()).name, mode: 'DEMO', branches: await authorizedBranches(tx, a.user) })); }
    @Post('session/branch')
    @ApiOperation({ summary: 'Choose a current authorized branch; rotate the server session' })
    @ApiBody({ schema: { type: 'object', required: ['branchId'], properties: { branchId: { type: 'string', format: 'uuid' } } } })
    async branch(@Body() b: any, @Req() req: Request, @Res() res: Response) {
        const result = await this.service.switchBranch(await actor(req, true), b.branchId);
        res.cookie('dm_session', result.token, { httpOnly: true, sameSite: 'strict', secure: canonicalOrigin().startsWith('https:'), path: '/', maxAge: 8 * 3600000 });
        res.cookie('dm_csrf', result.csrf, { httpOnly: false, sameSite: 'strict', secure: canonicalOrigin().startsWith('https:'), path: '/', maxAge: 8 * 3600000 });
        res.json({ ok: true });
    }
    @Post('session/logout')
    async logout(
    @Req()
    req: Request, 
    @Res()
    res: Response) { const a = await actor(req, true); await tenant(a.tenant, async (tx) => { await tx.updateTable('staff_sessions').set({ revoked_at: new Date() }).where('id', '=', a.session).execute(); await audit(tx, a, 'SESSION_LOGOUT'); }); res.clearCookie('dm_session', { path: '/' }).clearCookie('dm_csrf', { path: '/' }).json({ ok: true }); }
    @Delete('session')
    async deleteSession(
    @Req()
    req: Request, 
    @Res()
    res: Response) { return this.logout(req, res); }
}
