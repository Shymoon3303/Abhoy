import "./OfficialHotlines.css";

// Real hospitals. Numbers come from each hospital's own website (linked).
// No tel: links: calling stays disabled in this prototype.
const CHECKED = "2026-12-25";

const hospitals = [
  {
    name: "Square Hospital", address: "West Panthapath, Dhaka 1205",
    numbers: ["10616", "+880 1713-377775"],
    source: "https://www.squarehospital.com/",
  },
  {
    name: "Evercare Hospital Dhaka", address: "Bashundhara R/A, Dhaka 1229",
    numbers: ["10678", "01714-090000"],
    source: "https://www.evercarebd.com/en/dhaka/specialities/accident-emergency",
  },
  {
    name: "United Hospital", address: "Road 71, Gulshan, Dhaka 1212",
    numbers: ["10666", "+880 1914-001234"],
    source: "https://www.uhlbd.com/news/index",
  },
];

export default function OfficialHospitals({ isBangla }) {
  const t = (en, bn) => (isBangla ? bn : en);

  return (
    <section className="official" aria-labelledby="official-hospitals-title">
      <h2 id="official-hospitals-title">{t("Real hospitals (from official websites)", "বাস্তব হাসপাতাল (অফিসিয়াল ওয়েবসাইট থেকে)")}</h2>
      <ul>
        {hospitals.map((h) => (
          <li key={h.name}>
            <b>{h.name}</b>
            <span>{h.address}</span>
            {h.numbers.map((n) => <strong key={n}>{n}</strong>)}
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${h.name}, ${h.address}`)}`} target="_blank" rel="noopener noreferrer">{t("View on map", "ম্যাপে দেখুন")}</a>
            <a href={h.source} target="_blank" rel="noopener noreferrer">{t("Official source", "অফিসিয়াল উৎস")}</a>
          </li>
        ))}
      </ul>
      <p>
        {t("Checked", "যাচাইয়ের তারিখ")} {CHECKED}. {t("Not confirmed with the hospitals; availability is unknown. In danger, call 999.",
          "হাসপাতালের সাথে সরাসরি নিশ্চিত করা হয়নি; প্রাপ্যতা জানা নেই। বিপদে 999-এ কল করুন।")}
      </p>
    </section>
  );
}
