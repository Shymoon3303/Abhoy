import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../public/pwa/offline-recovery-v2.js', import.meta.url), 'utf8');
const home = readFileSync(new URL('../src/pages/public/HomePage.jsx', import.meta.url), 'utf8');
const picker = readFileSync(new URL('../src/components/features/MapLocationPicker.jsx', import.meta.url), 'utf8');
const html = readFileSync(new URL('../public/pwa/offline-v2.html', import.meta.url), 'utf8');

function recovery({path='/hospitals',search='',responses=[]}={}) {
  const events = {}, requests = [], navigations = [], timers = new Map();
  const status = {textContent:''}, retryLink = {href:'/'}, navigator = {onLine:false};
  let sequence=0;
  vm.runInNewContext(source, {
    navigator, AbortController,
    document:{getElementById:id=>id==='recovery-status'?status:retryLink},
    window:{location:{pathname:path,search,replace:target=>navigations.push(target)},addEventListener:(event,callback)=>events[event]=callback},
    setTimeout:(fn,delay)=>{const id=++sequence;timers.set(id,{fn,delay});return id;},
    clearTimeout:id=>timers.delete(id),
    fetch:async (target,options)=>{
      requests.push({target,options});
      const response=responses.shift();
      if(response instanceof Error || !response) throw response || new Error('offline');
      return response;
    }
  });
  const next=async()=>{const entry=[...timers.entries()].sort((a,b)=>a[1].delay-b[1].delay)[0];if(!entry)return false;timers.delete(entry[0]);await entry[1].fn();return true;};
  return {requests,navigations,timers,status,retryLink,navigator,next,
    online(){navigator.onLine=true;events.online();},
    offline(){navigator.onLine=false;events.offline();}
  };
}
const page=(body='<div id="root"></div>',status=200)=>new Response(body,{status,headers:{'content-type':'text/html'}});

test('offline document retains bilingual safety notice, accessible recovery status and manual retry',()=>{
  assert.match(html,/ABHOY_OFFLINE_STATIC_V2/);
  assert.match(html,/script defer src="\/pwa\/offline-recovery-v2\.js"/);
  assert.match(html,/id="recovery-status" role="status" aria-live="polite"/);
  assert.match(html,/href="\/"[\s\S]*Try reconnecting/);
  assert.match(html,/Do not wait for this website to reconnect/);
});
test('online transition checks public shell without caching or credentials and restores original route',async()=>{
  const w=recovery({responses:[page()]});
  assert.equal(w.requests.length,0);
  w.online();
  await w.next();
  assert.deepEqual(w.navigations,['/hospitals']);
  assert.equal(w.requests[0].target,'/hospitals');
  assert.equal(w.requests[0].options.cache,'no-store');
  assert.equal(w.requests[0].options.credentials,'omit');
  assert.equal(w.requests[0].options.redirect,'error');
});
test('recovery retries a bounded number of times when server is unavailable',async()=>{
  const w=recovery({responses:[new Error('network'),page('Unavailable',503),page('Not ABHOY')]});
  w.online();
  for(let i=0;i<3;i++)await w.next();
  assert.equal(w.requests.length,3);
  assert.equal(w.navigations.length,0);
  assert.equal(w.timers.size,0);
  assert.match(w.status.textContent,/still unavailable/);
});
test('fallback HTML is not treated as a recovered app',async()=>{
  const w=recovery({responses:[page(html),page(),page()]});
  w.online();
  await w.next();
  assert.equal(w.navigations.length,0);
  await w.next();
  assert.deepEqual(w.navigations,['/hospitals']);
});
test('offline transition cancels scheduled reconnect',async()=>{
  const w=recovery({responses:[page()]});w.online();w.offline();await w.next();
  assert.equal(w.requests.length,0);assert.equal(w.navigations.length,0);
});
test('unsafe paths and query-bearing routes use the public root only',async()=>{
  for(const [path,search] of [['/admin',''],['/api/hospitals',''],['/hospitals','?latitude=23'],['//external.test/','']]){
    const w=recovery({path,search,responses:[page()]});w.online();await w.next();
    assert.equal(w.retryLink.href,'/');assert.deepEqual(w.navigations,['/']);
  }
});
test('map and illustration share one preview frame and tiles mount only online and enabled',()=>{
  assert.match(home,/\{mapPreviewEnabled \? \(/);
  assert.match(home,/available=\{isMapOnline\}/);
  assert.match(home,/key=\{isMapOnline \? "online" : "offline"\}/);
  assert.match(home,/mapActive=\{mapAvailable && mapConsent === true\}/);
  assert.match(picker,/const canShowMap = available && consent/);
  assert.match(picker,/\{canShowMap \? \([\s\S]*<MapContainer[\s\S]*<div className="home-map-placeholder">/);
});
