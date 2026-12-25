import { useRef, useState } from "react";
import "./Showcase.css";

// Nothing is sent automatically: the person chooses the app and the recipient.
export default function SosPanel({ isBangla }) {
  const [step, setStep] = useState("idle"); // idle | confirm | locating | ready
  const [point, setPoint] = useState(null);
  const [copied, setCopied] = useState(false);
  const request = useRef(0);
  const t = (en, bn) => (isBangla ? bn : en);

  const message = t("I need emergency help.", "আমার জরুরি সাহায্য দরকার।") + (point
    ? ` https://www.google.com/maps?q=${point.latitude},${point.longitude}`
    : ` ${t("(Location not available)", "(লোকেশন পাওয়া যায়নি)")}`);

  function cancel() {
    request.current += 1;
    setPoint(null);
    setCopied(false);
    setStep("idle");
  }

  function prepare() {
    const id = ++request.current;
    const finish = (coords) => {
      if (id !== request.current) return;
      setPoint(coords);
      setStep("ready");
    };
    setStep("locating");
    if (!navigator.geolocation) return finish(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => finish(coords),
      () => finish(null),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  async function share() {
    try {
      if (navigator.share) await navigator.share({ text: message });
      else {
        await navigator.clipboard.writeText(message);
        setCopied(true);
      }
    } catch {
      // Sharing was cancelled or blocked; the text stays visible.
    }
  }

  return (
    <section className="sos" aria-live="polite">
      {step === "idle" && (
        <button type="button" className="sos-button" onClick={() => setStep("confirm")}>SOS</button>
      )}
      {step === "confirm" && (
        <>
          <p>{t("Get your location and prepare a help message?", "আপনার লোকেশন নিয়ে সাহায্যের বার্তা তৈরি করবেন?")}</p>
          <button type="button" onClick={prepare}>{t("Yes, prepare", "হ্যাঁ, তৈরি করুন")}</button>
        </>
      )}
      {step === "locating" && <p>{t("Finding location…", "লোকেশন খোঁজা হচ্ছে…")}</p>}
      {step === "ready" && (
        <>
          <p className="sos-message">{message}</p>
          <button type="button" onClick={share}>{copied ? t("Copied", "কপি হয়েছে") : t("Share", "শেয়ার করুন")}</button>
          <a href={`sms:?body=${encodeURIComponent(message)}`}>SMS</a>
        </>
      )}
      {step !== "idle" && <button type="button" onClick={cancel}>{t("Cancel", "বাতিল")}</button>}
      <p>{t("In real danger, call 999 from your phone. This app does not call or send anything by itself.",
        "আসল বিপদে ফোন থেকে 999-এ কল করুন। এই অ্যাপ নিজে থেকে কল বা বার্তা পাঠায় না।")}</p>
    </section>
  );
}
