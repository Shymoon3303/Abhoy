import { Hospital, MapPin, Phone } from "lucide-react";
import "./OfficialHotlines.css";

// Numbers come from each hospital's own website (linked), checked 2026-12-25.
const realHospitals = [
  {
    name: "Square Hospital", area: "Panthapath", address: "West Panthapath, Dhaka 1205",
    hotline: "10616", emergency: "+880 1713-377775",
    source: "https://www.squarehospital.com/",
  },
  {
    name: "Evercare Hospital Dhaka", area: "Bashundhara", address: "Bashundhara R/A, Dhaka 1229",
    hotline: "10678", emergency: "01714-090000",
    source: "https://www.evercarebd.com/en/dhaka/specialities/accident-emergency",
  },
  {
    name: "United Hospital", area: "Gulshan", address: "Road 71, Gulshan, Dhaka 1212",
    hotline: "10666", emergency: "+880 1914-001234",
    source: "https://www.uhlbd.com/news/index",
  },
];

export function matchRealHospitals(search, area, page) {
  if (page !== 1) return [];
  const q = search.trim().toLowerCase();
  return realHospitals.filter((h) => h.name.toLowerCase().includes(q) && (!area || h.area === area));
}

const tel = (number) => `tel:${number.replace(/[^\d+]/g, "")}`;

export default function RealHospitalCard({ hospital: h, isBangla }) {
  const t = (en, bn) => (isBangla ? bn : en);
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${h.name}, ${h.address}`)}`;

  return (
    <article className="hospital-card">
      <div className="hospital-card-top">
        <div className="hospital-card-icon"><Hospital size={26} /></div>
        <span className="hospital-demo-label">{t("Real", "বাস্তব")}</span>
      </div>
      <h2>{h.name}</h2>
      <div className="hospital-card-location">
        <MapPin size={16} />
        <a href={map} target="_blank" rel="noopener noreferrer">{h.address}</a>
      </div>
      <div className="hospital-capabilities">
        <p>{t("Hotline", "হটলাইন")}: <a href={tel(h.hotline)}><strong>{h.hotline}</strong></a></p>
        <p>{t("Emergency", "জরুরি")}: <a href={tel(h.emergency)}><strong>{h.emergency}</strong></a></p>
      </div>
      <p className="hospital-verification">
        <a href={h.source} target="_blank" rel="noopener noreferrer">{t("Official website", "অফিসিয়াল ওয়েবসাইট")}</a>
      </p>
      <div className="hospital-card-actions">
        <a className="hospital-details-button call-link" href={tel(h.emergency)}>
          <Phone size={17} aria-hidden="true" /> {t("Call", "কল করুন")}
        </a>
        <a className="hospital-details-button" href={map} target="_blank" rel="noopener noreferrer">
          {t("View on map", "ম্যাপে দেখুন")}
        </a>
      </div>
    </article>
  );
}
