import { NavLink, Link, Routes, Route, useLocation } from 'react-router-dom';
import { LayoutDashboard, Hospital, Ambulance, PhoneCall, ShieldCheck, FileWarning, History, LockKeyhole, ArrowLeft, Globe, Menu, X, Shield } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import AdminDashboard from '../pages/admin/AdminDashboard.jsx';
import AdminDirectory from '../pages/admin/AdminDirectory.jsx';
import AdminVerification from '../pages/admin/AdminVerification.jsx';
import AdminReports from '../pages/admin/AdminReports.jsx';
import AdminAudit from '../pages/admin/AdminAudit.jsx';
import AdminAccess from '../pages/admin/AdminAccess.jsx';
import './AdminWorkspace.css';

const items = [
  { path: '', en: 'Overview', bn: 'সারসংক্ষেপ', Icon: LayoutDashboard },
  { path: 'hospitals', en: 'Hospitals', bn: 'হাসপাতাল', Icon: Hospital, desc: 'Hospital record management will be connected to protected endpoints.' },
  { path: 'ambulances', en: 'Ambulances', bn: 'অ্যাম্বুলেন্স', Icon: Ambulance, desc: 'Ambulance provider management requires authorized administrative access.' },
  { path: 'hotlines', en: 'Hotlines', bn: 'হটলাইন', Icon: PhoneCall, desc: 'Official hotline records require verified sources before publication.' },
  { path: 'verification', en: 'Verification', bn: 'যাচাই', Icon: ShieldCheck, desc: 'Verification and publication require an approved workflow, source and review history.' },
  { path: 'reports', en: 'Information reports', bn: 'তথ্য রিপোর্ট', Icon: FileWarning, desc: 'Review of incorrect information reports is planned.' },
  { path: 'activity', en: 'Audit history', bn: 'অডিট ইতিহাস', Icon: History, desc: 'Audit events must come from the backend, not invented client activity.' },
  { path: 'login', en: 'Admin access', bn: 'অ্যাডমিন প্রবেশ', Icon: LockKeyhole, desc: 'Real authentication and role-based access control must be implemented by the backend.' },
];
function PendingSection({ item, language }) {
  const bn = language === 'bn';
  return <><div className="ab-admin-heading"><div><p className="ab-admin-eyebrow">{bn?'প্রশাসন':'ADMINISTRATION'}</p><h1>{bn?item.bn:item.en}</h1></div></div><section className="ab-admin-panel ab-admin-pending"><span className="ab-admin-stat-icon"><item.Icon size={26} aria-hidden="true" /></span><h2>{bn?'এই সেকশন এখনো সংযুক্ত নয়':'Section not connected yet'}</h2><p>{bn?'এই সেকশনের কাজ ও নিরাপদ ব্যাকএন্ড ইন্টিগ্রেশন পরবর্তী ধাপে হবে।':item.desc}</p><p>{bn?'এখন কোনো প্রশাসনিক কাজ করা যাবে না।':'No administrative actions are enabled in this preview.'}</p><Link to="/admin">{bn?'সারসংক্ষেপে ফিরে যান':'Return to overview'}</Link></section></>;
}
export default function AdminWorkspace({language, onLanguageChange}) {
  const t = (en,bn) => language === 'bn' ? bn : en;
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const menuButton = useRef(null);
  const main = useRef(null);
  const previousPath = useRef(location.pathname);
  useEffect(() => {
    setOpen(false);
    if (previousPath.current !== location.pathname) main.current?.focus();
    previousPath.current = location.pathname;
  }, [location.pathname]);
  function closeMenu() { setOpen(false); menuButton.current?.focus(); }
  return <div className="ab-admin" onKeyDown={e=>{if(e.key==='Escape' && open) closeMenu();}}>
    <a className="ab-admin-skip" href="#ab-admin-main">{t('Skip to content','মূল অংশে যান')}</a>
    <aside className={`ab-admin-sidebar ${open?'is-open':''}`} id="ab-admin-nav">
      <div className="ab-admin-brand"><span className="ab-admin-brand-icon"><Shield size={25} aria-hidden="true"/></span><div><strong>ABHOY <span lang="bn">অভয়</span></strong><small>{t('Administration','প্রশাসন')}</small></div></div>
      <p className="ab-admin-nav-label">{t('WORKSPACE','ওয়ার্কস্পেস')}</p>
      <nav aria-label={t('Admin sections','প্রশাসনিক বিভাগ')}>
        {items.map(({path,en,bn,Icon}) => <NavLink key={path} to={path?`/admin/${path}`:'/admin'} end={!path} onClick={()=>setOpen(false)}><Icon size={19} aria-hidden="true"/><span>{t(en,bn)}</span></NavLink>)}
      </nav>
      <div className="ab-admin-sidebar-footer"><span>{t('DEVELOPMENT PREVIEW','ডেভেলপমেন্ট প্রিভিউ')}</span><Link to="/"><ArrowLeft size={17} aria-hidden="true"/>{t('Back to public site','পাবলিক সাইটে ফিরুন')}</Link></div>
    </aside>
    <div className="ab-admin-body">
      <header className="ab-admin-topbar"><div className="ab-admin-topbar-left"><button ref={menuButton} type="button" className="ab-admin-menu" aria-label={open?t('Close navigation','নেভিগেশন বন্ধ করুন'):t('Open navigation','নেভিগেশন খুলুন')} aria-expanded={open} aria-controls="ab-admin-nav" onClick={()=>setOpen(x=>!x)}>{open?<X size={23}/>:<Menu size={23}/>}</button><span>{t('Administration workspace','প্রশাসনিক ওয়ার্কস্পেস')}</span></div><div className="ab-admin-topbar-right"><span className="ab-admin-mode">{t('Preview mode','প্রিভিউ মোড')}</span><button type="button" className="ab-admin-button" onClick={()=>onLanguageChange(language==='bn'?'en':'bn')} aria-label={t('Switch to Bengali','ইংরেজি ভাষায় পরিবর্তন করুন')}><Globe size={17} aria-hidden="true"/>{language==='bn'?'EN':'বাংলা'}</button></div></header>
      <main id="ab-admin-main" ref={main} tabIndex={-1} className="ab-admin-content"><Routes><Route index element={<AdminDashboard language={language}/>}/>{items.filter(x=>x.path).map(item=><Route key={item.path} path={item.path} element={['hospitals','ambulances','hotlines'].includes(item.path)?<AdminDirectory key={item.path} kind={item.path} language={language}/>:item.path==='verification'?<AdminVerification language={language}/>:item.path==='reports'?<AdminReports language={language}/>:item.path==='activity'?<AdminAudit language={language}/>:item.path==='login'?<AdminAccess language={language}/>:<PendingSection item={item} language={language}/>}/>)}<Route path="*" element={<PendingSection item={{en:'Page not found',bn:'পেজ পাওয়া যায়নি',Icon:FileWarning,desc:'This route is not part of the current admin preview.'}} language={language}/>}/></Routes></main>
      <footer className="ab-admin-footer">ABHOY · {t('Internal UI preview. Not an authenticated admin session.','অভ্যন্তরীণ UI প্রিভিউ। অথেন্টিকেটেড সেশন নয়।')}</footer>
    </div>
  </div>;
}
