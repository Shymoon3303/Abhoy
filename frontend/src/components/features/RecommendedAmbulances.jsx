import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Ambulance } from "lucide-react";
import { DIRECTORY_DATA_SOURCE } from "../../services/directoryService.js";
import { API_BASE_URL } from "../../services/httpService.js";
import "./Showcase.css";
import "./Motion.css";

export default function RecommendedAmbulances({ area, isBangla }) {
  const [result, setResult] = useState({ area: "", items: [] });

  useEffect(() => {
    if (!area || DIRECTORY_DATA_SOURCE !== "api") return;
    const controller = new AbortController();
    fetch(`${API_BASE_URL}/ambulances/recommendations?area=${encodeURIComponent(area)}`, {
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
    <section className="rec" aria-label={t("Suggested ambulances", "প্রস্তাবিত অ্যাম্বুলেন্স")}>
      <h2><Ambulance aria-hidden="true" /> {t("Suggested ambulances (demo data)", "প্রস্তাবিত অ্যাম্বুলেন্স (ডেমো তথ্য)")}</h2>
      <ol>
        {result.items.map((a, index) => (
          <li key={a.id} className={index === 0 ? "rec-card rec-best" : "rec-card"}>
            <Link to={`/ambulances/${a.id}`}>{(isBangla && a.name_bn) || a.name_en}</Link>
            <p>{a.distance_km} {t("km straight-line", "কিমি (সরলরেখায়)")} · {t("Score", "স্কোর")} {a.score}/100</p>
            <p>{a.covers_area ? t("Lists your area", "আপনার এলাকা তালিকায় আছে") : t("Area coverage not listed", "এলাকার তথ্য নেই")}</p>
          </li>
        ))}
      </ol>
      <p>{t("Availability is unknown. In real danger, call 999.", "প্রাপ্যতা জানা নেই। আসল বিপদে 999-এ কল করুন।")}</p>
    </section>
  );
}
