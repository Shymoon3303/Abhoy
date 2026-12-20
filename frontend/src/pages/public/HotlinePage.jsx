import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";

import {
  PhoneCall,
  PhoneOff,
  Info,
  ShieldCheck,
  House,
  RefreshCw,
} from "lucide-react";

import {
  getHotlines,
} from "../../services/directoryService.js";

import "./HospitalPage.css";
import "./HotlinePage.css";

export default function HotlinePage() {
  const { language } = useOutletContext();
  const isBangla = language === "bn";
  const t = (en, bn) => (isBangla ? bn : en);

  const [result, setResult] = useState(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadHotlines() {
      try {
        const response = await getHotlines();

        if (active) {
          setResult({ retry, response });
        }
      } catch {
        if (active) {
          setResult({
            retry,
            response: {
              success: false,
              error: {
                code: "SERVICE_UNAVAILABLE",
              },
            },
          });
        }
      }
    }

    loadHotlines();

    return () => {
      active = false;
    };
  }, [retry]);

  const loading = !result || result.retry !== retry;

  const error =
    !loading && !result.response.success;

  const hotlines =
    !loading && result.response.success
      ? result.response.data
      : [];

  function verificationLabel(status) {
    const labels = {
      VERIFIED: t("Verified", "যাচাইকৃত"),
      PENDING_VERIFICATION: t(
        "Pending verification",
        "যাচাইয়ের অপেক্ষায়"
      ),
      NEEDS_REVERIFICATION: t(
        "Needs reverification",
        "পুনরায় যাচাই প্রয়োজন"
      ),
    };

    return labels[status] || t("Unknown", "অজানা");
  }

  return (
    <section className="hospital-page hotline-page">

      {/* Page Heading */}

      <div className="hospital-heading">
        <PhoneCall size={36} aria-hidden="true" />

        <div>
          <h1>
            {t("Emergency Hotlines", "জরুরি হটলাইন")}
          </h1>

          <p>
            {t(
              "Essential emergency contacts in one place.",
              "প্রয়োজনীয় জরুরি যোগাযোগের তথ্য এক জায়গায়।"
            )}
          </p>
        </div>
      </div>

      {/* Development Notice */}

      <div className="hospital-demo-notice">
        <Info size={20} aria-hidden="true" />

        <span>
          {t(
            "Development mode — operational calling is disabled. Do not use this prototype for real emergencies.",
            "পরীক্ষামূলক সংস্করণ — কল করার সুবিধা বন্ধ রয়েছে। বাস্তব জরুরি অবস্থায় এই প্রোটোটাইপ ব্যবহার করবেন না।"
          )}
        </span>
      </div>

      {/* Directory States */}

      {loading ? (
        <div className="hospital-state" role="status">
          {t(
            "Loading emergency hotlines...",
            "জরুরি হটলাইনের তথ্য লোড হচ্ছে..."
          )}
        </div>

      ) : error ? (

        <div className="hospital-state" role="alert">

          <Info size={36} aria-hidden="true" />

          <h2>
            {t(
              "Unable to load hotlines",
              "হটলাইনের তথ্য পাওয়া যায়নি"
            )}
          </h2>

          <button
            type="button"
            onClick={() => setRetry((n) => n + 1)}
          >
            <RefreshCw size={16} aria-hidden="true" />

            {t("Try Again", "আবার চেষ্টা করুন")}
          </button>

        </div>

      ) : hotlines.length === 0 ? (

        <div className="hospital-state hotline-empty">

          <div className="hotline-empty-icon">
            <PhoneOff size={36} aria-hidden="true" />
          </div>

          <h2>
            {t(
              "No verified hotlines available",
              "যাচাইকৃত হটলাইনের তথ্য নেই"
            )}
          </h2>

          <p>
            {t(
              "Emergency contact information will appear here after verification and publication.",
              "যাচাই ও প্রকাশের পর জরুরি যোগাযোগের তথ্য এখানে দেখানো হবে।"
            )}
          </p>

          <Link
            to="/"
            className="hospital-details-button hotline-home-link"
          >
            <House size={18} aria-hidden="true" />

            {t("Back to Home", "হোমপেজে ফিরুন")}
          </Link>

        </div>

      ) : (

        <div className="hospital-grid">

          {hotlines.map((hotline) => (
            <article
              className="hospital-card"
              key={hotline.id}
            >
              <div className="hospital-card-top">

                <div className="hospital-card-icon">
                  <PhoneCall
                    size={26}
                    aria-hidden="true"
                  />
                </div>

                {hotline.is_demo && (
                  <span className="hospital-demo-label">
                    {t("Demo", "ডেমো")}
                  </span>
                )}

              </div>

              <h2>
                {isBangla
                  ? hotline.name_bn || hotline.name_en
                  : hotline.name_en}
              </h2>

              <p className="hospital-verification">
                {verificationLabel(
                  hotline.verification_status
                )}
              </p>

              <div className="hospital-capabilities">

                <p>
                  {t("Last verified", "সর্বশেষ যাচাই")}:{" "}
                  {hotline.last_verified_at ||
                    t("Not available", "তথ্য নেই")}
                </p>

                <p>
                  {t("Information source", "তথ্যের উৎস")}:{" "}
                  {hotline.source_url ||
                    t("Not available", "তথ্য নেই")}
                </p>

              </div>

              <p className="hotline-phone-notice">
                {t(
                  "Phone numbers are withheld during development.",
                  "পরীক্ষামূলক পর্যায়ে ফোন নম্বর প্রদর্শন করা হচ্ছে না।"
                )}
              </p>

              <button
                type="button"
                className="hospital-call-button"
                disabled
              >
                <PhoneOff size={17} aria-hidden="true" />

                {t("Calling disabled", "কল করা বন্ধ রয়েছে")}
              </button>

            </article>
          ))}

        </div>

      )}

      {/* Safety Information */}

      <aside className="hotline-safety">

        <ShieldCheck size={28} aria-hidden="true" />

        <div>
          <h3>
            {t(
              "Your safety comes first",
              "আপনার নিরাপত্তা সবার আগে"
            )}
          </h3>

          <p>
            {t(
              "Only verified and approved hotline information will be published. Verification does not guarantee immediate service availability.",
              "শুধু যাচাইকৃত ও অনুমোদিত হটলাইনের তথ্য প্রকাশ করা হবে। তথ্য যাচাই তাৎক্ষণিক সেবা প্রাপ্তির নিশ্চয়তা দেয় না।"
            )}
          </p>
        </div>

      </aside>

    </section>
  );
}