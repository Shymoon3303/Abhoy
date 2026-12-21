const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isUuid = value => typeof value === 'string' && uuid.test(value);
const str = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max;
const object = value => value && typeof value === 'object' && !Array.isArray(value);
const keys = (value, allowed) => object(value) && Object.keys(value).every(key => allowed.includes(key));
const detailKeys=['hospital_type','emergency_department','ambulance_service','service_area','service_capabilities'];
const reviewReasons=['DEMO_CHECK','DEMO_CORRECTION','DEMO_RECHECK'];
const timestamp=v=>typeof v==='string' && v.length<=40 && !Number.isNaN(Date.parse(v));
const states = {
  'provider.review': ['VERIFIED','NEEDS_REVERIFICATION','PENDING_VERIFICATION'],
  'report.transition': ['IN_REVIEW','RESOLVED','REJECTED'],
  'hotline.transition': ['REVIEWED','ARCHIVED'],
};
export function validateAction(body) {
  if (!keys(body,['action','id','payload']) || typeof body.action !== 'string') return null;
  const {action,id=null,payload={}}=body;
  if (!object(payload)) return null;
  if (action === 'provider.create' || action === 'provider.edit') {
    if (!keys(payload,['name','name_bn','location_id',...detailKeys,'expected_updated_at',...(action==='provider.create'?['kind']:[])])
      || !str(payload.name,170) || (payload.name_bn !== undefined && (typeof payload.name_bn !== 'string' || payload.name_bn.length>170))
      || !isUuid(payload.location_id)
      || (payload.expected_updated_at!==undefined && !timestamp(payload.expected_updated_at))
      || (payload.hospital_type!==undefined && ![null,'Public','Private','Other'].includes(payload.hospital_type))
      || ['emergency_department','ambulance_service'].some(k=>payload[k]!==undefined && payload[k]!==null && typeof payload[k]!=='boolean')
      || ['service_area','service_capabilities'].some(k=>payload[k]!==undefined && payload[k]!==null && !str(payload[k],250))
      || (action==='provider.create' && (payload.expected_updated_at!==undefined ||
          (payload.kind==='HOSPITAL' ? ['service_area','service_capabilities'] : ['hospital_type','emergency_department','ambulance_service']).some(k=>Object.hasOwn(payload,k))))
      || (action==='provider.create' ? id!==null || !['HOSPITAL','AMBULANCE'].includes(payload.kind) : !isUuid(id))) return null;
  } else if (Object.hasOwn(states,action)) {
    if (!isUuid(id) || !keys(payload,action==='provider.review'?['state','reason','expected_updated_at']:['state']) || !states[action].includes(payload.state) || (payload.reason!==undefined&&!reviewReasons.includes(payload.reason)) || (payload.expected_updated_at!==undefined&&!timestamp(payload.expected_updated_at))) return null;
  } else if (action==='report.create') {
    if (!isUuid(id) || !keys(payload,['description']) || !str(payload.description,500)) return null;
  } else if (action==='hotline.create') {
    if (id!==null || !keys(payload,['name']) || !str(payload.name,150)) return null;
  } else return null;
  return {action,id,payload};
}
export function adminEnabled(env, config) {
  if (env.ADMIN_DEMO_ENABLED !== 'true') return false;
  if (config.NODE_ENV !== 'development' || config.DATA_MODE !== 'demo' || config.DB_NAME !== 'abhoy_dev'
    || !['127.0.0.1','localhost','::1'].includes(config.DB_HOST) || !env.ADMIN_DB_PASSWORD) throw new Error('Admin demo requires local development configuration.');
  return true;
}
