import { Module } from '@nestjs/common';
import * as service from './service.js';
@Module({ providers: [{ provide: 'SimulationService', useValue: service }], exports: ['SimulationService'] })
export class SimulationModule {
}
