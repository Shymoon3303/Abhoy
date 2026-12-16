import { useEffect, useMemo, useRef, useState } from 'react';
import { Hospital, Ambulance, PhoneCall, RefreshCw, Search, Info, Eye, X, ChevronLeft, ChevronRight, LockKeyhole } from 'lucide-react';
import * as directoryService from '../../services/directoryService.js';
import { loadAdminDirectory, filterAdminDirectory } from '../../utils/adminDirectory.mjs';
import './AdminDirectory.css';

const definitions = {
  hospitals: {en:'Hospital management',bn:'হাসপাতাল ব্যবস্থাপনা',Icon:Hospital},
  ambulances: {en:'Ambulance management',bn:'অ্যাম্বুলেন্স ব্যবস্থাপনা',Icon:Ambulance},
  hotlines: {en:'Hotline management',bn:'হটলাইন ব্যবস্থাপনা',Icon:PhoneCall},
};
const PAGE_SIZE=10;
const statuses=['PENDING_VERIFICATION','VERIFIED','NEEDS_REVERIFICATION'];
export default function AdminDirectory({kind,language}) {
  const t=(en,bn)=>language==='bn'?bn:en;
  const config=definitions[kind];
  const [state,setState]=useState({status:'loading',rows:[]});
  const [attempt,setAttempt]=useState(0);
  const [q,setQ]=useState('');
  const [area,setArea]=useState('');
  const [status,setStatus]=useState('');
  const [sort,setSort]=useState('name_asc');
  const [page,setPage]=useState(1);
  const [selected,setSelected]=useState(null);
  const detailHeading=useRef(null);
  useEffect(()=>{if(selected)detailHeading.current?.focus();},[selected]);
  useEffect(()=>{
    let active=true;
    setState({status:'loading',rows:[]});
    loadAdminDirectory(directoryService,kind).then(rows=>{if(active)setState({status:'ready',rows});},()=>{if(active)setState({status:'error',rows:[]});});
    return ()=>{active=false;};
  },[kind,attempt]);
  const areas=useMemo(()=>[...new Set(state.rows.map(r=>r.area).filter(Boolean))].sort(),[state.rows]);
  const filtered=useMemo(()=>filterAdminDirectory(state.rows,{q,area,status,sort}),[state.rows,q,area,status,sort]);
  const pages=Math.max(1,Math.ceil(filtered.length/PAGE_SIZE));
  const current=Math.min(page,pages);
  const visible=filtered.slice((current-1)*PAGE_SIZE,current*PAGE_SIZE);
  const detail=filtered.find(r=>r.id===selected);
  const statusLabel=value=>({PENDING_VERIFICATION:t('Pending verification','যাচাই বাকি'),VERIFIED:t('Verified','যাচাইকৃত'),NEEDS_REVERIFICATION:t('Needs re-verification','পুনরায় যাচাই প্রয়োজন')}[value]??t('Unknown','অজানা'));
  const name=row=>language==='bn'?row.name_bn||row.name_en:row.name_en||row.name_bn;
  const value=x=>x===true?t('Yes','হ্যাঁ'):x===false?t('No','না'):x||t('Unknown','অজানা');
  function change(setter,next){setter(next);setPage(1);setSelected(null);}
  function reset(){setQ('');setArea('');setStatus('');setSort('name_asc');setPage(1);setSelected(null);}
  function refresh(){reset();setState({status:'loading',rows:[]});setAttempt(x=>x+1);}
  const detailFields=detail?[ [t('Record ID','রেকর্ড আইডি'),detail.id], [t('English name','ইংরেজি নাম'),detail.name_en], [t('Bengali name','বাংলা নাম'),detail.name_bn], ...(kind==='hotlines'?[]:[[t('District','জেলা'),detail.district],[t('Area','এলাকা'),detail.area],[t('Address','ঠিকানা'),detail.address]]), ...(kind==='hospitals'?[[t('Facility type','প্রতিষ্ঠানের ধরন'),detail.hospital_type],[t('Emergency department','জরুরি বিভাগ'),detail.emergency_department],[t('Ambulance service','অ্যাম্বুলেন্স সেবা'),detail.ambulance_service]]:kind==='ambulances'?[[t('Service area','সেবার এলাকা'),detail.service_area],[t('Capabilities','সেবার সক্ষমতা'),detail.service_capabilities]]:[]),[t('Verification','যাচাই'),statusLabel(detail.verification_status)],[t('Contact details','যোগাযোগ'),t('Withheld in demo','ডেমোতে প্রকাশিত নয়')]]:[];
  return <>
    <div className="ab-admin-heading"><div><p className="ab-admin-eyebrow">{t('ADMINISTRATION / DIRECTORY','প্রশাসন / ডিরেক্টরি')}</p><h1>{t(config.en,config.bn)}</h1><p>{t('Browse and inspect directory records before secure integration.','নিরাপদ ইন্টিগ্রেশনের আগে ডিরেক্টরি রেকর্ড দেখুন।')}</p></div><button className="ab-admin-button" type="button" onClick={refresh} disabled={state.status==='loading'}><RefreshCw size={17} aria-hidden="true"/>{t('Refresh','রিফ্রেশ')}</button></div>
    <div className="ab-admin-notice" role="note"><Info size={20} aria-hidden="true"/><div><strong>{t('Development preview · read-only','ডেভেলপমেন্ট প্রিভিউ · শুধুমাত্র দেখা')}</strong><p>{t('Mock records only. Create, edit, delete and publication require approved administrative APIs and authorization. Verification does not indicate live availability.','শুধু মক রেকর্ড। যোগ, সম্পাদনা, মুছতে ও প্রকাশ করতে অনুমোদিত API প্রয়োজন। যাচাই মানে তাৎক্ষণিক সেবা পাওয়া নিশ্চিত নয়।')}</p></div></div>
    <section className="ab-admin-panel ab-dir-panel" aria-busy={state.status==='loading'}>
      <div className="ab-dir-header"><span className="ab-admin-stat-icon"><config.Icon size={22} aria-hidden="true"/></span><div><h2>{t('Directory records','ডিরেক্টরি রেকর্ড')}</h2><p role="status">{state.status==='ready'?`${filtered.length} / ${state.rows.length} ${t('demo records','ডেমো রেকর্ড')}`:state.status==='loading'?t('Loading…','লোড হচ্ছে…'):t('Unavailable','পাওয়া যায়নি')}</p></div><span className="ab-dir-locked"><LockKeyhole size={15} aria-hidden="true"/>{t('Read-only','শুধু দেখা')}</span></div>
      <div className="ab-dir-filters">
        <label className="ab-dir-search"><span>{t('Search names','নাম খুঁজুন')}</span><span className="ab-dir-input-wrap"><Search size={17} aria-hidden="true"/><input value={q} maxLength={100} onChange={e=>change(setQ,e.target.value)} placeholder={t('English or Bengali name','ইংরেজি বা বাংলা নাম')}/></span></label>
        {kind!=='hotlines'&&<label><span>{t('Area','এলাকা')}</span><select value={area} onChange={e=>change(setArea,e.target.value)}><option value="">{t('All areas','সব এলাকা')}</option>{areas.map(a=><option key={a} value={a}>{a}</option>)}</select></label>}
        <label><span>{t('Verification','যাচাই')}</span><select value={status} onChange={e=>change(setStatus,e.target.value)}><option value="">{t('All statuses','সব অবস্থা')}</option>{statuses.map(s=><option key={s} value={s}>{statusLabel(s)}</option>)}</select></label>
        <label><span>{t('Sort by name','নাম অনুযায়ী সাজান')}</span><select value={sort} onChange={e=>change(setSort,e.target.value)}><option value="name_asc">A–Z</option><option value="name_desc">Z–A</option></select></label>
        <button className="ab-admin-button" type="button" onClick={reset}>{t('Reset','রিসেট')}</button>
      </div>
      {state.status==='loading'?<p className="ab-dir-empty" role="status">{t('Loading demo records…','ডেমো রেকর্ড লোড হচ্ছে…')}</p>:state.status==='error'?<div className="ab-dir-empty" role="alert"><h2>{t('Could not load demo records','ডেমো রেকর্ড লোড হয়নি')}</h2><p>{t('Only valid, non-callable demo records are accepted.','শুধু নিরাপদ ডেমো রেকর্ড গ্রহণযোগ্য।')}</p><button type="button" className="ab-admin-button" onClick={refresh}>{t('Try again','আবার চেষ্টা করুন')}</button></div>:visible.length===0?<div className="ab-dir-empty"><h2>{state.rows.length?t('No matching records','মিলে এমন রেকর্ড নেই'):t('No demo records available','ডেমো রেকর্ড নেই')}</h2><p>{state.rows.length?t('Try a different search or reset filters.','অন্যভাবে খুঁজুন অথবা ফিল্টার রিসেট করুন।'):kind==='hotlines'?t('Hotlines are intentionally empty until official information is verified.','অফিশিয়াল তথ্য যাচাইয়ের আগে হটলাইন খালি রাখা হয়েছে।'):t('This demo directory is empty.','ডেমো ডিরেক্টরি খালি।')}</p>{state.rows.length>0&&<button type="button" className="ab-admin-button" onClick={reset}>{t('Clear filters','ফিল্টার সরান')}</button>}</div>:<><div className="ab-admin-table-wrap" tabIndex={0} aria-label={t('Scrollable directory table','স্ক্রলযোগ্য ডিরেক্টরি টেবিল')}><table className="ab-dir-table"><thead><tr><th scope="col">{t('Name','নাম')}</th>{kind!=='hotlines'&&<th scope="col">{t('Area / district','এলাকা / জেলা')}</th>}<th scope="col">{t('Verification','যাচাই')}</th><th scope="col">{t('Record type','রেকর্ডের ধরন')}</th><th scope="col">{t('Details','বিস্তারিত')}</th></tr></thead><tbody>{visible.map(row=><tr key={row.id}><td><strong>{name(row)}</strong>{row.name_bn&&language!=='bn'&&<small lang="bn">{row.name_bn}</small>}</td>{kind!=='hotlines'&&<td>{value(row.area)}<small>{value(row.district)}</small></td>}<td><span className="ab-admin-status">{statusLabel(row.verification_status)}</span></td><td><span className="ab-admin-status">{t('Demo','ডেমো')}</span></td><td><button className="ab-admin-button" type="button" aria-expanded={selected===row.id} aria-controls={selected===row.id?'ab-dir-details':undefined} aria-label={`${t('View','দেখুন')} ${name(row)}`} onClick={()=>setSelected(old=>old===row.id?null:row.id)}><Eye size={15} aria-hidden="true"/>{t('View','দেখুন')}</button></td></tr>)}</tbody></table></div><div className="ab-dir-pagination"><span>{t('Page','পৃষ্ঠা')} {current} / {pages}</span><div><button className="ab-admin-button" type="button" disabled={current===1} onClick={()=>{setSelected(null);setPage(current-1);}}><ChevronLeft size={16} aria-hidden="true"/>{t('Previous','আগের')}</button><button className="ab-admin-button" type="button" disabled={current===pages} onClick={()=>{setSelected(null);setPage(current+1);}}>{t('Next','পরের')}<ChevronRight size={16} aria-hidden="true"/></button></div></div></>}
    </section>
    {detail&&<section className="ab-admin-panel ab-dir-details" id="ab-dir-details" aria-labelledby="ab-dir-detail-heading"><div className="ab-dir-header"><div><h2 id="ab-dir-detail-heading" ref={detailHeading} tabIndex={-1}>{name(detail)}</h2><p>{t('Read-only record details','শুধুমাত্র দেখার জন্য রেকর্ড')}</p></div><button className="ab-admin-button" type="button" onClick={()=>{document.querySelector('button[aria-expanded="true"][aria-controls="ab-dir-details"]')?.focus();setSelected(null);}}><X size={17} aria-hidden="true"/>{t('Close','বন্ধ')}</button></div><dl>{detailFields.map(([label,v])=><div key={label}><dt>{label}</dt><dd>{value(v)}</dd></div>)}</dl><p>{t('Synthetic record. No operational contact, availability or publication is implied.','কৃত্রিম রেকর্ড। বাস্তব যোগাযোগ, সেবা বা প্রকাশনা নির্দেশ করে না।')}</p></section>}
  </>;
}
