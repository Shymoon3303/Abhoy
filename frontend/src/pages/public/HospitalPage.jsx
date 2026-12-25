import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  Hospital,
  Search,
  MapPin,
  Info,
  PhoneOff,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  getHospitals,
} from "../../services/directoryService.js";

import { confirmDirectoryArea } from "../../utils/directoryLocation.js";
import useDirectoryArea from "../../hooks/useDirectoryArea.js";
import DirectoryLocationNotice from "../../components/features/DirectoryLocationNotice.jsx";
import RealHospitalCard, { matchRealHospitals } from "../../components/features/RealHospitalCard.jsx";
import RecommendedHospitals from "../../components/features/RecommendedHospitals.jsx";
import "./HospitalPage.css";

const PAGE_SIZE = 6;

export default function HospitalPage() {
  const { language, selectedLocation, setSelectedLocation } = useOutletContext();
  const isBangla = language === "bn";

  const [hospitals, setHospitals] = useState([]);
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

  // Load hospitals through the common service layer.
  useEffect(() => {
    if (!locationsReady) return;
    let active = true;

    async function loadHospitals() {
      setLoading(true);
      setError(false);

      const params = {
        page,
        limit: PAGE_SIZE,
        sort,
        district: "Dhaka",
      };

      if (search.trim()) {
        params.q = search.trim();
      }

      if (area) {
        params.area = area;
      }

      try {
        const response = await getHospitals(params);

        if (!response.success) {
          throw new Error(response.error.code);
        }

        if (active) {
          setHospitals(response.data);
          setPagination(response.meta.pagination);
        }
      } catch {
        if (active) {
          setHospitals([]);
          setError(true);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadHospitals();

    return () => {
      active = false;
    };
  }, [search, area, sort, page, retry, locationsReady]);

  function capabilityLabel(value) {
    if (value === true) {
      return isBangla ? "হ্যাঁ" : "Yes";
    }

    if (value === false) {
      return isBangla ? "না" : "No";
    }

    return isBangla ? "অজানা" : "Unknown";
  }

  function resetFilters() {
    setSearch("");
    setArea("");
    setSort("name_asc");
    setPage(1);
  }

  return (
    <section className="hospital-page">

      <div className="hospital-heading">
        <Hospital size={36} />

        <div>
          <h1>
            {isBangla
              ? "হাসপাতাল খুঁজুন"
              : "Find Hospitals"}
          </h1>

          <p>
            {isBangla
              ? "আপনার এলাকার হাসপাতালের তথ্য খুঁজুন।"
              : "Discover hospital information in your area."}
          </p>
        </div>
      </div>

      <div className="hospital-demo-notice">
        <Info size={20} aria-hidden="true" />

        <span>
          {isBangla
            ? "“ডেমো” চিহ্নিত তথ্য কৃত্রিম। বিপদে 999-এ কল করুন।"
            : "Cards marked “Demo” are synthetic. In a real emergency, call 999."}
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

      <RecommendedHospitals area={area} isBangla={isBangla} />

      <div className="hospital-filters">

        <div className="hospital-search">
          <Search size={20} aria-hidden="true" />

          <input
            type="search"
            aria-label={
              isBangla
                ? "হাসপাতালের নাম"
                : "Search hospital name"
            }
            placeholder={
              isBangla
                ? "হাসপাতালের নাম লিখুন..."
                : "Search hospital name..."
            }
            value={search}
            maxLength={100}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        </div>

        <select
          aria-label={isBangla ? "এলাকা" : "Area"}
          value={area}
          disabled={!locationsReady || locationError}
          onChange={(event) => {
            setArea(event.target.value);
            setPage(1);
          }}
        >
          <option value="">
            {isBangla ? "সব এলাকা" : "All Areas"}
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
          aria-label={isBangla ? "সাজানোর ক্রম" : "Sort"}
          value={sort}
          onChange={(event) => {
            setSort(event.target.value);
            setPage(1);
          }}
        >
          <option value="name_asc">Name: A–Z</option>
          <option value="name_desc">Name: Z–A</option>
        </select>

      </div>

      {locationError && (
        <p role="status">
          {isBangla
            ? "এলাকার তালিকা পাওয়া যায়নি।"
            : "Area filters are temporarily unavailable."}
        </p>
      )}

      {loading ? (
        <div className="hospital-state" role="status">
          {isBangla
            ? "হাসপাতালের তথ্য লোড হচ্ছে..."
            : "Loading hospitals..."}
        </div>
      ) : error ? (
        <div className="hospital-state" role="alert">
          <h3>
            {isBangla
              ? "তথ্য পাওয়া যায়নি"
              : "Unable to load hospitals"}
          </h3>

          <button onClick={() => setRetry(retry + 1)}>
            {isBangla ? "আবার চেষ্টা করুন" : "Try Again"}
          </button>
        </div>
      ) : (
        <>
          <p className="hospital-result-count" role="status">
            {pagination.total + matchRealHospitals(search, area, 1).length}{" "}
            {isBangla
              ? "টি হাসপাতাল পাওয়া গেছে"
              : "hospitals found"}
          </p>

          {hospitals.length === 0 && matchRealHospitals(search, area, page).length === 0 ? (
            <div className="hospital-state">
              <Search size={36} />

              <h3>
                {isBangla
                  ? "কোনো হাসপাতাল পাওয়া যায়নি"
                  : "No hospitals found"}
              </h3>

              <button onClick={resetFilters}>
                {isBangla
                  ? "ফিল্টার মুছুন"
                  : "Clear Filters"}
              </button>
            </div>
          ) : (
            <div className="hospital-grid">
              {matchRealHospitals(search, area, page).map((h) => (
                <RealHospitalCard key={h.name} hospital={h} isBangla={isBangla} />
              ))}
              {hospitals.map((hospital) => (
                <article
                  className="hospital-card"
                  key={hospital.id}
                >
                  <div className="hospital-card-top">
                    <div className="hospital-card-icon">
                      <Hospital size={26} />
                    </div>

                    {hospital.is_demo && (
                      <span className="hospital-demo-label">
                        {isBangla ? "ডেমো" : "Demo"}
                      </span>
                    )}
                  </div>

                  <h2>
                    {isBangla
                      ? hospital.name_bn || hospital.name_en
                      : hospital.name_en}
                  </h2>

                  <div className="hospital-card-location">
                    <MapPin size={16} />

                    <span>
                      {hospital.area}, {hospital.district}
                    </span>
                  </div>

                  <div className="hospital-capabilities">
                    <p>
                      {isBangla
                        ? "জরুরি বিভাগ"
                        : "Emergency department"}
                      :{" "}
                      <strong>
                        {capabilityLabel(
                          hospital.emergency_department
                        )}
                      </strong>
                    </p>

                    <p>
                      {isBangla
                        ? "অ্যাম্বুলেন্স সেবা"
                        : "Ambulance service"}
                      :{" "}
                      <strong>
                        {capabilityLabel(
                          hospital.ambulance_service
                        )}
                      </strong>
                    </p>
                  </div>

                  <p className="hospital-verification">
                    {isBangla
                      ? "তথ্য যাচাই করা হয়নি"
                      : "Pending verification"}
                  </p>

                  <div className="hospital-card-actions">
                    <button
                      className="hospital-call-button"
                      disabled
                    >
                      <PhoneOff size={17} aria-hidden="true" />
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
              ))}
            </div>
          )}

          {pagination.total_pages > 1 && (
            <nav
              className="hospital-pagination"
              aria-label={isBangla ? "পৃষ্ঠা" : "Pagination"}
            >
              <button
                aria-label="Previous page"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                <ChevronLeft size={20} />
              </button>

              <span>
                {page} / {pagination.total_pages}
              </span>

              <button
                aria-label="Next page"
                disabled={page >= pagination.total_pages}
                onClick={() => setPage(page + 1)}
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
