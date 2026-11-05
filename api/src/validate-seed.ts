import { loadSeed } from './seed.js';
try {
 const {seed,sha256}=loadSeed(process.argv[2]);
 console.log(JSON.stringify({status:'PASS',seed:seed.code+'/v'+seed.version,rows:seed.records.length,sha256,mode:'SYNTHETIC_ONLY'}));
} catch { console.error('Seed validation failed. No database connection or import was attempted.'); process.exitCode=1; }
