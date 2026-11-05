import fs from 'node:fs';
import path from 'node:path';
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)])}
let changed=0;
for(const file of walk('test-results').filter(f=>/\.(json|md|txt)$/.test(f))){
 const original=fs.readFileSync(file,'utf8');
 const redacted=original.replace(/dm_session=[^;\s"\\]+/g,'dm_session=[REDACTED]').replace(/dm_csrf=[^;\s"\\]+/g,'dm_csrf=[REDACTED]');
 if(redacted!==original){fs.writeFileSync(file,redacted);changed++}
}
console.log('Browser evidence redacted; files updated: '+changed);
