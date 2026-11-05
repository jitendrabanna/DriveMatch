import {client,prepare,completeDocs} from './integration.js';
import {writeFileSync} from 'node:fs';
await client.login(true);
const fixtures:Record<string,string>={};
for(const [name,scenario] of Object.entries({atomic:'SC01',corrupt:'SC01',withdraw:'SC06',pending:'SC01',staff:'SC01',configuration:'SC01',crmFail:'SC05',bankFail:'SC05B'})){
 const d=await completeDocs(await prepare(scenario));fixtures[name]=d.app.id;
 const p=await client.request(`/applications/${d.app.id}/preflight`);
 for(const purpose of ['DEALER_SHARE','BANK_SHARE'])await client.request(`/applications/${d.app.id}/sharing`,{purpose,accept:true,scopeHash:p.scopeHash});
 console.log('Prepared new synthetic submission case',name);
}
writeFileSync('test-results/submission-fixtures.json',JSON.stringify({at:new Date().toISOString(),fixtures},null,2));
