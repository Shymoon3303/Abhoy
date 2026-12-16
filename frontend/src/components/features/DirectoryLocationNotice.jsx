import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import "./DirectoryLocationNotice.css";

export default function DirectoryLocationNotice({
  language, selectedLocation, match, area, locationsReady, locationError, onConfirmArea,
}) {
  if (!selectedLocation || !locationsReady) return null;

  const t = (en, bn) => language === "bn" ? bn : en;
  const label = selectedLocation.type === "gps"
    ? selectedLocation.label || t("Current position — area unknown", "বর্তমান অবস্থান — এলাকা অজানা")
    : selectedLocation.type === "map"
      ? t("Selected map pin", "নির্বাচিত ম্যাপ পিন")
      : selectedLocation.area;
  const shownArea = area || t("All Dhaka demo areas", "ঢাকার সব ডেমো এলাকা");
  let message;

  if (locationError) {
    message = t("Area matching is unavailable. No automatic location filter was applied.",
      "এলাকা মেলানো যাচ্ছে না। স্বয়ংক্রিয় ফিল্টার প্রয়োগ হয়নি।");
  } else if (match.status === "gps_candidate") {
    message = t("An exact area match was found. Confirm it to filter both directories; results are not distance-based.",
      "এলাকার সঠিক মিল পাওয়া গেছে। উভয় তালিকা ফিল্টার করতে নিশ্চিত করুন; ফলাফল দূরত্বভিত্তিক নয়।");
  } else if (match.status === "gps") {
    message = t("No exact supported GPS area match. Choose an area manually; results are not distance-based.",
      "জিপিএস থেকে পাওয়া এলাকার সঠিক মিল নেই। ম্যানুয়ালি সমর্থিত এলাকা বেছে নিন; ফলাফল দূরত্বভিত্তিক নয়।");
  } else if (selectedLocation.type === "map") {
    message = t("Area name unavailable for this pin. Choose a supported area to filter; results are not distance-based.", "পিনের এলাকার নাম পাওয়া যায়নি। ফিল্টারের জন্য সমর্থিত এলাকা বেছে নিন; ফলাফল দূরত্বভিত্তিক নয়।");
  } else if (match.status === "matched") {
    message = area === match.area
      ? t("Your confirmed area is applied to this demo directory. Results are area-based, not distance-based.", "আপনার নিশ্চিত করা এলাকা এই ডেমো তালিকায় প্রয়োগ হয়েছে। ফলাফল এলাকাভিত্তিক, দূরত্বভিত্তিক নয়।")
      : t("You changed this page's filter. Your homepage location is unchanged.", "এই পেজের ফিল্টার বদলেছে। হোমপেজের লোকেশন অপরিবর্তিত আছে।");
  } else {
    message = t("This exact area is not in the demo directory. Choose a supported area; no nearby-area match was assumed.",
      "এই নির্দিষ্ট এলাকা ডেমো তালিকায় নেই। সমর্থিত এলাকা বেছে নিন; কাছাকাছি এলাকা ধরে নেওয়া হয়নি।");
  }

  return (
    <aside className="directory-location-notice" aria-label={t("Location filter information", "লোকেশন ফিল্টারের তথ্য")}>
      <MapPin size={20} aria-hidden="true" />
      <div>
        <p><strong>{t("Selected location", "নির্বাচিত লোকেশন")}:</strong>{" "}{label || t("Unknown", "অজানা")}</p>
        <p>{message}</p>
        {selectedLocation.type === "map" && <p>{t("Map pin is kept only in memory; no verified address is attached.", "ম্যাপ পিন শুধু অস্থায়ী মেমরিতে রয়েছে; যাচাইকৃত ঠিকানা নেই।")}</p>}
        <p><strong>{t("Showing", "দেখানো হচ্ছে")}:</strong>{" "}{shownArea}</p>
        {match.status === "gps_candidate" && !locationError && (
          <button type="button" className="directory-confirm-area" onClick={onConfirmArea}>
            {t("Confirm area", "এলাকা নিশ্চিত করুন")}: {match.candidateArea}
          </button>
        )}
        <Link to="/">{t("Change or clear location on Home", "হোমপেজে লোকেশন পরিবর্তন বা সরান")}</Link>
      </div>
    </aside>
  );
}
