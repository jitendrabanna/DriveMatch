import {client,prepare,completeDocs} from './integration';
import {writeFileSync} from 'node:fs';
await client.login(true);
const purchase=await completeDocs(await prepare('SC01'));
writeFileSync('test-results/security-fixtures.json',JSON.stringify({at:new Date().toISOString(),application:purchase.app.id,document:purchase.documents[0].id},null,2));
console.log('New boundary-tenant security fixture saved; no existing purchases edited.');
