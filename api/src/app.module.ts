import { Controller,Get,Module } from '@nestjs/common';
import { ApplicationModule } from './modules/application/module.js';
import { AuditModule } from './modules/audit/module.js';
import { CatalogueQuoteModule } from './modules/catalogue/module.js';
import { CustomerConsentModule } from './modules/customer/module.js';
import { DocumentModule } from './modules/document/module.js';
import { EligibilityModule } from './modules/eligibility/module.js';
import { IdentityModule } from './modules/identity/module.js';
import { OutboundModule } from './modules/outbound/module.js';
import { SimulationModule } from './modules/simulation/module.js';
import { db } from './shared/platform.js';
@Controller('api/v1')
class HealthController {
    @Get('health')
    async health() { await db.selectFrom('application_statuses').select('id').limit(1).execute(); return { status: 'ready', mode: 'DEMO', schema: '001–007', provider: 'LOCAL_SIMULATOR' }; }
}
@Module({ imports: [IdentityModule, CustomerConsentModule, CatalogueQuoteModule, EligibilityModule, ApplicationModule, DocumentModule, OutboundModule, SimulationModule, AuditModule], controllers: [HealthController] })
export class AppModule {
}
