import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const root=path.resolve(import.meta.dirname,'..');
process.chdir(root);
const results=[];
const read=p=>fs.readFileSync(p,'utf8');
const walk=p=>fs.readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(p+'/'+e.name):[p+'/'+e.name]);
async function check(id,description,run){try{await run();results.push({id,description,status:'PASS'});console.log('PASS '+id);}catch(e){results.push({id,description,status:'FAIL',reason:e.message});throw e;}}

try {
 await check('ARCH01','Nine registered domains, without circular source dependencies',()=>{
  const names=['Identity','CustomerConsent','CatalogueQuote','Eligibility','Application','Document','Outbound','Simulation','Audit'];
  const app=read('api/src/app.module.ts');
  for(const name of names)assert.ok(app.includes(name+'Module'));
  assert.equal(fs.readdirSync('api/src/modules').length,9);
  const graph=new Map();
  for(const file of walk('api/src').filter(f=>f.endsWith('.ts'))){
   const ast=ts.createSourceFile(file,read(file),ts.ScriptTarget.Latest,true);
   graph.set(path.resolve(file),ast.statements.filter(n=>ts.isImportDeclaration(n)||ts.isExportDeclaration(n)).filter(n=>n.moduleSpecifier&&n.moduleSpecifier.text.startsWith('.')).map(n=>path.resolve(path.dirname(file),n.moduleSpecifier.text.replace(/\.js$/,'.ts'))));
  }
  const visited=new Set(),active=new Set();
  function visit(file){if(visited.has(file))return;assert.ok(!active.has(file),'Circular dependency: '+path.relative(root,file));active.add(file);for(const dep of graph.get(file)||[])visit(dep);active.delete(file);visited.add(file);}
  for(const file of graph.keys())visit(file);
 });
 await check('ARCH02','Only five Compose services, digest-pinned bases and exact lockfile versions',()=>{
  const compose=read('compose.yaml'),dockerfile=read('Dockerfile');
  const section=compose.split('services:\n')[1]?.split('\nnetworks:')[0]||compose.split('services:\r\n')[1]?.split('\r\nnetworks:')[0];
  assert.ok(section);
  const services=[...section.matchAll(/^  ([a-z-]+):\s*$/gm)].map(m=>m[1]).sort();
  assert.deepEqual(services,['api','postgres','scanner','web','worker']);
  for(const image of [...compose.matchAll(/image:\s*(\S+)/g)].map(m=>m[1]).filter(s=>!s.startsWith('drivematch-')))assert.match(image,/@sha256:[a-f0-9]{64}$/);
  assert.match(dockerfile,/FROM node@sha256:[a-f0-9]{64}/);
  assert.ok(!/:(latest)\b/.test(compose+dockerfile));
  const pkg=JSON.parse(read('package.json')),lock=JSON.parse(read('package-lock.json'));
  for(const [name,version] of Object.entries({...pkg.dependencies,...pkg.devDependencies})){
   assert.match(version,/^\d+\.\d+\.\d+$/);
   assert.equal(lock.packages['node_modules/'+name].version,version);
   assert.ok(lock.packages['node_modules/'+name].integrity);
  }
 });
 await check('ARCH03','Browser contains no server domain/database imports and keeps same-origin API routing',()=>{
  for(const file of walk('web/app').filter(f=>/\.tsx?$/.test(f))){
   const ast=ts.createSourceFile(file,read(file),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
   for(const statement of ast.statements.filter(ts.isImportDeclaration))assert.ok(!/(api\/src|kysely|^pg$|^decimal\.js$|^node:)/.test(statement.moduleSpecifier.text),file+' imports server functionality');
  }
  assert.ok(read('web/app/workspace.tsx').includes('/api/v1'));
  assert.ok(read('web/next.config.ts').includes('http://api:3001/api/:path*'));
 });
 await check('ARCH04','Existing method/path contract preserved and domain tags available in live OpenAPI',async()=>{
  const response=await fetch('http://localhost:7180/api/docs-json',{signal:AbortSignal.timeout(15000)});
  assert.equal(response.status,200);
  const spec=await response.json();
  const routes=Object.entries(spec.paths).flatMap(([p,ops])=>Object.keys(ops).filter(m=>['get','post','put','patch','delete'].includes(m)).map(m=>m.toUpperCase()+' '+p)).sort();
  assert.deepEqual(routes,JSON.parse(read('tests/contracts/phase1-routes.json')));
  const tags=new Set(Object.values(spec.paths).flatMap(ops=>Object.values(ops).flatMap(op=>op.tags||[])));
  for(const name of ['Identity','CustomerConsent','CatalogueQuote','Eligibility','Application','Document','Outbound'])assert.ok(tags.has(name),'Missing API ownership tag '+name);
 });
} catch(e) {console.error(e.message);process.exitCode=1;}
finally {fs.mkdirSync('test-results',{recursive:true});fs.writeFileSync('test-results/structure-results.json',JSON.stringify({at:new Date().toISOString(),results},null,2));}
