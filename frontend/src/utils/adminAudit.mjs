// Illustrative UI fixtures only. Not an audit log, API schema, or real events.
export const auditTypes = Object.freeze(['access','directory','verification','reports']);
export const auditOutcomes = Object.freeze(['success','denied','pending']);
export const exampleAudit = Object.freeze([
  {id:'AUD-EX-001',time:'2026-01-01T09:00:00Z',type:'access',outcome:'denied',actor:'Example reviewer',target:'Admin workspace',en:'Access denied example',bn:'প্রবেশ প্রত্যাখ্যানের উদাহরণ'},
  {id:'AUD-EX-002',time:'2026-01-01T09:10:00Z',type:'directory',outcome:'success',actor:'Example editor',target:'Demo Hospital 01',en:'Record review example',bn:'রেকর্ড পর্যালোচনার উদাহরণ'},
  {id:'AUD-EX-003',time:'2026-01-01T09:20:00Z',type:'verification',outcome:'pending',actor:'Example reviewer',target:'Demo Ambulance 01',en:'Verification review example',bn:'যাচাই পর্যালোচনার উদাহরণ'},
  {id:'AUD-EX-004',time:'2026-01-01T09:30:00Z',type:'reports',outcome:'success',actor:'Example reviewer',target:'EX-004',en:'Report resolution example',bn:'রিপোর্ট নিষ্পত্তির উদাহরণ'},
].map(Object.freeze));
export function filterAudit(rows,{q='',type='',outcome='',order='newest'}={}) {
  const query=q.trim().toLowerCase();
  return rows.filter(r=>(!type||r.type===type)&&(!outcome||r.outcome===outcome)&&(!query||[r.id,r.actor,r.target,r.en,r.bn].some(v=>v.toLowerCase().includes(query))))
    .sort((a,b)=>(order==='oldest'?1:-1)*(Date.parse(a.time)-Date.parse(b.time))||a.id.localeCompare(b.id));
}
