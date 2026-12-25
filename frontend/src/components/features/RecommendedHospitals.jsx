import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { DIRECTORY_DATA_SOURCE } from "../../services/directoryService.js";
import { API_BASE_URL } from "../../services/httpService.js";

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
    <section aria-label={t("Recommended hospitals", "প্রস্তাবিত হাসপাতাল")} style={{ marginBlock: 24 }}>
      <h2>{t("Recommended (demo data)", "প্রস্তাবিত (ডেমো তথ্য)")}</h2>
      <ol>
        {result.items.map((h) => (
          <li key={h.id}>
            <Link to={`/hospitals/${h.id}`}>{(isBangla && h.name_bn) || h.name_en}</Link>
            {" — "}{h.distance_km} {t("km straight-line", "কিমি (সরলরেখায়)")}
            {" · "}{h.emergency_department ? t("Emergency department", "জরুরি বিভাগ আছে") : t("Emergency department unknown", "জরুরি বিভাগের তথ্য নেই")}
          </li>
        ))}
      </ol>
      <p>{t("Not live availability or medical advice.", "এটি লাইভ প্রাপ্যতা বা চিকিৎসা পরামর্শ নয়।")}</p>
    </section>
  );
}
