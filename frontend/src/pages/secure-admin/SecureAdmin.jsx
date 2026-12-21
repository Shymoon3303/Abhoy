import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {ShieldCheck,Hospital,Ambulance,Phone,ClipboardList,History,LayoutDashboard,LogOut,Globe,RefreshCw} from 'lucide-react';
import {adminRequest} from './api.mjs';
import './SecureAdmin.css';
const tabs=[
 ['overview','Overview','সারসংক্ষেপ',LayoutDashboard],['HOSPITAL','Hospitals','হাসপাতাল',Hospital],
 ['AMBULANCE','Ambulances','অ্যাম্বুলেন্স',Ambulance],['hotlines','Hotline drafts','হটলাইন খসড়া',Phone],
 ['reviews','Verification','যাচাই',ShieldCheck],['reports','Reports','রিপোর্ট',ClipboardList],['audit','Audit history','অডিট ইতিহাস',History]
];
const blank={name:'',name_bn:'',location_id:'',hospital_type:'',emergency_department:'',ambulance_service:'',service_area:'',service_capabilities:''};
const strip=s=>String(s??'').replace(/^ABHOY DEMO |^DEMO /,'');
export default function SecureAdmin({language,onLanguageChange}){
 const bn=language==='bn', t=(en,bengali)=>bn?bengali:en;
 const [session,setSession]=useState(null),[data,setData]=useState(null),[tab,setTab]=useState('overview');
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState('');
 const [email,setEmail]=useState(''),[password,setPassword]=useState('');
 const [form,setForm]=useState(blank),[editing,setEditing]=useState(null),[search,setSearch]=useState('');
 const [draft,setDraft]=useState(''),[report,setReport]=useState({id:'',description:''});
 const [menu,setMenu]=useState(false),[reviewFilter,setReviewFilter]=useState(''),[reason,setReason]=useState('DEMO_CHECK');
 const switchLanguage=()=>onLanguageChange(bn?'en':'bn');
 function reset(){setSession(null);setData(null);setForm(blank);setEditing(null);setDraft('');setReport({id:'',description:''});setMessage('');setEmail('');setPassword('');setTab('overview');}
 function fail(e){if(e.status===401||e.status===403)reset();setError(e.message||t('Service unavailable.','সেবা পাওয়া যাচ্ছে না।'));}
 async function refresh(token=session?.token){const workspace=await adminRequest('/workspace',{token});setData(workspace);}
 async function login(e){
  e.preventDefault();setBusy(true);setError('');
  try{const value=await adminRequest('/login',{body:{email,password}});setSession(value);setPassword('');await refresh(value.token);}
  catch(e){fail(e);}finally{setBusy(false);}
 }
 async function logout(){setBusy(true);try{await adminRequest('/logout',{token:session.token,body:{}});}catch{}finally{reset();setError('');setBusy(false);}}
 async function reload(){setBusy(true);setError('');try{await refresh();}catch(e){fail(e);}finally{setBusy(false);}}
 async function action(action,id,payload){
  setBusy(true);setError('');setMessage('');
  try{await adminRequest('/actions',{token:session.token,body:{action,id,payload}});setMessage(t('Change saved.','পরিবর্তন সংরক্ষিত।'));await refresh();return true;}
  catch(e){fail(e);return false;}finally{setBusy(false);}
 }
 function selectTab(next){setTab(next);setSearch('');setEditing(null);setForm(blank);setMenu(false);setMessage('');setReviewFilter('');setReason('DEMO_CHECK');}
 useEffect(()=>{document.title=bn?'ABHOY | অভয় — প্রশাসন':'ABHOY — Administration';return()=>{document.title='ABHOY | অভয় - Emergency Assistance Platform';};},[bn]);
 if(!session)return <main className="sa-login"><section className="sa-login-card">
   <div className="sa-login-brand"><ShieldCheck size={34}/><strong>ABHOY | অভয়</strong><button type="button" onClick={switchLanguage}>{bn?'English':'বাংলা'}</button></div>
   <h1>{t('Administrator sign in','প্রশাসনিক প্রবেশ')}</h1>
   <p>{t('Local synthetic development workspace. No operational emergency service.','স্থানীয় ডেমো ওয়ার্কস্পেস। বাস্তব জরুরি সেবা নয়।')}</p>
   <form onSubmit={login}><label>{t('Email','ইমেইল')}<input type="email" autoComplete="username" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)}/></label>
   <label>{t('Password','পাসওয়ার্ড')}<input type="password" autoComplete="current-password" required maxLength={128} value={password} onChange={e=>setPassword(e.target.value)}/></label>
   <button className="sa-primary" disabled={busy}>{busy?t('Signing in…','প্রবেশ করা হচ্ছে…'):t('Sign in','প্রবেশ করুন')}</button></form>
   {error&&<p className="sa-error" role="alert">{error}</p>}<Link to="/">{t('Back to public site','পাবলিক সাইটে ফিরুন')}</Link>
 </section></main>;
 const providers=data?.providers??[];
 const selected=providers.filter(p=>(tab==='reviews'||p.kind===tab)&&(!reviewFilter||p.state===reviewFilter)&&[p.name_en,p.name_bn,p.area].some(v=>String(v??'').toLowerCase().includes(search.toLowerCase())));
 const status=s=>({PENDING_VERIFICATION:t('Pending','অপেক্ষমাণ'),VERIFIED:t('Demo verified','ডেমো যাচাইকৃত'),NEEDS_REVERIFICATION:t('Needs recheck','পুনরায় যাচাই'),PENDING:t('Pending','অপেক্ষমাণ'),IN_REVIEW:t('In review','পর্যালোচনাধীন'),RESOLVED:t('Resolved','সমাধান'),REJECTED:t('Rejected','প্রত্যাখ্যাত'),REVIEWED:t('Reviewed','পর্যালোচিত'),ARCHIVED:t('Archived','আর্কাইভ')})[s]??s;
 const bool=v=>v===''?null:v==='true';
 const submitProvider=async e=>{e.preventDefault();const payload={name:form.name,name_bn:form.name_bn,location_id:form.location_id,...(!editing?{kind:tab}:{expected_updated_at:form.expected_updated_at}),...(tab==='HOSPITAL'?{hospital_type:form.hospital_type||null,emergency_department:bool(form.emergency_department),ambulance_service:bool(form.ambulance_service)}:{service_area:form.service_area.trim()||null,service_capabilities:form.service_capabilities.trim()||null})};if(await action(editing?'provider.edit':'provider.create',editing,payload)){setEditing(null);setForm(blank);}};
 const table=(headers,rows)=><div className="sa-table-wrap"><table><thead><tr>{headers.map(h=><th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{rows.length?rows:<tr><td colSpan={headers.length}>{t('No records available.','কোনো রেকর্ড নেই।')}</td></tr>}</tbody></table></div>;
 return <div className="sa-shell">
  <a className="sa-skip" href="#sa-content">{t('Skip to content','মূল অংশে যান')}</a>
  <aside className={'sa-sidebar '+(menu?'sa-visible':'')}><div className="sa-brand"><ShieldCheck size={30}/><div><strong>ABHOY | অভয়</strong><small>{t('Administration','প্রশাসন')}</small></div></div>
    <nav aria-label={t('Administration sections','প্রশাসনিক বিভাগ')}>{tabs.map(([id,en,bengali,Icon])=><button key={id} type="button" aria-current={id===tab?'page':undefined} onClick={()=>selectTab(id)}><Icon size={19}/>{t(en,bengali)}</button>)}</nav>
    <Link to="/">{t('Public site','পাবলিক সাইট')}</Link>
  </aside>
  <section className="sa-body"><header className="sa-top"><button className="sa-mobile" type="button" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{t('Menu','মেনু')}</button><span>{session.user.name}</span><button onClick={switchLanguage} type="button"><Globe size={16}/>{bn?'EN':'বাংলা'}</button><button disabled={busy} onClick={logout} type="button"><LogOut size={16}/>{t('Sign out','বের হন')}</button></header>
    <main id="sa-content" tabIndex={-1} className="sa-main">
      <div className="sa-heading"><h1>{t(tabs.find(x=>x[0]===tab)[1],tabs.find(x=>x[0]===tab)[2])}</h1><button type="button" disabled={busy} onClick={reload}><RefreshCw size={17}/>{t('Refresh','রিফ্রেশ')}</button></div>
      <div className="sa-notice"><ShieldCheck size={21}/><span>{t('Synthetic records only. No calls, real verification, or public publication. Never enter real personal or emergency information.','শুধু ডেমো তথ্য। কল, বাস্তব যাচাই বা প্রকাশনা নেই। বাস্তব ব্যক্তিগত বা জরুরি তথ্য লিখবেন না।')}</span></div>
      {error&&<p className="sa-error" role="alert">{error}</p>}{message&&<p className="sa-success" role="status">{message}</p>}
      {!data?<p role="status">{busy?t('Loading…','লোড হচ্ছে…'):t('Workspace unavailable. Try Refresh.','ওয়ার্কস্পেস নেই। রিফ্রেশ করুন।')}</p>:<>
      {tab==='overview'&&<><div className="sa-stats">{[['HOSPITAL',Hospital,providers.filter(x=>x.kind==='HOSPITAL').length],['AMBULANCE',Ambulance,providers.filter(x=>x.kind==='AMBULANCE').length],['hotlines',Phone,data.hotlines.length],['reports',ClipboardList,data.reports.filter(x=>['PENDING','IN_REVIEW'].includes(x.state)).length]].map(([key,Icon,count])=><button className="sa-stat" key={key} onClick={()=>selectTab(key)}><Icon size={23}/><strong>{count}</strong><span>{t(tabs.find(x=>x[0]===key)[1],tabs.find(x=>x[0]===key)[2])}</span></button>)}</div><section className="sa-panel"><h2>{t('Recent changes','সাম্প্রতিক পরিবর্তন')}</h2>{table([t('Action','কাজ'),t('Date','তারিখ')],data.audit.slice(0,8).map(r=><tr key={r.id}><td>{r.action}</td><td>{new Date(r.created_at).toLocaleString()}</td></tr>))}</section></>}
      {['HOSPITAL','AMBULANCE'].includes(tab)&&<section className="sa-panel"><h2>{editing?t('Edit demonstration provider','ডেমো তথ্য সম্পাদনা'):t('Add demonstration provider','ডেমো তথ্য যোগ করুন')}</h2><form className="sa-form" onSubmit={submitProvider}>
       <label>{t('Synthetic name (English)','ডেমো নাম (ইংরেজি)')}<input required maxLength={170} value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>
       <label>{t('Synthetic name (Bangla, optional)','ডেমো নাম (বাংলা, ঐচ্ছিক)')}<input maxLength={170} value={form.name_bn} onChange={e=>setForm({...form,name_bn:e.target.value})}/></label>
       <label>{t('Supported area','এলাকা')}<select required value={form.location_id} onChange={e=>setForm({...form,location_id:e.target.value})}><option value="">{t('Choose area','এলাকা বেছে নিন')}</option>{data.locations.map(l=><option value={l.id} key={l.id}>{l.area}</option>)}</select></label>
        {tab==='HOSPITAL'?<><label>{t('Facility type','প্রতিষ্ঠানের ধরন')}<select value={form.hospital_type} onChange={e=>setForm({...form,hospital_type:e.target.value})}><option value="">{t('Unknown','অজানা')}</option>{['Public','Private','Other'].map(v=><option key={v} value={v}>{v}</option>)}</select></label>
       {[['emergency_department','Emergency department','জরুরি বিভাগ'],['ambulance_service','Ambulance service','অ্যাম্বুলেন্স সেবা']].map(([key,en,bengali])=><label key={key}>{t(en,bengali)}<select value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}><option value="">{t('Unknown','অজানা')}</option><option value="true">{t('Yes (demo)','হ্যাঁ (ডেমো)')}</option><option value="false">{t('No (demo)','না (ডেমো)')}</option></select></label>)}</>:<>
       <label>{t('Synthetic service area','ডেমো সেবা এলাকা')}<input maxLength={250} value={form.service_area} onChange={e=>setForm({...form,service_area:e.target.value})}/></label>
       <label>{t('Synthetic capabilities','ডেমো সক্ষমতা')}<textarea maxLength={250} value={form.service_capabilities} onChange={e=>setForm({...form,service_capabilities:e.target.value})}/></label></>}
       <button className="sa-primary" disabled={busy}>{t('Save demo record','ডেমো সংরক্ষণ')}</button>{editing&&<button type="button" onClick={()=>{setEditing(null);setForm(blank);}}>{t('Cancel','বাতিল')}</button>}</form></section>}
      {['HOSPITAL','AMBULANCE','reviews'].includes(tab)&&<section className="sa-panel"><label>{t('Search providers','সেবা খুঁজুন')}<input type="search" value={search} onChange={e=>setSearch(e.target.value)}/></label>
       {tab==='reviews'&&<div className="sa-review-filters"><label>{t('Filter status','অবস্থা')}<select value={reviewFilter} onChange={e=>setReviewFilter(e.target.value)}><option value="">{t('All','সব')}</option>{['PENDING_VERIFICATION','VERIFIED','NEEDS_REVERIFICATION'].map(v=><option key={v} value={v}>{status(v)}</option>)}</select></label><label>{t('Review reason','ডেমো যাচাই কারণ')}<select value={reason} onChange={e=>setReason(e.target.value)}><option value="DEMO_CHECK">{t('Demo checklist','ডেমো চেকলিস্ট')}</option><option value="DEMO_CORRECTION">{t('Demo correction','ডেমো সংশোধন')}</option><option value="DEMO_RECHECK">{t('Demo recheck','ডেমো পুনরায় যাচাই')}</option></select></label></div>}
       {table([t('Name','নাম'),t('Area','এলাকা'),t('Status','অবস্থা'),t('Action','কাজ')],selected.map(p=><tr key={p.id}><td>{bn&&p.name_bn?p.name_bn:p.name_en}</td><td>{p.area}</td><td><span className="sa-status">{status(p.state)}</span></td><td>{tab==='reviews'?<div className="sa-actions"><button disabled={busy||p.state==='VERIFIED'} onClick={()=>action('provider.review',p.id,{state:'VERIFIED',reason,expected_updated_at:p.updated_at})}>{t('Demo approve','ডেমো অনুমোদন')}</button><button disabled={busy||p.state==='NEEDS_REVERIFICATION'} onClick={()=>action('provider.review',p.id,{state:'NEEDS_REVERIFICATION',reason,expected_updated_at:p.updated_at})}>{t('Request recheck','পুনরায় যাচাই')}</button></div>:<button disabled={busy||p.state==='VERIFIED'} onClick={()=>{setEditing(p.id);setForm({...blank,name:strip(p.name_en),name_bn:strip(p.name_bn),location_id:p.location_id,expected_updated_at:p.updated_at,hospital_type:p.hospital_type??'',emergency_department:p.emergency_department==null?'':String(p.emergency_department),ambulance_service:p.ambulance_service==null?'':String(p.ambulance_service),service_area:p.service_area??'',service_capabilities:p.service_capabilities??''});}}>{t('Edit','সম্পাদনা')}</button>}</td></tr>))}
       </section>}
      {tab==='reviews'&&<section className="sa-panel"><h2>{t('Synthetic review history','ডেমো যাচাই ইতিহাস')}</h2>{table([t('Provider','সেবা'),t('Status','অবস্থা'),t('Reason','কারণ'),t('Date','তারিখ')],(data.verification??[]).map(r=><tr key={r.id}><td>{r.name_en}</td><td>{status(r.state)}</td><td>{r.reason}</td><td>{new Date(r.verified_at).toLocaleString()}</td></tr>))}</section>}
      {tab==='hotlines'&&<section className="sa-panel"><h2>{t('Add internal hotline draft (no number)','অভ্যন্তরীণ হটলাইন খসড়া (নম্বর নেই)')}</h2><form className="sa-form" onSubmit={async e=>{e.preventDefault();if(await action('hotline.create',null,{name:draft}))setDraft('');}}><label>{t('Synthetic label','ডেমো নাম')}<input required maxLength={150} value={draft} onChange={e=>setDraft(e.target.value)}/></label><button className="sa-primary" disabled={busy}>{t('Create draft','খসড়া তৈরি')}</button></form>
       {table([t('Label','নাম'),t('Status','অবস্থা'),t('Action','কাজ')],data.hotlines.map(p=><tr key={p.id}><td>{p.name}</td><td>{status(p.state)}</td><td className="sa-actions">{p.state==='PENDING'&&<button disabled={busy} onClick={()=>action('hotline.transition',p.id,{state:'REVIEWED'})}>{t('Review','পর্যালোচনা')}</button>}{p.state!=='ARCHIVED'&&<button disabled={busy} onClick={()=>action('hotline.transition',p.id,{state:'ARCHIVED'})}>{t('Archive','আর্কাইভ')}</button>}</td></tr>))}
      </section>}
      {tab==='reports'&&<section className="sa-panel"><h2>{t('Create synthetic information report','ডেমো তথ্য রিপোর্ট তৈরি')}</h2><form className="sa-form" onSubmit={async e=>{e.preventDefault();if(await action('report.create',report.id,{description:report.description}))setReport({id:'',description:''});}}><label>{t('Provider','সেবা')}<select required value={report.id} onChange={e=>setReport({...report,id:e.target.value})}><option value="">{t('Select provider','সেবা বাছাই')}</option>{providers.map(p=><option key={p.id} value={p.id}>{p.name_en}</option>)}</select></label><label>{t('Synthetic issue','ডেমো সমস্যা')}<textarea required maxLength={500} value={report.description} onChange={e=>setReport({...report,description:e.target.value})}/></label><button className="sa-primary" disabled={busy}>{t('Submit demo report','ডেমো রিপোর্ট পাঠান')}</button></form>
       {table([t('Provider','সেবা'),t('Issue','সমস্যা'),t('Status','অবস্থা'),t('Action','কাজ')],data.reports.map(r=><tr key={r.id}><td>{r.name_en}</td><td>{r.description}</td><td>{status(r.state)}</td><td className="sa-actions">{(r.state==='PENDING'?['IN_REVIEW']:r.state==='IN_REVIEW'?['RESOLVED','REJECTED']:[]).map(s=><button disabled={busy} key={s} onClick={()=>action('report.transition',r.id,{state:s})}>{status(s)}</button>)}</td></tr>))}
      </section>}
      {tab==='audit'&&<section className="sa-panel">{table([t('Action','কাজ'),t('Record','রেকর্ড'),t('Date','তারিখ')],data.audit.map(r=><tr key={r.id}><td>{r.action}</td><td><code>{r.entity_id}</code></td><td>{new Date(r.created_at).toLocaleString()}</td></tr>))}</section>}
      </>}
    </main>
  </section>
 </div>;
}
