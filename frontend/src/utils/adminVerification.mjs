import { loadAdminDirectory } from './adminDirectory.mjs';
export const kinds = Object.freeze(['hospitals','ambulances','hotlines']);
export const statuses = Object.freeze(['PENDING_VERIFICATION','NEEDS_REVERIFICATION','VERIFIED','UNKNOWN']);
export function reviewStatus(value) { return statuses.slice(0,3).includes(value) ? value : 'UNKNOWN'; }
export async function loadVerificationPreview(service) {
  const groups = await Promise.all(kinds.map(async kind => {
    const rows = await loadAdminDirectory(service, kind);
    if (rows.length > 1000 || new Set(rows.map(row=>row.id)).size !== rows.length) throw new Error('Invalid demo queue');
    return rows.map(row=>({...row,kind,key:`${kind}:${row.id}`,reviewStatus:reviewStatus(row.verification_status)}));
  }));
  return groups.flat();
}
export function summarizeVerification(rows) {
  const result = {PENDING_VERIFICATION:0,NEEDS_REVERIFICATION:0,VERIFIED:0,UNKNOWN:0};
  for (const row of rows) result[reviewStatus(row.reviewStatus)]++;
  return result;
}
export function filterVerification(rows,{kind='',status='',q=''}={}) {
  const query=q.trim().toLowerCase();
  return rows.filter(r=>(!kind||r.kind===kind)&&(!status||r.reviewStatus===status)&&(!query||[r.name_en,r.name_bn,r.area].some(v=>typeof v==='string'&&v.toLowerCase().includes(query))))
    .sort((a,b)=>statuses.indexOf(a.reviewStatus)-statuses.indexOf(b.reviewStatus)||a.name_en.localeCompare(b.name_en,'en')||a.key.localeCompare(b.key));
}
