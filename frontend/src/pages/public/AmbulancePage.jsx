import { useEffect, useState } from "react";
import { Link,useOutletContext } from "react-router-dom";

import {
  Ambulance,
  Search,
  MapPin,
  Info,
  PhoneOff,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  getAmbulances,
} from "../../services/directoryService.js";

import { confirmDirectoryArea } from "../../utils/directoryLocation.js";
import useDirectoryArea from "../../hooks/useDirectoryArea.js";
import CallAmbulance from "../../components/features/CallAmbulance.jsx";
import RecommendedAmbulances from "../../components/features/RecommendedAmbulances.jsx";
import DirectoryLocationNotice from "../../components/features/DirectoryLocationNotice.jsx";
import "./HospitalPage.css";

const PAGE_SIZE = 6;

export default function AmbulancePage() {
  const { language, selectedLocation, setSelectedLocation } = useOutletContext();
  const isBangla = language === "bn";

  const t = (en, bn) => (isBangla ? bn : en);

  const [ambulances, setAmbulances] = useState([]);
  const { locations, locationsReady, locationError, area, setArea, match } =
    useDirectoryArea(selectedLocation);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("name_asc");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    total: 0,
    total_pages: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  // Load ambulance providers from the service layer.
  useEffect(() => {
    if (!locationsReady) return;
    let active = true;

    async function loadAmbulances() {
      setLoading(true);
      setError(false);

      const params = {
        district: "Dhaka",
        page,
        limit: PAGE_SIZE,
        sort,
      };

      if (search.trim()) {
        params.q = search.trim();
      }

      if (area) {
        params.area = area;
      }

      try {
        const response = await getAmbulances(params);

        if (!response.success) {
          throw new Error(response.error.code);
        }

        if (active) {
          setAmbulances(response.data);
          setPagination(response.meta.pagination);
        }
      } catch {
        if (active) {
          setAmbulances([]);
          setError(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAmbulances();

    return () => {
      active = false;
    };
  }, [search, area, sort, page, retry, locationsReady]);

  function resetFilters() {
    setSearch("");
    setArea("");
    setSort("name_asc");
    setPage(1);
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

    return labels[status] || t("Unknown", "অজানা");
  }

  return (
    <section className="hospital-page">

      <div className="hospital-heading">
        <Ambulance size={36} aria-hidden="true" />

        <div>
          <h1>
            {t("Find Ambulances", "অ্যাম্বুলেন্স খুঁজুন")}
          </h1>

          <p>
            {t(
              "Explore ambulance service providers in your area.",
              "আপনার এলাকার অ্যাম্বুলেন্স সেবাদানকারী প্রতিষ্ঠান খুঁজুন।"
            )}
          </p>
        </div>
      </div>

      <CallAmbulance area={area} isBangla={isBangla} />

      <div className="hospital-demo-notice">
        <Info size={20} aria-hidden="true" />

        <span>
          {t(
            "The providers below marked “Demo” are synthetic and cannot be called.",
            "নিচের “ডেমো” চিহ্নিত সেবাগুলো কৃত্রিম, এগুলোতে কল করা যায় না।"
          )}
        </span>
      </div>

      <DirectoryLocationNotice
        language={language}
        selectedLocation={selectedLocation}
        match={match}
        area={area}
        locationsReady={locationsReady}
        locationError={locationError}
        onConfirmArea={() => {
          setSelectedLocation(confirmDirectoryArea(selectedLocation, locations));
          setArea(null);
          setPage(1);
        }}
      />

      <RecommendedAmbulances area={area} isBangla={isBangla} />

      <div className="hospital-filters">

        <div className="hospital-search">
          <Search size={20} aria-hidden="true" />

          <input
            type="search"
            aria-label={t(
              "Search ambulance provider",
              "অ্যাম্বুলেন্সের নাম"
            )}
            placeholder={t(
              "Search ambulance provider...",
              "অ্যাম্বুলেন্সের নাম লিখুন..."
            )}
            value={search}
            maxLength={100}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        </div>

        <select
          aria-label={t("Area", "এলাকা")}
          value={area}
          disabled={!locationsReady || locationError}
          onChange={(event) => {
            setArea(event.target.value);
            setPage(1);
          }}
        >
          <option value="">
            {t("All Areas", "সব এলাকা")}
          </option>

          {locations.map((location) => (
            <option
              key={`${location.district}-${location.area}`}
              value={location.area}
            >
              {location.area}
            </option>
          ))}
        </select>

        <select
          aria-label={t("Sort", "সাজানোর ক্রম")}
          value={sort}
          onChange={(event) => {
            setSort(event.target.value);
            setPage(1);
          }}
        >
          <option value="name_asc">
            {t("Name: A–Z", "ইংরেজি নাম: A–Z")}
          </option>

          <option value="name_desc">
            {t("Name: Z–A", "ইংরেজি নাম: Z–A")}
          </option>
        </select>

      </div>

      {locationError && (
        <p role="status">
          {t(
            "Area filters are temporarily unavailable.",
            "এলাকার তালিকা পাওয়া যায়নি।"
          )}
        </p>
      )}

      {loading ? (
        <div className="hospital-state" role="status">
          {t(
            "Loading ambulance providers...",
            "অ্যাম্বুলেন্সের তথ্য লোড হচ্ছে..."
          )}
        </div>
      ) : error ? (
        <div className="hospital-state" role="alert">
          <h3>
            {t(
              "Unable to load ambulance providers",
              "অ্যাম্বুলেন্সের তথ্য পাওয়া যায়নি"
            )}
          </h3>

          <button onClick={() => setRetry((n) => n + 1)}>
            {t("Try Again", "আবার চেষ্টা করুন")}
          </button>
        </div>
      ) : (
        <>
          <p className="hospital-result-count" role="status">
            {pagination.total}{" "}
            {t(
              "ambulance providers found",
              "টি অ্যাম্বুলেন্স প্রতিষ্ঠান পাওয়া গেছে"
            )}
          </p>

          {ambulances.length === 0 ? (
            <div className="hospital-state">
              <Search size={36} aria-hidden="true" />

              <h3>
                {t(
                  "No ambulance providers found",
                  "কোনো অ্যাম্বুলেন্স পাওয়া যায়নি"
                )}
              </h3>

              <button onClick={resetFilters}>
                {t("Clear Filters", "ফিল্টার মুছুন")}
              </button>
            </div>
          ) : (
            <div className="hospital-grid">

              {ambulances.map((ambulance) => (
                <article
                  className="hospital-card"
                  key={ambulance.id}
                >
                  <div className="hospital-card-top">

                    <div className="hospital-card-icon">
                      <Ambulance
                        size={26}
                        aria-hidden="true"
                      />
                    </div>

                    {ambulance.is_demo && (
                      <span className="hospital-demo-label">
                        {t("Demo", "ডেমো")}
                      </span>
                    )}
                  </div>

                  <h2>
                    {isBangla
                      ? ambulance.name_bn || ambulance.name_en
                      : ambulance.name_en}
                  </h2>

                  <div className="hospital-card-location">
                    <MapPin size={16} aria-hidden="true" />

                    <span>
                      {ambulance.area}, {ambulance.district}
                    </span>
                  </div>

                  <div className="hospital-capabilities">
                    <p>
                      {t("Service area", "সেবা এলাকা")}:{" "}
                      <strong>
                        {ambulance.service_area ||
                          t("Unknown", "অজানা")}
                      </strong>
                    </p>

                    <p>
                      {t(
                        "Service capabilities",
                        "সেবার সুবিধাসমূহ"
                      )}:{" "}
                      <strong>
                        {ambulance.service_capabilities ||
                          t("Unknown", "অজানা")}
                      </strong>
                    </p>
                  </div>

                  <p className="hospital-verification">
                    {verificationLabel(
                      ambulance.verification_status
                    )}
                  </p>

                 <div className="hospital-card-actions">
  <button
    className="hospital-call-button"
    disabled
  >
    <PhoneOff size={17} aria-hidden="true" />

    {t("Call disabled", "কল বন্ধ")}
  </button>

  <Link
    to={`/ambulances/${ambulance.id}`}
    className="hospital-details-button"
  >
    {t("View Details", "বিস্তারিত দেখুন")}
  </Link>
</div>

                </article>
              ))}
            </div>
          )}

          {pagination.total_pages > 1 && (
            <nav
              className="hospital-pagination"
              aria-label={t("Pagination", "পৃষ্ঠা")}
            >
              <button
                aria-label={t("Previous page", "আগের পৃষ্ঠা")}
                disabled={page === 1}
                onClick={() => setPage((n) => n - 1)}
              >
                <ChevronLeft size={20} />
              </button>

              <span>
                {page} / {pagination.total_pages}
              </span>

              <button
                aria-label={t("Next page", "পরবর্তী পৃষ্ঠা")}
                disabled={page >= pagination.total_pages}
                onClick={() => setPage((n) => n + 1)}
              >
                <ChevronRight size={20} />
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
