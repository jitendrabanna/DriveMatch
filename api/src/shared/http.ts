import { ArgumentsHost,Catch,ExceptionFilter,HttpException } from '@nestjs/common';
import { Request,Response } from 'express';
import { randomUUID } from 'node:crypto';
import { authenticate } from '../modules/identity/service.js';
@Catch()
export class SafeErrors implements ExceptionFilter {
    catch(e: any, host: ArgumentsHost) { const res = host.switchToHttp().getResponse<Response>(); let status = e instanceof HttpException ? e.getStatus() : 400; let body: any = e instanceof HttpException ? e.getResponse() : { message: 'The action could not be completed. Check the saved state and retry.' }; if (e.code === '22P02')
        body = { message: 'The record identifier is invalid.' }; if (e.code === '23505')
        body = { message: 'This operation was already recorded. Refresh the saved state.' }; if (!(e instanceof HttpException) && (e.message?.startsWith('Enter a non-negative') || e.message?.startsWith('Invalid loan')))
        body = { message: e.message }; if (typeof body === 'string')
        body = { message: body }; res.status(status).json({ ...body, code: status === 503 ? 'DEPENDENCY_UNAVAILABLE' : status === 409 ? 'CONFLICT' : status === 403 ? 'FORBIDDEN' : status === 401 ? 'SESSION_REQUIRED' : 'REQUEST_REJECTED', userMessage: body.message, fieldErrors: Array.isArray(body.fieldErrors) ? body.fieldErrors : [], correlationId: randomUUID() }); }
}
export async function actor(req: Request, write = false) { return authenticate(req.cookies?.dm_session, req.headers['x-csrf-token'] as string, write); }
