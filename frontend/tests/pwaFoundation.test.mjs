import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {patchIndex} from '../scripts/install-pwa-foundation.mjs';
const root=new URL('../public/',import.meta.url);
const source=readFileSync(new URL('abhoy-sw.js',root),'utf8');
const html=readFileSync(new URL('pwa/offline-v2.html',root),'utf8');
const recovery=readFileSync(new URL('pwa/offline-recovery-v2.js',root),'utf8');
const origin='http://localhost:4173';
const page=origin+'/pwa/offline-v2.html';
const script=origin+'/pwa/offline-recovery-v2.js';
const cacheName='abhoy-offline-static-v3';
function worker(){
  const listeners={},stored=new Map(),deleted=[],requests=[];
  const state={offline:false,invalid:false,invalidScript:false,claimed:false};
  const cache={put:async(key,response)=>stored.set(key,response),match:async key=>stored.get(key)?.clone()};
  vm.runInNewContext(source,{URL,Response,fetch:async(input,options)=>{requests.push([input,options]);if(state.offline)throw Error('offline');if(input===page)return new Response(state.invalid?'wrong file':html,{headers:{'content-type':'text/html'}});if(input===script)return new Response(state.invalidScript?'wrong script':recovery,{headers:{'content-type':'application/javascript'}});return new Response('network page');},caches:{open:async name=>{assert.equal(name,cacheName);return cache;},keys:async()=>[cacheName,'abhoy-offline-static-v0','abhoy-offline-static-v1','abhoy-offline-static-v2','another-app'],delete:async key=>deleted.push(key)},self:{location:{origin},clients:{claim:async()=>{state.claimed=true;}},addEventListener:(name,fn)=>listeners[name]=fn}});
  function run(name,req){let result;listeners[name]({request:req,waitUntil:p=>result=p,respondWith:p=>result=p});return result;}
  return {state,stored,deleted,requests,run};
}
const req=(path,over={})=>({url:new URL(path,origin).href,method:'GET',mode:'navigate',headers:new Headers(),...over});
test('install stores exactly two reviewed static offline assets',async()=>{const w=worker();await w.run('install');assert.deepEqual([...w.stored.keys()],[page,script]);for(const [,options] of w.requests){assert.equal(options.credentials,'omit');assert.equal(options.redirect,'error');}});
test('install fails closed when static document is wrong',async()=>{const w=worker();w.state.invalid=true;await assert.rejects(w.run('install'));assert.equal(w.stored.size,0);});
test('activation deletes only own older cache namespace',async()=>{const w=worker();await w.run('activate');assert.deepEqual(w.deleted,['abhoy-offline-static-v0','abhoy-offline-static-v1','abhoy-offline-static-v2']);assert.equal(w.state.claimed,true);});
test('public online navigation uses network and does not cache response',async()=>{const w=worker();await w.run('install');assert.equal(await (await w.run('fetch',req('/hospitals'))).text(),'network page');assert.equal(w.requests.at(-1)[1].cache,'no-store');assert.equal(w.stored.size,2);});
test('offline public navigation receives safe static fallback',async()=>{const w=worker();await w.run('install');w.state.offline=true;for(const path of ['/','/hotlines','/ambulances','/hospitals/12345678-1234-1234-1234-123456789abc'])assert.match(await (await w.run('fetch',req(path))).text(),/ABHOY_OFFLINE_STATIC_V2/);});
test('admin, API, tile, query, unknown and cross-origin requests never intercepted',()=>{const w=worker();for(const path of ['/admin','/admin/login','/api/v1/hospitals','/assets/app.js','/hospitals?lat=23','/hospitals/unknown','https://tile.openstreetmap.org/1/2/3.png','//external.test/'])assert.equal(w.run('fetch',req(path)),undefined,path);});
test('non-navigation, non-GET and authorization requests bypass worker',()=>{const w=worker();for(const over of [{mode:'cors'},{method:'POST'},{headers:new Headers({authorization:'test'})}])assert.equal(w.run('fetch',req('/',over)),undefined);});
test('cache eviction produces safe 503',async()=>{const w=worker();w.state.offline=true;const r=await w.run('fetch',req('/'));assert.equal(r.status,503);assert.match(await r.text(),/No offline directory data/);});
test('install rejects an invalid recovery script before caching any assets',async()=>{const w=worker();w.state.invalidScript=true;await assert.rejects(w.run('install'));assert.equal(w.stored.size,0);});
test('only exact recovery script requests get the cached static script',async()=>{const w=worker();await w.run('install');w.state.offline=true;const r=await w.run('fetch',req('/pwa/offline-recovery-v2.js',{destination:'script',mode:'no-cors'}));assert.match(await r.text(),/ABHOY_OFFLINE_RECOVERY_V2/);assert.equal(w.stored.size,2);for(const path of ['/pwa/offline-recovery-v2.js?q=1','/assets/app.js','https://external.test/pwa/offline-recovery-v2.js'])assert.equal(w.run('fetch',req(path,{destination:'script',mode:'no-cors'})),undefined);assert.equal(w.run('fetch',req('/pwa/offline-recovery-v2.js',{destination:'script',mode:'no-cors',headers:new Headers({authorization:'test'})})),undefined);assert.equal(w.run('fetch',req('/pwa/offline-recovery-v2.js',{destination:'script',mode:'no-cors',method:'POST'})),undefined);});
test('evicted recovery script fails safely without fetching other assets',async()=>{const w=worker();const r=await w.run('fetch',req('/pwa/offline-recovery-v2.js',{destination:'script',mode:'no-cors'}));assert.equal(r.status,503);assert.equal(w.requests.length,0);});
const index='<!doctype html>\n<html><head><title>ABHOY</title></head><body><div id="root"></div><script type="module" src="/src/main.jsx"></script></body></html>';
test('index installer preserves existing React entry and is idempotent',()=>{const result=patchIndex(index);assert.match(result,/\/src\/main.jsx/);assert.match(result,/\/manifest.webmanifest/);assert.match(result,/\/src\/pwa\/register.js/);assert.equal(patchIndex(result),result);});
test('index installer rejects conflicting or incomplete existing configuration',()=>{assert.throws(()=>patchIndex(index.replace('</head>','<link rel="manifest" href="/old"></head>')));assert.throws(()=>patchIndex('<html>'));assert.throws(()=>patchIndex('<!-- ABHOY_PWA_FOUNDATION -->'));});
test('manifest references actual icon files with declared PNG dimensions',()=>{const m=JSON.parse(readFileSync(new URL('manifest.webmanifest',root)));assert.equal(m.start_url,'/');assert.equal(m.display,'standalone');for(const icon of m.icons){const bytes=readFileSync(new URL(icon.src.slice(1),root));const n=Number(icon.sizes.split('x')[0]);assert.equal(bytes.readUInt32BE(16),n);assert.equal(bytes.readUInt32BE(20),n);}});
