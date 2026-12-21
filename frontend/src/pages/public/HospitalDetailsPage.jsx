import { useEffect, useState } from "react";
import {
  Link,
  useParams,
  useOutletContext,
} from "react-router-dom";

import {
  Hospital,
  ArrowLeft,
  PhoneOff,
  Info,
} from "lucide-react";

import {
  getHospitalById,
} from "../../services/directoryService.js";

import RouteEstimate from "../../components/features/RouteEstimate.jsx";
import "./HospitalPage.css";

export default function HospitalDetailsPage() {
  const { id } = useParams();
  const { language, selectedLocation } = useOutletContext();

  const isBangla = language === "bn";

  const t = (en, bn) => (isBangla ? bn : en);

  const [result, setResult] = useState(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadDetails() {
      try {
        const response = await getHospitalById(id);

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

  const hospital =
    !loading && result.response.success
      ? result.response.data
      : null;

  const errorCode =
    !loading && !result.response.success
      ? result.response.error.code
      : null;

  const unknown = t("Unknown", "অজানা");

  function capability(value) {
    if (value === true) return t("Yes", "হ্যাঁ");
    if (value === false) return t("No", "না");

    return unknown;
  }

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

    return labels[status] || unknown;
  }

  const fields = hospital
    ? [
        [
          t("Address", "ঠিকানা"),
          hospital.address || unknown,
        ],
        [
          t("Area", "এলাকা"),
          hospital.area || unknown,
        ],
        [
          t("District", "জেলা"),
          hospital.district || unknown,
        ],
        [
          t("Hospital type", "হাসপাতালের ধরন"),
          hospital.hospital_type || unknown,
        ],
        [
          t("Emergency department", "জরুরি বিভাগ"),
          capability(hospital.emergency_department),
        ],
        [
          t("Ambulance service", "অ্যাম্বুলেন্স সেবা"),
          capability(hospital.ambulance_service),
        ],
        [
          t("Verification status", "যাচাইয়ের অবস্থা"),
          verificationLabel(hospital.verification_status),
        ],
        [
          t("Last verified", "সর্বশেষ যাচাই"),
          hospital.last_verified_at || t(
            "Not available",
            "তথ্য নেই"
          ),
        ],
        [
          t("Information source", "তথ্যের উৎস"),
          hospital.source_url || t(
            "Not available",
            "তথ্য নেই"
          ),
        ],
      ]
    : [];

  return (
    <section className="hospital-page">

      <Link to="/hospitals">
        <ArrowLeft size={16} />
        {" "}
        {t("Back to Hospitals", "হাসপাতালের তালিকায় ফিরুন")}
      </Link>

      {loading ? (
        <div className="hospital-state" role="status">
          {t("Loading hospital details...", "তথ্য লোড হচ্ছে...")}
        </div>
      ) : errorCode ? (
        <div className="hospital-state" role="alert">
          <h2>
            {errorCode === "NOT_FOUND"
              ? t("Hospital not found", "হাসপাতাল পাওয়া যায়নি")
              : errorCode === "INVALID_REQUEST"
              ? t("Invalid hospital ID", "হাসপাতালের আইডি সঠিক নয়")
              : t("Unable to load details", "তথ্য পাওয়া যায়নি")}
          </h2>

          {errorCode !== "NOT_FOUND" &&
            errorCode !== "INVALID_REQUEST" && (
              <button onClick={() => setRetry((n) => n + 1)}>
                {t("Try Again", "আবার চেষ্টা করুন")}
              </button>
            )}
        </div>
      ) : hospital && (
        <>
          <div className="hospital-heading">
            <Hospital size={36} />

            <div>
              <h1>
                {isBangla
                  ? hospital.name_bn || hospital.name_en
                  : hospital.name_en}
              </h1>

              <p>
                {hospital.area}, {hospital.district}
              </p>
            </div>
          </div>

          <div className="hospital-demo-notice">
            <Info size={20} aria-hidden="true" />

            {t(
              "Development mode — do not use for real emergencies.",
              "পরীক্ষামূলক সংস্করণ — বাস্তব জরুরি অবস্থায় ব্যবহার করবেন না।"
            )}
          </div>

          <article className="hospital-card">
            <div className="hospital-card-top">
              <h2>
                {t("Hospital Information", "হাসপাতালের তথ্য")}
              </h2>

              {hospital.is_demo && (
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
                "Verification does not confirm live availability or medical suitability.",
                "তথ্য যাচাই বর্তমান সেবা প্রাপ্যতা বা চিকিৎসার উপযুক্ততা নিশ্চিত করে না।"
              )}
            </p>

           <div className="hospital-card-actions">
  <button
    className="hospital-call-button"
    disabled
  >
    <PhoneOff size={17} />
    {isBangla ? "কল বন্ধ" : "Call disabled"}
  </button>

  <Link
    to={`/hospitals/${hospital.id}`}
    className="hospital-details-button"
  >
    {isBangla ? "বিস্তারিত দেখুন" : "View Details"}
  </Link>
</div>
          </article>

          <RouteEstimate
            location={selectedLocation}
            providerType="hospital"
            providerId={hospital.id}
            language={language}
          />
        </>
      )}
    </section>
  );
}