import { useEffect, useState } from "react";

import {
  Link,
  useParams,
  useOutletContext,
} from "react-router-dom";

import {
  Ambulance,
  ArrowLeft,
  PhoneOff,
  Info,
} from "lucide-react";

import {
  getAmbulanceById,
} from "../../services/directoryService.js";

import RouteEstimate from "../../components/features/RouteEstimate.jsx";
import "./HospitalPage.css";

export default function AmbulanceDetailsPage() {
  const { id } = useParams();
  const { language, selectedLocation } = useOutletContext();

  const isBangla = language === "bn";
  const t = (en, bn) => (isBangla ? bn : en);

  const [result, setResult] = useState(null);
  const [retry, setRetry] = useState(0);

  // Load ambulance details through the service layer.

  useEffect(() => {
    let active = true;

    async function loadDetails() {
      try {
        const response = await getAmbulanceById(id);

        if (active) {
          setResult({ id, retry, response });
        }
      } catch {
        if (active) {
          setResult({
            id,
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

    loadDetails();

    return () => {
      active = false;
    };
  }, [id, retry]);

  const loading =
    !result ||
    result.id !== id ||
    result.retry !== retry;

  const ambulance =
    !loading && result.response.success
      ? result.response.data
      : null;

  const errorCode =
    !loading && !result.response.success
      ? result.response.error.code
      : null;

  const unknown = t("Unknown", "অজানা");

  const unavailable = t(
    "Not available",
    "তথ্য নেই"
  );

  function verificationLabel(status) {
    const labels = {
      VERIFIED: t(
        "Verified",
        "যাচাইকৃত"
      ),

      PENDING_VERIFICATION: t(
        "Pending verification",
        "যাচাইয়ের অপেক্ষায়"
      ),

      NEEDS_REVERIFICATION: t(
        "Needs reverification",
        "পুনরায় যাচাই প্রয়োজন"
      ),
    };

    return labels[status] || unknown;
  }

  const fields = ambulance
    ? [
        [
          t("Address", "ঠিকানা"),
          ambulance.address || unknown,
        ],
        [
          t("Area", "এলাকা"),
          ambulance.area || unknown,
        ],
        [
          t("District", "জেলা"),
          ambulance.district || unknown,
        ],
        [
          t("Service area", "সেবা এলাকা"),
          ambulance.service_area || unknown,
        ],
        [
          t(
            "Service capabilities",
            "সেবার সুবিধাসমূহ"
          ),
          ambulance.service_capabilities || unknown,
        ],
        [
          t(
            "Verification status",
            "যাচাইয়ের অবস্থা"
          ),
          verificationLabel(
            ambulance.verification_status
          ),
        ],
        [
          t("Last verified", "সর্বশেষ যাচাই"),
          ambulance.last_verified_at || unavailable,
        ],
        [
          t("Information source", "তথ্যের উৎস"),
          ambulance.source_url || unavailable,
        ],
      ]
    : [];

  return (
    <section className="hospital-page">

      <Link to="/ambulances">
        <ArrowLeft
          size={16}
          aria-hidden="true"
        />

        {t(
          "Back to Ambulances",
          "অ্যাম্বুলেন্সের তালিকায় ফিরুন"
        )}
      </Link>

      {loading ? (
        <div
          className="hospital-state"
          role="status"
        >
          {t(
            "Loading ambulance details...",
            "অ্যাম্বুলেন্সের তথ্য লোড হচ্ছে..."
          )}
        </div>

      ) : errorCode ? (

        <div
          className="hospital-state"
          role="alert"
        >
          <h2>
            {errorCode === "NOT_FOUND"
              ? t(
                  "Ambulance provider not found",
                  "অ্যাম্বুলেন্স পাওয়া যায়নি"
                )
              : errorCode === "INVALID_REQUEST"
              ? t(
                  "Invalid ambulance ID",
                  "অ্যাম্বুলেন্সের আইডি সঠিক নয়"
                )
              : t(
                  "Unable to load details",
                  "তথ্য পাওয়া যায়নি"
                )}
          </h2>

          {errorCode !== "NOT_FOUND" &&
            errorCode !== "INVALID_REQUEST" && (
              <button
                onClick={() => setRetry((n) => n + 1)}
              >
                {t("Try Again", "আবার চেষ্টা করুন")}
              </button>
            )}
        </div>

      ) : ambulance && (
        <>
          <div className="hospital-heading">

            <Ambulance
              size={36}
              aria-hidden="true"
            />

            <div>
              <h1>
                {isBangla
                  ? ambulance.name_bn ||
                    ambulance.name_en
                  : ambulance.name_en}
              </h1>

              <p>
                {ambulance.area}, {ambulance.district}
              </p>
            </div>
          </div>

          <div className="hospital-demo-notice">
            <Info
              size={20}
              aria-hidden="true"
            />

            <span>
              {t(
                "Development mode — do not use for real emergencies.",
                "পরীক্ষামূলক সংস্করণ — বাস্তব জরুরি অবস্থায় ব্যবহার করবেন না।"
              )}
            </span>
          </div>

          <article className="hospital-card">

            <div className="hospital-card-top">

              <h2>
                {t(
                  "Ambulance Information",
                  "অ্যাম্বুলেন্সের তথ্য"
                )}
              </h2>

              {ambulance.is_demo && (
                <span className="hospital-demo-label">
                  {t("Demo", "ডেমো")}
                </span>
              )}

            </div>

            <dl className="hospital-capabilities">

              {fields.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}

            </dl>

            <p className="hospital-verification">
              {t(
                "Verification does not confirm live availability, medical suitability or emergency response time.",
                "তথ্য যাচাই বর্তমান সেবা প্রাপ্যতা, চিকিৎসার উপযুক্ততা বা জরুরি সেবার সাড়া দেওয়ার সময় নিশ্চিত করে না।"
              )}
            </p>

            <button
              className="hospital-call-button"
              disabled
            >
              <PhoneOff
                size={17}
                aria-hidden="true"
              />

              {t(
                "Calling disabled",
                "কল করা বন্ধ রয়েছে"
              )}
            </button>

          </article>

          <RouteEstimate
            location={selectedLocation}
            providerType="ambulance"
            providerId={ambulance.id}
            language={language}
          />
        </>
      )}
    </section>
  );
}