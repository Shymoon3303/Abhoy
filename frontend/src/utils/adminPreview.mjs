// Read-only adapter for the demo public directory. Not an admin API.
export function summarizeDemoResponse(response, kind) {
  if (response?.success !== true || response.meta?.data_mode !== 'demo' || !Array.isArray(response.data)) {
    throw new Error('Demo directory response unavailable');
  }
  const rows = response.data;
  if (rows.some(row => row?.is_demo !== true || row.calling_enabled !== false)) {
    throw new Error('Non-demo or callable record rejected');
  }
  const total = kind === 'hotlines' ? rows.length : response.meta?.pagination?.total;
  if (!Number.isSafeInteger(total) || total < rows.length) throw new Error('Invalid directory total');
  return { total, rows: rows.slice(0, 5).map(({id, name_en, name_bn, area, verification_status}) => ({id, name_en, name_bn, area, verification_status})) };
}
export async function loadAdminPreview(service) {
  const definitions = [['hospitals', 'getHospitals'], ['ambulances', 'getAmbulances'], ['hotlines', 'getHotlines']];
  const entries = await Promise.all(definitions.map(async ([kind, method]) => {
    try {
      if (typeof service[method] !== 'function') throw new Error('Service unavailable');
      const response = await (kind === 'hotlines' ? service[method]() : service[method]({ page: 1, limit: 5, sort: 'name_asc' }));
      return [kind, { status: 'ready', ...summarizeDemoResponse(response, kind) }];
    } catch {
      return [kind, { status: 'error', total: null, rows: [] }];
    }
  }));
  return Object.fromEntries(entries);
}
