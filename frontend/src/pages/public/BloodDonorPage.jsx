import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Copy, Droplets, HeartHandshake, Info, LockKeyhole, MapPin, Share2 } from "lucide-react";
import { BLOOD_GROUPS, donorAreas, findDonors, requestText } from "../../data/demo/bloodDonors.mjs";
import "./HospitalPage.css";
import "./BloodDonorPage.css";

export default function BloodDonorPage() {
  const { language } = useOutletContext();
  const bn = language === "bn";
  const t = (en, bengali) => (bn ? bengali : en);
  const [group, setGroup] = useState("");
  const [area, setArea] = useState("");
  const [open, setOpen] = useState(false);
  const [bags, setBags] = useState(1);
  const [hospital, setHospital] = useState("");
  const [status, setStatus] = useState("");

  const donors = findDonors({ group, area });
  const ready = Boolean(group && hospital.trim());
  const text = ready ? requestText({ group, bags, hospital }, bn) : "";
  const change = (set) => (event) => { set(event.target.value); setStatus(""); };

  async function send() {
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        setStatus(t("Copied. Paste it to someone you trust.", "কপি হয়েছে। বিশ্বস্ত কাউকে পাঠান।"));
      }
    } catch (error) {
      if (error.name !== "AbortError") setStatus(t("Select the text above and copy it.", "ওপরের লেখাটি নির্বাচন করে কপি করুন।"));
    }
  }

  return (
    <section className="hospital-page">
      <div className="hospital-heading">
        <Droplets size={36} aria-hidden="true" />
        <div>
          <h1>{t("Find Blood Donors", "রক্তদাতা খুঁজুন")}</h1>
          <p>{t("Search by blood group and area.", "রক্তের গ্রুপ ও এলাকা দিয়ে খুঁজুন।")}</p>
        </div>
      </div>

      <div className="hospital-demo-notice">
        <Info size={20} aria-hidden="true" />
        <span>{t("Demo donors, not real people. In a real emergency, contact the hospital's blood bank or call 999.",
          "এগুলো ডেমো রক্তদাতা, বাস্তব মানুষ নন। আসল বিপদে হাসপাতালের ব্লাড ব্যাংকে যোগাযোগ করুন বা 999-এ কল করুন।")}</span>
      </div>

      <div className="blood-groups" role="group" aria-label={t("Patient's blood group", "রোগীর রক্তের গ্রুপ")}>
        <span>{t("Patient's group", "রোগীর গ্রুপ")}</span>
        {BLOOD_GROUPS.map((g) => (
          <button key={g} type="button" aria-pressed={group === g}
            onClick={() => { setGroup(group === g ? "" : g); setStatus(""); }}>{g}</button>
        ))}
      </div>

      <div className="blood-bar">
        <select aria-label={t("Area", "এলাকা")} value={area} onChange={change(setArea)}>
          <option value="">{t("All areas", "সব এলাকা")}</option>
          {donorAreas.map((a) => <option key={a}>{a}</option>)}
        </select>
        <button type="button" className="blood-request" aria-expanded={open} onClick={() => setOpen(!open)}>
          <HeartHandshake size={18} aria-hidden="true" /> {t("Prepare blood request", "রক্তের অনুরোধ তৈরি করুন")}
        </button>
      </div>

      {open && (
        <div className="hospital-card blood-form">
          <label>{t("Hospital", "হাসপাতাল")}
            <input value={hospital} maxLength={120} onChange={change(setHospital)} />
          </label>
          <label>{t("Bags", "ব্যাগ")}
            <select value={bags} onChange={change(setBags)}>{[1, 2, 3, 4, 5].map((n) => <option key={n}>{n}</option>)}</select>
          </label>
          {ready ? (
            <>
              <p className="blood-text">{text}</p>
              <button type="button" className="blood-request" onClick={send}>
                {navigator.share ? <Share2 size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
                {navigator.share ? t("Share", "শেয়ার করুন") : t("Copy", "কপি করুন")}
              </button>
            </>
          ) : <p className="blood-text">{t("Choose the blood group and enter the hospital.", "রক্তের গ্রুপ বেছে হাসপাতালের নাম লিখুন।")}</p>}
          <small role="status">{status || t("Nothing is sent automatically, and demo donors are not contacted.",
            "নিজে থেকে কিছু পাঠানো হয় না, ডেমো রক্তদাতাদেরও জানানো হয় না।")}</small>
        </div>
      )}

      <p className="hospital-result-count" role="status">
        {donors.length} {t("demo donors found", "জন ডেমো রক্তদাতা পাওয়া গেছে")}
      </p>

      {donors.length === 0 ? (
        <div className="hospital-state">{t("No matching donor in this area. Try all areas.", "এই এলাকায় মিল পাওয়া যায়নি। সব এলাকা দেখুন।")}</div>
      ) : (
        <div className="hospital-grid">
          {donors.map((d) => (
            <article className="hospital-card" key={d.id}>
              <div className="hospital-card-top">
                <div className="blood-badge">{d.group}</div>
                <span className="hospital-demo-label">{t("Demo", "ডেমো")}</span>
              </div>
              <h2>{t("Demo Donor", "ডেমো রক্তদাতা")} {d.number}</h2>
              <div className="hospital-card-location"><MapPin size={16} aria-hidden="true" /> {d.area}, Dhaka</div>
              <div className="hospital-capabilities">
                {group && <p>{t("Match", "মিল")}: <strong>{d.exact ? t("Same group", "একই গ্রুপ") : t("Compatible group", "উপযোগী গ্রুপ")}</strong></p>}
                <p>{t("Status", "অবস্থা")}: <strong>{d.available ? t("Available", "দিতে পারবেন") : t("Not available now", "এখন পারবেন না")}</strong></p>
                <p className="blood-private"><LockKeyhole size={14} aria-hidden="true" /> {t("Contact is private", "যোগাযোগের তথ্য গোপন")}</p>
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="blood-note">
        {t("Compatibility here is general red-cell matching. The hospital must cross-match before any transfusion. Real donors will be listed only with their own consent.",
          "এখানে সাধারণ গ্রুপ-মিল দেখানো হয়েছে। রক্ত দেওয়ার আগে হাসপাতালকে অবশ্যই ক্রস-ম্যাচ করতে হবে। বাস্তব রক্তদাতা শুধু নিজের সম্মতিতেই যুক্ত হবেন।")}
      </p>
    </section>
  );
}
