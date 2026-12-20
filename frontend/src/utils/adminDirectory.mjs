// Development-only read adapter. Never expose live or callable data.
const methods = Object.freeze({hospitals:'getHospitals',ambulances:'getAmbulances',hotlines:'getHotlines'});
const fields = ['id','name_en','name_bn','area','district','address','hospital_type','emergency_department','ambulance_service','service_area','service_capabilities','verification_status'];
const MAX_ROWS = 1000;
function readRows(response) {
  if (response?.success !== true || response.meta?.data_mode !== 'demo' || !Array.isArray(response.data)) throw new Error('Demo response required');
  return response.data.map(row => {
    if (row?.is_demo !== true || row.calling_enabled !== false || typeof row.id !== 'string' || !row.id || typeof row.name_en !== 'string' || !row.name_en.trim()) throw new Error('Invalid demo record');
    return Object.fromEntries(fields.map(key => [key, typeof row[key] === 'string' || typeof row[key] === 'boolean' ? row[key] : null]));
  });
}
export async function loadAdminDirectory(service, kind) {
  if (!Object.hasOwn(methods, kind) || typeof service[methods[kind]] !== 'function') throw new Error('Directory unavailable');
  const get = service[methods[kind]];
  if (kind === 'hotlines') return readRows(await get());
  const rows = [];
  let expectedTotal;
  let expectedPages;
  for (let page=1; ;page++) {
    const response = await get({page,limit:100,sort:'name_asc'});
    const batch = readRows(response);
    const p = response.meta.pagination;
    if (!p || p.page !== page || p.limit !== 100 || !Number.isSafeInteger(p.total) || p.total < 0 || p.total > MAX_ROWS || p.total_pages !== Math.ceil(p.total/100) || batch.length !== Math.min(100,Math.max(0,p.total-(page-1)*100))) throw new Error('Invalid or oversized demo directory');
    if (page===1) { expectedTotal=p.total; expectedPages=p.total_pages; }
    if (p.total !== expectedTotal || p.total_pages !== expectedPages) throw new Error('Directory changed during load');
    rows.push(...batch);
    if (page>=expectedPages) break;
  }
  if (rows.length !== expectedTotal || new Set(rows.map(row=>row.id)).size !== rows.length) throw new Error('Inconsistent demo directory');
  return rows;
}
export function filterAdminDirectory(rows, {q='',area='',status='',sort='name_asc'}={}) {
  const query=q.trim().toLowerCase();
  const direction=sort==='name_desc'?-1:1;
  return rows.filter(row => (!query || [row.name_en,row.name_bn].some(x=>typeof x==='string' && x.toLowerCase().includes(query))) && (!area || row.area===area) && (!status || row.verification_status===status)).sort((a,b)=>direction*a.name_en.localeCompare(b.name_en,'en') || a.id.localeCompare(b.id));
}
