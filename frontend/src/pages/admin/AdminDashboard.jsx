import { useEffect, useState } from 'react';
import { Hospital, Ambulance, PhoneCall, ShieldCheck, ArrowRight, RefreshCw, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import * as directoryService from '../../services/directoryService.js';
import { loadAdminPreview } from '../../utils/adminPreview.mjs';

const groups = [
  { key: 'hospitals', en: 'Hospital records', bn: 'হাসপাতালের রেকর্ড', Icon: Hospital },
  { key: 'ambulances', en: 'Ambulance records', bn: 'অ্যাম্বুলেন্সের রেকর্ড', Icon: Ambulance },
  { key: 'hotlines', en: 'Hotline records', bn: 'হটলাইনের রেকর্ড', Icon: PhoneCall },
];

export default function AdminDashboard({ language }) {
  const t = (en, bn) => language === 'bn' ? bn : en;
  const [data, setData] = useState(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setData(null);
    loadAdminPreview(directoryService).then(result => { if (active) setData(result); });
    return () => { active = false; };
  }, [attempt]);
  const preview = data ? groups.flatMap(group => (data[group.key]?.rows ?? []).map(row => ({...row, group}))) : [];
  const statusLabel = status => ({ VERIFIED: t('Verified', 'যাচাইকৃত'), PENDING_VERIFICATION: t('Pending verification', 'যাচাই বাকি'), NEEDS_REVERIFICATION: t('Needs re-verification', 'পুনরায় যাচাই প্রয়োজন') }[status] ?? t('Unknown', 'অজানা'));
  return <>
    <div className="ab-admin-heading">
      <div><p className="ab-admin-eyebrow">{t('ADMINISTRATION / OVERVIEW', 'প্রশাসন / সারসংক্ষেপ')}</p><h1>{t('Dashboard overview', 'ড্যাশবোর্ড সারসংক্ষেপ')}</h1><p>{t('Review the development directory and prepare for verified publication.', 'ডেভেলপমেন্ট ডিরেক্টরি পর্যালোচনা করুন।')}</p></div>
      <button className="ab-admin-button" type="button" onClick={() => {setData(null); setAttempt(n => n + 1);}} disabled={!data}><RefreshCw size={17} aria-hidden="true" /> {t('Refresh', 'রিফ্রেশ')}</button>
    </div>
    <div className="ab-admin-notice" role="note"><Info size={20} aria-hidden="true"/><div><strong>{t('Development preview · read-only', 'ডেভেলপমেন্ট প্রিভিউ · শুধুমাত্র দেখার জন্য')}</strong><p>{t('These counts come from the mock public directory, not the administrative database. No real credentials, publication, or administrative actions are enabled.', 'এই সংখ্যা মক পাবলিক ডিরেক্টরি থেকে নেওয়া, প্রশাসনিক ডেটাবেস থেকে নয়। লগইন, প্রকাশনা বা প্রশাসনিক কাজ চালু নেই।')}</p></div></div>
    <div className="ab-admin-stats" aria-live="polite" aria-busy={!data}>
      {groups.map(({key,en,bn,Icon}) => <article className="ab-admin-stat" key={key}><span className="ab-admin-stat-icon"><Icon size={22} aria-hidden="true"/></span><p>{t(en,bn)}</p><strong>{!data ? '…' : data[key]?.status === 'ready' ? data[key].total : '—'}</strong><small>{!data ? t('Loading…','লোড হচ্ছে…') : data[key]?.status === 'ready' ? t('Demo directory total','ডেমো ডিরেক্টরির মোট') : t('Unavailable · retry','পাওয়া যায়নি · আবার চেষ্টা করুন')}</small><Link to={`/admin/${key}`}>{t('Open section','সেকশন খুলুন')} <ArrowRight size={15} aria-hidden="true"/></Link></article>)}
    </div>
    <div className="ab-admin-panels">
      <section className="ab-admin-panel"><h2>{t('Directory preview', 'ডিরেক্টরি প্রিভিউ')}</h2><p>{t('Up to five records per category, ordered by name for providers.', 'প্রতি বিভাগে সর্বোচ্চ পাঁচটি রেকর্ড।')}</p>
        {!data ? <p role="status">{t('Loading records…','রেকর্ড লোড হচ্ছে…')}</p> : <>{Object.values(data).some(x => x.status === 'error') && <p role="status">{t('Some categories could not load. Refresh to retry.','কিছু বিভাগ লোড হয়নি। আবার চেষ্টা করুন।')}</p>}{preview.length ? <div className="ab-admin-table-wrap" tabIndex={0} aria-label={t('Directory records','ডিরেক্টরি রেকর্ড')}><table><thead><tr><th scope="col">{t('Name','নাম')}</th><th scope="col">{t('Area','এলাকা')}</th><th scope="col">{t('Verification','যাচাই')}</th></tr></thead><tbody>{preview.map((row,i) => <tr key={`${row.group.key}-${row.id ?? i}`}><td><strong>{language === 'bn' ? row.name_bn || row.name_en : row.name_en || row.name_bn}</strong><small>{t(row.group.en,row.group.bn)}</small></td><td>{row.area || '—'}</td><td><span className="ab-admin-status">{statusLabel(row.verification_status)}</span></td></tr>)}</tbody></table></div> : <p>{t('No demo records to display.','দেখানোর মতো ডেমো রেকর্ড নেই।')}</p>}</>}
      </section>
      <section className="ab-admin-panel ab-admin-readiness"><span className="ab-admin-stat-icon"><ShieldCheck size={22} aria-hidden="true"/></span><h2>{t('Integration readiness','ইন্টিগ্রেশন প্রস্তুতি')}</h2><p>{t('Administrative capabilities remain locked until the backend contract and security controls are approved.','ব্যাকএন্ড চুক্তি ও নিরাপত্তা অনুমোদনের আগে প্রশাসনিক সুবিধা বন্ধ থাকবে।')}</p><dl>{[[t('Public mock service','পাবলিক মক সার্ভিস'),t('Read-only','শুধু দেখা')],[t('Authentication','অথেন্টিকেশন'),t('Pending','বাকি')],[t('Administrative API','প্রশাসনিক API'),t('Pending','বাকি')],[t('Publication & audit','প্রকাশনা ও অডিট'),t('Not connected','সংযুক্ত নয়')]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><Link to="/admin/verification">{t('Verification section','যাচাই সেকশন')} <ArrowRight size={16} aria-hidden="true"/></Link></section>
    </div>
  </>;
}
