import test from 'node:test';
import assert from 'node:assert/strict';
import {validateAction} from '../src/admin/contracts.js';
const id='12345678-1234-1234-1234-123456789abc';
const base={action:'provider.create',id:null,payload:{kind:'HOSPITAL',name:'QA test',location_id:id}};
test('subtype fields strictly validated',()=>{
 assert.ok(validateAction({...base,payload:{...base.payload,hospital_type:'Private',emergency_department:true,ambulance_service:null}}));
 for(const p of [{hospital_type:'unknown'},{emergency_department:'true'},{service_area:'test'},{public_phone:'123'},{expected_updated_at:'2026-12-21T01:00:00Z'}])assert.equal(validateAction({...base,payload:{...base.payload,...p}}),null);
 assert.ok(validateAction({...base,payload:{...base.payload,kind:'AMBULANCE',service_area:'Synthetic area',service_capabilities:'Demo'}}));
});
test('review accepts bounded reason and timestamp, refuses arbitrary evidence',()=>{
 const a={action:'provider.review',id,payload:{state:'VERIFIED',reason:'DEMO_CHECK',expected_updated_at:'2026-12-21T01:00:00Z'}};
 assert.ok(validateAction(a));
 for(const p of [{reason:'External evidence'},{expected_updated_at:'nonsense'},{source_url:'https://example.com'}])assert.equal(validateAction({...a,payload:{...a.payload,...p}}),null);
});
