import { Phone, ShieldAlert } from "lucide-react";
import Button from "../ui/button";
import "./EmergencyBanner.css";

export default function EmergencyBanner({
  language = "en",
  demoMode = true,
}) {
  const isBangla = language === "bn";

  return (
    <section
      className="emergency-banner"
      aria-label={
        isBangla ? "জরুরি সেবা" : "Emergency service"
      }
    >
      <div className="emergency-banner__info">
        <ShieldAlert size={28} aria-hidden="true" />

        <div>
          <h2>
            {isBangla
              ? "জাতীয় জরুরি সেবা"
              : "National Emergency Service"}
          </h2>

          <p>
            {demoMode
              ? isBangla
                ? "ডেমো সংস্করণ — কল করা যাবে না"
                : "Demo mode — real calling disabled"
              : isBangla
                ? "জরুরি সহায়তার জন্য যোগাযোগ করুন"
                : "Contact for emergency assistance"}
          </p>
        </div>
      </div>

      <Button
        variant="emergency"
        icon={Phone}
        disabled
        aria-label={
          isBangla
            ? "৯৯৯ — কল নিষ্ক্রিয়"
            : "999 — calling disabled"
        }
      >
        {isBangla ? "৯৯৯" : "999"}
      </Button>
    </section>
  );
}