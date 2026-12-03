import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {randomUUID,createHash} from 'node:crypto';
const cfg=JSON.parse(readFileSync('.local/bootstrap.json','utf8'));
const sql=(query:string)=>execFileSync('docker',['compose','exec','-T','postgres','psql','-U','postgres','-d','drivematch','-At','-v','ON_ERROR_STOP=1','-c',query],{encoding:'utf8',windowsHide:true,stdio:['pipe','pipe','pipe']}).trim();

test('S01 authorized branch choice, switch and expired-session recovery',async({page})=>{
 const branch=randomUUID(),assignment=randomUUID();
 const owner=JSON.parse(sql("select row_to_json(r) from (select c.tenant_id,c.user_id,a.role_id,a.dealer_id,a.branch_id from staff_credentials c join user_role_assignments a on a.user_id=c.user_id join dealer_branches b on b.id=a.branch_id where c.username='boundary' and b.code='main') r"));
 try {
  sql(`insert into dealer_branches(id,tenant_id,dealer_id,code,name,city,state) values('${branch}','${owner.tenant_id}','${owner.dealer_id}','SCREEN-${branch}','Screen browser test branch','Demo City','Demo State'); insert into user_role_assignments(id,tenant_id,user_id,role_id,scope_type,branch_id,dealer_id) values('${assignment}','${owner.tenant_id}','${owner.user_id}','${owner.role_id}','BRANCH','${branch}','${owner.dealer_id}')`);
  await page.setViewportSize({width:390,height:844});await page.goto('/');
  await page.getByLabel('Username').fill('boundary');await page.getByLabel('Password',{exact:true}).fill(cfg.boundaryPassword);await page.getByRole('button',{name:'Sign in to workspace'}).click();
  await expect(page.getByRole('heading',{name:'Choose your authorized branch'})).toBeVisible();
  await expect(page.getByRole('combobox',{name:'Authorized branch'}).locator('option')).toHaveCount(2);
  await page.getByRole('combobox',{name:'Authorized branch'}).selectOption(branch);await page.getByRole('button',{name:'Open selected workspace'}).click();
  await expect(page).toHaveURL('http://localhost:7180/dashboard');await expect(page.getByRole('heading',{name:'A clear view of your day.'})).toBeVisible();await expect(page.locator('.lead-row')).toHaveCount(0);
  await expect(page.locator('.workspace').getByRole('combobox',{name:'Authorized branch'})).toHaveCount(0);
  expect((await(await page.request.get('/api/v1/session')).json()).branch).toBe(branch);
  await page.getByRole('button',{name:'Sign out',exact:true}).click();await expect(page).toHaveURL('http://localhost:7180/');await expect(page.getByRole('heading',{name:'Welcome to your showroom'})).toBeVisible();
  await page.getByLabel('Username').fill('boundary');await page.getByLabel('Password',{exact:true}).fill(cfg.boundaryPassword);await page.getByRole('button',{name:'Sign in to workspace'}).click();
  await page.getByRole('combobox',{name:'Authorized branch'}).selectOption(owner.branch_id);await page.getByRole('button',{name:'Open selected workspace'}).click();
  await expect(page).toHaveURL('http://localhost:7180/dashboard');await expect(page.getByRole('heading',{name:'A clear view of your day.'})).toBeVisible();
  expect((await(await page.request.get('/api/v1/session')).json()).branch).toBe(owner.branch_id);
  const token=(await page.context().cookies()).find(c=>c.name==='dm_session')!.value;
  sql(`update staff_sessions set expires_at=now()-interval '1 second' where token_hash='${createHash('sha256').update(token).digest('hex')}'`);
  await page.reload();await expect(page.getByRole('heading',{name:'Welcome to your showroom'})).toBeVisible();
  await expect(page.getByText('Your session expired. Sign in to resume saved work.')).toBeVisible();
 } finally {
  sql(`delete from user_role_assignments where id='${assignment}'; delete from staff_sessions where branch_id='${branch}'; delete from dealer_branches where id='${branch}'`);
 }
});
