import { Ambulance, MapPin, Phone } from "lucide-react";
import { sortAmbulances, telLink } from "../../data/realAmbulances.mjs";
import { getManualAreaPoint } from "../../utils/manualAreaPoints.js";
import "./CallAmbulance.css";

// Links open the phone's dialer; the person still has to press call.
export default function CallAmbulance({ area, isBangla }) {
  const t = (en, bn) => (isBangla ? bn : en);
  const services = sortAmbulances(area ? getManualAreaPoint({ type: "manual", district: "Dhaka", area }) : null);

  return (
    <section className="call-amb" aria-label={t("Call an ambulance", "অ্যাম্বুলেন্স ডাকুন")}>
      <a className="call-amb-main" href="tel:999">
        <Ambulance size={40} aria-hidden="true" />
        <span>
          <strong>{t("Call an ambulance now", "এখনই অ্যাম্বুলেন্স ডাকুন")}</strong>
          <small>{t("Opens your phone with 999. Real number, do not call to test.", "ফোনে 999 উঠে আসবে। আসল নম্বর, পরীক্ষা করতে কল করবেন না।")}</small>
        </span>
        <b>999</b>
      </a>
      <h2>{t("Hospital ambulance lines", "হাসপাতালের অ্যাম্বুলেন্স নম্বর")}</h2>
      <div className="call-amb-list">
        {services.map((s, i) => (
          <article key={s.id} className="hospital-card">
            <div className="hospital-card-top">
              <div className="hospital-card-icon"><Ambulance size={26} aria-hidden="true" /></div>
              <span className="hospital-demo-label">{s.km !== null && i === 0 ? t("Real · Nearest listed", "বাস্তব · তালিকায় সবচেয়ে কাছে") : t("Real", "বাস্তব")}</span>
            </div>
            <h2>{t(s.name, s.bn)}</h2>
            <div className="hospital-card-location"><MapPin size={16} aria-hidden="true" /> {s.address}</div>
            <div className="hospital-capabilities">
              {s.km !== null && <p>{t("Distance", "দূরত্ব")}: <strong>{t(`about ${s.km.toFixed(1)} km, straight line`, `প্রায় ${s.km.toFixed(1)} কিমি, সরলরেখায়`)}</strong></p>}
              <p>{t("Number", "নম্বর")}: <strong>{s.number}</strong></p>
              <p><a href={s.source} target="_blank" rel="noopener noreferrer">{t("Official website", "অফিসিয়াল ওয়েবসাইট")}</a></p>
            </div>
            <a className="call-amb-btn" href={telLink(s.number)}><Phone size={18} aria-hidden="true" /> {t("Call", "কল করুন")}</a>
          </article>
        ))}
      </div>
      <p className="call-amb-note">
        {!area && t("Choose an area below to see the nearest first. ", "নিচে এলাকা বেছে নিলে কাছেরটি আগে দেখাবে। ")}
        {t("Numbers come from the hospitals' websites. Availability, coverage and cost are not confirmed.", "নম্বর হাসপাতালের ওয়েবসাইট থেকে নেওয়া। প্রাপ্যতা, সেবার এলাকা ও খরচ নিশ্চিত করা হয়নি।")}
      </p>
    </section>
  );
}
