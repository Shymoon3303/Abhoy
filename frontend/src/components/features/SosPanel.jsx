import { useRef, useState } from "react";
import { Siren } from "lucide-react";
import Button from "../ui/Button";
import "./Showcase.css";
import "./Motion.css";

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
    <section className="sos" aria-labelledby="sos-title">
      <span className="sos-art" aria-hidden="true"><Siren size={28} /></span>
      <div className="sos-info">
        <h2 id="sos-title">{t("Need help now?", "এখনই সাহায্য দরকার?")}</h2>
        <p aria-live="polite">
          {step === "idle" && t("Prepare a help message with your location.", "আপনার লোকেশনসহ সাহায্যের বার্তা তৈরি করুন।")}
          {step === "confirm" && t("Use your location in the message?", "বার্তায় আপনার লোকেশন ব্যবহার করবেন?")}
          {step === "locating" && t("Finding location…", "লোকেশন খোঁজা হচ্ছে…")}
          {step === "ready" && <span className="sos-message">{message}</span>}
        </p>
        <small>{t("In real danger, call 999 from your phone. Nothing is called or sent automatically.",
          "আসল বিপদে ফোন থেকে 999-এ কল করুন। নিজে থেকে কোনো কল বা বার্তা যায় না।")}</small>
      </div>
      <div className="sos-acts">
        {step === "idle" && (
          <Button variant="emergency" icon={Siren} onClick={() => setStep("confirm")}>SOS</Button>
        )}
        {step === "confirm" && (
          <button type="button" className="sos-primary" onClick={prepare}>{t("Yes, prepare", "হ্যাঁ, তৈরি করুন")}</button>
        )}
        {step === "ready" && (
          <>
            <button type="button" className="sos-primary" onClick={share}>{copied ? t("Copied", "কপি হয়েছে") : t("Share", "শেয়ার করুন")}</button>
            <a href={`sms:?body=${encodeURIComponent(message)}`}>SMS</a>
          </>
        )}
        {step !== "idle" && <button type="button" onClick={cancel}>{t("Cancel", "বাতিল")}</button>}
      </div>
    </section>
  );
}
