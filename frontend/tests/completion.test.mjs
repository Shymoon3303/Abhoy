import test from 'node:test';
import assert from 'node:assert/strict';
import {collectDirectory} from '../src/components/completion/offlineDirectory.mjs';
import {locationShareText} from '../src/components/completion/locationShare.mjs';
const r={id:'test',name_en:'Demo name',name_bn:'ডেমো',area:'Mirpur',district:'Dhaka',is_demo:true,calling_enabled:false,public_phone:null,latitude:23,longitude:90};
const response=(data,total=data.length,page=1)=>({success:true,data,meta:{data_mode:'demo',pagination:{page,limit:100,total,total_pages:Math.ceil(total/100)}}});
const services={getHospitals:async()=>response([r]),getAmbulances:async()=>response([]),getHotlines:async()=>response([])};
test('snapshot whitelists names and areas only; strips coordinates and IDs',async()=>{
 const s=await collectDirectory(services,1000);
 assert.deepEqual(s,{version:1,savedAt:1000,entries:[{kind:'hospital',name:'Demo name',bn:'ডেমো',area:'Mirpur',district:'Dhaka'}]});
});
test('snapshot fails closed on callable, incomplete or public results',async()=>{
 for(const bad of [response([{...r,calling_enabled:true}]),response([r],2),{...response([r]),meta:{data_mode:'public'}}]){
  await assert.rejects(collectDirectory({...services,getHospitals:async()=>bad}));
 }
 await assert.rejects(collectDirectory({...services,getHotlines:async()=>response([r])}));
});
test('all pages are collected and duplicate IDs rejected',async()=>{
 const first=Array.from({length:100},(_,i)=>({...r,id:String(i)}));
 const s=await collectDirectory({...services,getHospitals:async({page})=>response(page===1?first:[{...r,id:'100'}],101,page)});
 assert.equal(s.entries.length,101);
 await assert.rejects(collectDirectory({...services,getHospitals:async({page})=>response(page===1?first:[first[0]],101,page)}));
});
test('location text reveals exact point only after opt-in, manual never invents coords',()=>{
 const gps={type:'gps',locality:'Mirpur',latitude:23.12345,longitude:90.12345};
 assert.doesNotMatch(locationShareText(gps),/23\.12345/);
 assert.match(locationShareText(gps,true),/23\.12345, 90\.12345/);
 assert.doesNotMatch(locationShareText({...gps,type:'manual',area:'Mirpur'},true),/23\.12345/);
 assert.equal(locationShareText({...gps,type:'map'}),'');
 assert.match(locationShareText({...gps,type:'map'},true),/Selected map point/);
 assert.equal(locationShareText({type:'map',latitude:999,longitude:90},true),'');
});

import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const script=readFileSync(new URL('../public/pwa/offline-recovery-v2.js',import.meta.url),'utf8');
function fakeOffline(snapshot){
 const element=()=>({hidden:false,textContent:'',children:[],value:'',events:{},addEventListener(name,fn){this.events[name]=fn;},replaceChildren(){this.children=[];},append(child){this.children.push(child);}});
 const els=Object.fromEntries(['snapshot-status','snapshot-controls','snapshot-query','snapshot-kind','snapshot-results','snapshot-clear'].map(k=>[k,element()]));
 let stored=JSON.stringify(snapshot);
 vm.runInNewContext(script,{
   window:{location:{pathname:'/',search:''},addEventListener(){}},
   document:{getElementById:k=>els[k]??null,createDocumentFragment:element,createElement:element},
   localStorage:{getItem:()=>stored,removeItem:()=>{stored=null;}},
   setInterval(){}, Date
 });
 return {els,stored:()=>stored};
}
test('offline reader searches and removes saved copy without HTML insertion',()=>{
 const w=fakeOffline({version:1,savedAt:Date.now(),entries:[{kind:'hospital',name:'<img src=x>',bn:'ডেমো',area:'Mirpur',district:'Dhaka'}]});
 assert.equal(w.els['snapshot-controls'].hidden,false);
 assert.match(w.els['snapshot-results'].children[0].children[0].textContent,/<img src=x>/);
 w.els['snapshot-query'].value='nonexistent';w.els['snapshot-query'].events.input();
 assert.match(w.els['snapshot-results'].children[0].children[0].textContent,/No demo matches/);
 w.els['snapshot-clear'].events.click();assert.equal(w.stored(),null);assert.equal(w.els['snapshot-controls'].hidden,true);
});
test('offline reader hides expired, future and invalid snapshots',()=>{
 for(const s of [{version:1,savedAt:Date.now()-86400001,entries:[]},{version:1,savedAt:Date.now()+100000,entries:[]},{version:1,savedAt:Date.now(),entries:[{kind:'hospital',name:'Injected'}]}]){
  assert.equal(fakeOffline(s).els['snapshot-controls'].hidden,true);
 }
});
