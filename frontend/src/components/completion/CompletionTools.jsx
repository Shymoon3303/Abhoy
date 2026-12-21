import {useState} from 'react';
import * as directory from '../../services/directoryService.js';
import {collectDirectory,SNAPSHOT_KEY} from './offlineDirectory.mjs';
import {locationShareText} from './locationShare.mjs';
import './CompletionTools.css';

export function LocationShare({location,language}){
  const bn=language==='bn', t=(a,b)=>bn?b:a;
  const [precise,setPrecise]=useState(false),[message,setMessage]=useState('');
  const text=locationShareText(location,precise,bn);
  if(!location) return null;
  const showPrecise=['map','gps'].includes(location.type)&&Number.isFinite(location.latitude)&&Number.isFinite(location.longitude);
  async function send(method){
    if(!text)return;
    try {
      if(method==='share') await navigator.share({text});
      else await navigator.clipboard.writeText(text);
      setMessage(t('Sharing action completed. No service was contacted by ABHOY.','শেয়ারিং সম্পন্ন। অভয় কোনো সেবায় যোগাযোগ করেনি।'));
    }catch(e){setMessage(e.name==='AbortError'?t('Cancelled.','বাতিল।'):t('Use the selectable text below.','নিচের লেখা নির্বাচন করে কপি করুন।'));}
  }
  return <details className="completion-tools"><summary>{t('Share selected location','নির্বাচিত লোকেশন শেয়ার করুন')}</summary>
    <p>{t('Only share with someone you trust. Nothing is sent until you choose Share or Copy.','বিশ্বস্ত ব্যক্তির সঙ্গেই শেয়ার করুন। শেয়ার বা কপি নির্বাচন না করা পর্যন্ত কিছু পাঠানো হবে না।')}</p>
    {showPrecise&&<label className="completion-check"><input type="checkbox" checked={precise} onChange={e=>{setPrecise(e.target.checked);setMessage('');}}/>{t('Include precise coordinates','নির্ভুল কোঅর্ডিনেট যুক্ত করুন')}</label>}
    {text?<><textarea aria-label={t('Share preview','শেয়ারের লেখা')} readOnly value={text} rows={5}/><div className="completion-actions">
      {typeof navigator.share==='function'&&<button type="button" onClick={()=>send('share')}>{t('Share','শেয়ার')}</button>}
      {navigator.clipboard&&<button type="button" onClick={()=>send('copy')}>{t('Copy text','কপি করুন')}</button>}</div></>:<p>{t('Select an area or explicitly include coordinates.','এলাকা বেছে নিন অথবা কোঅর্ডিনেট যুক্ত করুন।')}</p>}
    <p role="status">{message}</p>
  </details>;
}

export function OfflineDirectory({language}){
 const bn=language==='bn', t=(a,b)=>bn?b:a;
 const [busy,setBusy]=useState(false),[status,setStatus]=useState('');
 async function save(){
   setBusy(true);setStatus('');
   try{
     if(!('serviceWorker' in navigator) || !window.isSecureContext || !navigator.serviceWorker.controller) throw Error('Offline shell unavailable');
     const snapshot=await collectDirectory(directory);
     localStorage.setItem(SNAPSHOT_KEY,JSON.stringify(snapshot));
     setStatus(t('Saved '+snapshot.entries.length+' demo entries for 24 hours.','২৪ ঘণ্টার জন্য '+snapshot.entries.length+'টি ডেমো তথ্য সংরক্ষিত।'));
   }catch{setStatus(t('Could not save. Use the production preview, reload after the offline worker activates, and check your API. Previous copy was not changed.','সংরক্ষণ হয়নি। প্রোডাকশন প্রিভিউ রিলোড করে API পরীক্ষা করুন। আগের কপি অপরিবর্তিত।'));}
   finally{setBusy(false);}
 }
 function clear(){
   try{localStorage.removeItem(SNAPSHOT_KEY);setStatus(t('Saved directory removed.','সংরক্ষিত তালিকা মুছে ফেলা হয়েছে।'));}
   catch{setStatus(t('Storage unavailable.','স্টোরেজ অনুপলব্ধ।'));}
 }
 return <section className="completion-tools completion-offline" aria-labelledby="offline-title">
   <h2 id="offline-title">{t('Offline demo directory','অফলাইন ডেমো তালিকা')}</h2>
   <p>{t('Save a searchable copy of synthetic hospital and ambulance names and areas for 24 hours on this browser. No phone numbers, accounts or location coordinates are stored. Reconnect for current data.','এই ব্রাউজারে ২৪ ঘণ্টার জন্য ডেমো হাসপাতাল ও অ্যাম্বুলেন্সের নাম ও এলাকা রাখুন। ফোন নম্বর, অ্যাকাউন্ট বা কোঅর্ডিনেট রাখা হয় না। নতুন তথ্যের জন্য সংযোগ দিন।')}</p>
   <div className="completion-actions"><button type="button" disabled={busy} onClick={save}>{busy?t('Saving…','সংরক্ষণ হচ্ছে…'):t('Save offline directory','অফলাইনে সংরক্ষণ')}</button>
     <a href="/pwa/offline-v2.html">{t('View offline copy','অফলাইন কপি দেখুন')}</a><button type="button" disabled={busy} onClick={clear}>{t('Remove saved copy','কপি মুছুন')}</button></div>
   <p role="status">{status}</p>
 </section>;
}
