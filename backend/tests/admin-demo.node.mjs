import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword,verifyPassword,createSessions } from '../src/admin/security.js';
import { validateAction,adminEnabled } from '../src/admin/contracts.js';
const id='12345678-1234-1234-1234-123456789abc';
test('password hashing is salted and rejects incorrect or malformed hashes',async()=>{
 const password='a sufficiently long password';
 const a=await hashPassword(password),b=await hashPassword(password);
 assert.notEqual(a,b); assert.equal(await verifyPassword(password,a),true);
 assert.equal(await verifyPassword('wrong',a),false);
 assert.equal(await verifyPassword(password,'invalid'),false);
 await assert.rejects(hashPassword('short'));
});
test('session tokens expire and are revoked',()=>{
 let time=0;const s=createSessions({clock:()=>time,ttl:100});
 const actor={id,name:'Demo'};const a=s.issue(actor);
 assert.deepEqual(s.get(a),actor);assert.equal(s.get('invalid'),null);
 const b=s.issue(actor);assert.equal(s.get(a),null);assert.deepEqual(s.get(b),actor);
 s.revoke(b);assert.equal(s.get(b),null);
 const c=s.issue(actor);time=100;assert.equal(s.get(c),null);
});
test('session capacity is bounded',()=>{
 const s=createSessions({capacity:1});s.issue({id});
 assert.throws(()=>s.issue({id:'another'}));
});
test('admin feature disabled by default and refuses production or public mode',()=>{
 const config={NODE_ENV:'development',DATA_MODE:'demo',DB_NAME:'abhoy_dev',DB_HOST:'localhost'};
 assert.equal(adminEnabled({},config),false);
 const env={ADMIN_DEMO_ENABLED:'true',ADMIN_DB_PASSWORD:'example'};
 assert.equal(adminEnabled(env,config),true);
 for(const patch of [{NODE_ENV:'production'},{DATA_MODE:'public'},{DB_NAME:'other'},{DB_HOST:'remote'}])
   assert.throws(()=>adminEnabled(env,{...config,...patch}));
 assert.throws(()=>adminEnabled({ADMIN_DEMO_ENABLED:'true'},config));
});
test('only approved synthetic action shapes accepted',()=>{
 const valid={action:'provider.create',id:null,payload:{name:'Demo test',kind:'HOSPITAL',location_id:id}};
 assert.deepEqual(validateAction(valid),valid);
 assert.ok(validateAction({action:'provider.edit',id,payload:{name:'Example',location_id:id}}));
 assert.ok(validateAction({action:'provider.review',id,payload:{state:'VERIFIED'}}));
 assert.ok(validateAction({action:'report.create',id,payload:{description:'Synthetic issue'}}));
 assert.ok(validateAction({action:'report.transition',id,payload:{state:'IN_REVIEW'}}));
 assert.ok(validateAction({action:'hotline.create',payload:{name:'Synthetic draft'}}));
 assert.ok(validateAction({action:'hotline.transition',id,payload:{state:'ARCHIVED'}}));
 for(const bad of [
 {...valid,payload:{...valid.payload,public_phone:'123'}},
 {...valid,payload:{...valid.payload,is_demo:false}},
 {...valid,payload:{...valid.payload,is_published:true}},
 {...valid,payload:{...valid.payload,kind:'HOTLINE'}},
 {...valid,actor:id}, {...valid,id:'oops'}, {action:'provider.publish',id,payload:{}},
 {action:'provider.delete',id,payload:{}},{action:'list',payload:{}},
 {action:'provider.review',id,payload:{state:'VERIFIED',source:'real'}},
 {action:'hotline.create',payload:{name:'test',phone:'123'}},
 {action:'report.create',id,payload:{description:' '}},
 {action:'report.transition',id,payload:{state:'PENDING'}},
 null,[],{action:'toString'}
 ])assert.equal(validateAction(bad),null);
});
