export function locationShareText(location, precise=false, bn=false){
  if(!location || !['manual','gps','map'].includes(location.type)) return '';
  const label=location.type==='manual' ? [location.area,location.district].filter(Boolean).join(', ') :
    location.type==='gps' ? [location.locality,location.city,location.country].filter(Boolean).join(', ') : '';
  const valid=['gps','map'].includes(location.type) && Number.isFinite(location.latitude) &&
    Math.abs(location.latitude)<=90 && Number.isFinite(location.longitude) && Math.abs(location.longitude)<=180;
  const coords=precise && valid ? location.latitude.toFixed(5)+', '+location.longitude.toFixed(5) : '';
  if(!label && !coords) return '';
  return [bn?'আমার নির্বাচিত অবস্থান':'My selected location', label, coords,
    location.type==='manual'?(bn?'শুধু এলাকা, নির্ভুল অবস্থান নয়':'Area only, not an exact position'):
    location.type==='map'?(bn?'ম্যাপে নির্বাচিত পয়েন্ট':'Selected map point'):(bn?'ডিভাইসের অবস্থান, আনুমানিক হতে পারে':'Device location; may be approximate'),
    bn?'অভয় ডেমো — কোনো জরুরি সেবা বা প্রেরণ অনুরোধ নয়।':'ABHOY demo — not an emergency dispatch request.'].filter(Boolean).join('\n');
}
