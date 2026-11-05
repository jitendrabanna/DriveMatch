import crypto from 'node:crypto';
export const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
export function readKey(text) {
 try{const c=JSON.parse(text);if(!/^[a-f0-9]{64}$/.test(c.key))throw Error();return Buffer.from(c.key,'hex');}catch{throw Error('Private backup key is missing or invalid. Restore the existing key; do not regenerate it.');}
}
export function seal(bytes,key) {const iv=crypto.randomBytes(12),c=crypto.createCipheriv('aes-256-gcm',key,iv),b=Buffer.concat([c.update(bytes),c.final()]);return Buffer.concat([Buffer.from('DMB1'),iv,c.getAuthTag(),b]);}
export function open(bytes,key) {try{if(bytes.length<32||bytes.subarray(0,4).toString()!=='DMB1')throw Error();const d=crypto.createDecipheriv('aes-256-gcm',key,bytes.subarray(4,16));d.setAuthTag(bytes.subarray(16,32));return Buffer.concat([d.update(bytes.subarray(32)),d.final()]);}catch{throw Error('Backup authentication failed: wrong key, corrupt or incomplete artifact. No restore was started.');}}
