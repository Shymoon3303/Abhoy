import { Phone, ShieldAlert } from "lucide-react";
import "./EmergencyBanner.css";

export default function EmergencyBanner({ language = "en" }) {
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
            {isBangla
              ? "চাপলে ফোনে 999 উঠে আসবে। আসল নম্বর, পরীক্ষা করতে কল করবেন না।"
              : "Opens your phone with 999. Real number, do not call to test."}
          </p>
        </div>
      </div>

      <a
        className="btn btn--emergency"
        href="tel:999"
        aria-label={
          isBangla
            ? "জাতীয় জরুরি সেবা ৯৯৯ নম্বরে কল করুন"
            : "Call National Emergency Service 999"
        }
      >
        <Phone size={20} aria-hidden="true" />
        {isBangla ? "৯৯৯" : "999"}
      </a>
    </section>
  );
}
