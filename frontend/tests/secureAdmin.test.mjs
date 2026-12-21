import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {adminRequest} from '../src/pages/secure-admin/api.mjs';
test('admin API uses explicit bearer token and disables cache and credentials',async()=>{
 const data=await adminRequest('/workspace',{token:'example',fetcher:async(url,init)=>{
   assert.equal(url,'http://127.0.0.1:5000/api/admin/workspace');assert.equal(init.headers.Authorization,'Bearer example');
   assert.equal(init.cache,'no-store');assert.equal(init.credentials,'omit');assert.equal(init.redirect,'error');
   return {ok:true,json:async()=>({success:true,data:{providers:[]}})};
 }});
 assert.deepEqual(data,{providers:[]});
});
test('admin errors fail closed; no fixture fallback',async()=>{
 await assert.rejects(adminRequest('/workspace',{fetcher:async()=>({ok:false,status:401,json:async()=>({success:false,error:{message:'Sign in'}})})}),{message:'Sign in',status:401});
 await assert.rejects(adminRequest('/workspace',{fetcher:async()=>{throw new Error('Offline');}}),/Offline/);
});
test('secure workspace is opt-in; old admin preview and service worker remain separate',()=>{
 const app=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
 assert.match(app,/VITE_ADMIN_DEMO_ENABLED === "true"/);assert.match(app,/path="\/admin\/live"/);
 assert.match(app,/import.meta.env.DEV && <Route path="\/admin\/\*"/);
 const ui=readFileSync(new URL('../src/pages/secure-admin/SecureAdmin.jsx',import.meta.url),'utf8');
 assert.doesNotMatch(ui,/localStorage|sessionStorage|document\.cookie/);
});
