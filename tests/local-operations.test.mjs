import {test} from 'node:test';import assert from 'node:assert/strict';import crypto from 'node:crypto';
import {startStages} from '../scripts/local-operations.mjs';
import {validPort,environment,validateConfiguration,waitFor,assertLocalDocker} from '../scripts/local-runtime.mjs';
import {readKey,seal,open} from '../scripts/backup-format.mjs';
test('S10-U1 dependency, migration and scanner failures prevent services/readiness',async()=>{
 const stages=['dependencies','database','bootstrap','scanner','services','http'];
 for(const fail of [...stages,null]){const observed=[];const io=Object.fromEntries(stages.map(n=>[n,async()=>{observed.push(n);if(n===fail)throw Error('isolated failure');}]));if(fail)await assert.rejects(()=>startStages(io),/isolated failure/);else await startStages(io);assert.deepEqual(observed,fail?stages.slice(0,stages.indexOf(fail)+1):stages);}
 let probes=0;await waitFor('test',()=>++probes===3,{timeoutMs:100,intervalMs:1});assert.equal(probes,3);await assert.rejects(()=>waitFor('test',()=>false,{timeoutMs:5,intervalMs:1}),/did not become ready/);
});
test('S10-U2 explicit ports, scope and private configuration fail closed',()=>{
 for(const p of ['random','7180junk',80,65536,NaN])assert.throws(()=>validPort(p));assert.equal(validPort('7181'),7181);
 const previous=process.env.DOCKER_HOST;try{process.env.DOCKER_HOST='tcp://example.invalid:2375';assert.throws(assertLocalDocker,/remote Docker/);}finally{if(previous===undefined)delete process.env.DOCKER_HOST;else process.env.DOCKER_HOST=previous;}
 const env=environment(7181);assert.equal(env.DRIVEMATCH_PORT,'7181');for(const k of ['COMPOSE_FILE','COMPOSE_PROJECT_NAME','COMPOSE_PROFILES','COMPOSE_ENV_FILES'])assert.equal(env[k],undefined);
 const c={services:Object.fromEntries(['api','postgres','scanner','web','worker'].map(n=>[n,{ports:[],networks:{private:{}},environment:{DM_MODE:'DEMO',BUSINESS_PROVIDER:'LOCAL_SIMULATOR',CANONICAL_ORIGIN:'http://localhost:7181'}}])),networks:{private:{internal:true}}};c.services.web.ports=[{host_ip:'127.0.0.1',published:'7181',target:3000}];validateConfiguration(c,7181);
 for(const mutate of [c=>c.services.web.ports[0].host_ip='0.0.0.0',c=>c.services.postgres.ports.push({target:5432}),c=>c.services.worker.environment.DM_MODE='PRODUCTION',c=>c.networks.private.internal=false,c=>c.services.api.environment.CANONICAL_ORIGIN='http://localhost:7180']){const x=structuredClone(c);mutate(x);assert.throws(()=>validateConfiguration(x,7181));}
});
test('S10-U3 backup wrong/missing key and changed ciphertext reject without disclosure',()=>{
 const key=crypto.randomBytes(32),bytes=Buffer.from('synthetic restore fixture'),encrypted=seal(bytes,key);assert.deepEqual(open(encrypted,key),bytes);assert.throws(()=>open(encrypted,crypto.randomBytes(32)),/authentication failed/);const changed=Buffer.from(encrypted);changed[40]^=1;assert.throws(()=>open(changed,key));for(const text of ['{}','{"key":"canary-test-secret"}', 'invalid canary-test-secret']){try{readKey(text);assert.fail('Expected refusal');}catch(e){assert.ok(!e.message.includes('canary-test-secret'));}}
});
