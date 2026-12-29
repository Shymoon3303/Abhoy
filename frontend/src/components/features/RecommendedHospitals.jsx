import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { DIRECTORY_DATA_SOURCE } from "../../services/directoryService.js";
import { API_BASE_URL } from "../../services/httpService.js";
import "./Showcase.css";

export default function RecommendedHospitals({ area, isBangla }) {
  const [result, setResult] = useState({ area: "", items: [] });

  useEffect(() => {
    if (!area || DIRECTORY_DATA_SOURCE !== "api") return;
    const controller = new AbortController();
    fetch(`${API_BASE_URL}/hospitals/recommendations?area=${encodeURIComponent(area)}`, {
      signal: controller.signal, cache: "no-store", credentials: "omit",
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((body) => {
        if (body?.meta?.data_mode === "demo") setResult({ area, items: body.data });
      })
      .catch(() => {});
    return () => controller.abort();
  }, [area]);

  if (!area || result.area !== area || !result.items.length) return null;
  const t = (en, bn) => (isBangla ? bn : en);

  return (
    <section className="rec" aria-label={t("Recommended hospitals", "প্রস্তাবিত হাসপাতাল")}>
      <h2>{t("Recommended (demo data)", "প্রস্তাবিত (ডেমো তথ্য)")}</h2>
      <ol>
        {result.items.map((h, index) => {
          const emergency = h.emergency_department ? 50 : 0;
          const ambulance = h.ambulance_service ? 10 : 0;
          const rows = [
            [t("Emergency department", "জরুরি বিভাগ"), emergency, 50],
            [t("Distance", "দূরত্ব"), h.score - emergency - ambulance, 40],
            [t("Ambulance", "অ্যাম্বুলেন্স"), ambulance, 10],
          ];
          return (
            <li key={h.id} className={index === 0 ? "rec-card rec-best" : "rec-card"}>
              <Link to={`/hospitals/${h.id}`}>{(isBangla && h.name_bn) || h.name_en}</Link>
              <p>{h.distance_km} {t("km straight-line", "কিমি (সরলরেখায়)")} · {t("Score", "স্কোর")} {h.score}/100</p>
              {rows.map(([label, value, max]) => (
                <label key={label}>
                  <span>{label}</span>
                  <meter min="0" max={max} value={value} />
                </label>
              ))}
            </li>
          );
        })}
      </ol>
      <p>{t("Not live availability or medical advice.", "এটি লাইভ প্রাপ্যতা বা চিকিৎসা পরামর্শ নয়।")}</p>
    </section>
  );
}
