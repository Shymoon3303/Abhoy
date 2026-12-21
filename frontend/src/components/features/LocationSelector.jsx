import { useState, useRef, useEffect } from "react";
import {
  MapPin,
  LocateFixed,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import Button from "../ui/Button";
import useDirectoryArea from "../../hooks/useDirectoryArea.js";
import { confirmDirectoryArea, dismissGpsArea } from "../../utils/directoryLocation.js";
import "./LocationSelector.css";

// Development dataset; verify coverage and IDs before production.
export const dhakaAreas = [

  // Mirpur Zone
  { en: "Mirpur", bn: "মিরপুর" },
  { en: "Mirpur 1", bn: "মিরপুর ১" },
  { en: "Mirpur 2", bn: "মিরপুর ২" },
  { en: "Mirpur 6", bn: "মিরপুর ৬" },
  { en: "Mirpur 7", bn: "মিরপুর ৭" },
  { en: "Mirpur 10", bn: "মিরপুর ১০" },
  { en: "Mirpur 11", bn: "মিরপুর ১১" },
  { en: "Mirpur 12", bn: "মিরপুর ১২" },
  { en: "Mirpur 13", bn: "মিরপুর ১৩" },
  { en: "Mirpur 14", bn: "মিরপুর ১৪" },
  { en: "Pallabi", bn: "পল্লবী" },
  { en: "Kazipara", bn: "কাজীপাড়া" },
  { en: "Shewrapara", bn: "শেওড়াপাড়া" },
  { en: "Rupnagar", bn: "রূপনগর" },
  { en: "Kafrul", bn: "কাফরুল" },
  { en: "Darussalam", bn: "দারুস সালাম" },
  { en: "Bhashantek", bn: "ভাষানটেক" },
  { en: "Gabtoli", bn: "গাবতলী" },
  { en: "Technical", bn: "টেকনিক্যাল" },

  // Uttara Zone
  { en: "Uttara", bn: "উত্তরা" },
  { en: "Uttara Sector 1", bn: "উত্তরা সেক্টর ১" },
  { en: "Uttara Sector 2", bn: "উত্তরা সেক্টর ২" },
  { en: "Uttara Sector 3", bn: "উত্তরা সেক্টর ৩" },
  { en: "Uttara Sector 4", bn: "উত্তরা সেক্টর ৪" },
  { en: "Uttara Sector 5", bn: "উত্তরা সেক্টর ৫" },
  { en: "Uttara Sector 6", bn: "উত্তরা সেক্টর ৬" },
  { en: "Uttara Sector 7", bn: "উত্তরা সেক্টর ৭" },
  { en: "Uttara Sector 8", bn: "উত্তরা সেক্টর ৮" },
  { en: "Uttara Sector 9", bn: "উত্তরা সেক্টর ৯" },
  { en: "Uttara Sector 10", bn: "উত্তরা সেক্টর ১০" },
  { en: "Uttara Sector 11", bn: "উত্তরা সেক্টর ১১" },
  { en: "Uttara Sector 12", bn: "উত্তরা সেক্টর ১২" },
  { en: "Uttara Sector 13", bn: "উত্তরা সেক্টর ১৩" },
  { en: "Uttara Sector 14", bn: "উত্তরা সেক্টর ১৪" },
  { en: "Uttara Sector 15", bn: "উত্তরা সেক্টর ১৫" },
  { en: "Uttara Sector 16", bn: "উত্তরা সেক্টর ১৬" },
  { en: "Uttara Sector 17", bn: "উত্তরা সেক্টর ১৭" },
  { en: "Diabari", bn: "দিয়াবাড়ি" },
  { en: "Azampur", bn: "আজমপুর" },
  { en: "Abdullahpur", bn: "আব্দুল্লাহপুর" },
  { en: "Dakshinkhan", bn: "দক্ষিণখান" },
  { en: "Uttarkhan", bn: "উত্তরখান" },
  { en: "Turag", bn: "তুরাগ" },
  { en: "Airport", bn: "বিমানবন্দর" },

  // Gulshan and Banani Zone
  { en: "Gulshan", bn: "গুলশান" },
  { en: "Gulshan 1", bn: "গুলশান ১" },
  { en: "Gulshan 2", bn: "গুলশান ২" },
  { en: "Banani", bn: "বনানী" },
  { en: "Baridhara", bn: "বারিধারা" },
  { en: "Mohakhali", bn: "মহাখালী" },
  { en: "Mohakhali DOHS", bn: "মহাখালী ডিওএইচএস" },
  { en: "Banani DOHS", bn: "বনানী ডিওএইচএস" },
  { en: "Niketan", bn: "নিকেতন" },
  { en: "Cantonment", bn: "ক্যান্টনমেন্ট" },
  { en: "Kakoli", bn: "কাকলী" },

  // Badda and Bashundhara Zone
  { en: "Badda", bn: "বাড্ডা" },
  { en: "Shahjadpur", bn: "শাহজাদপুর" },
  { en: "North Badda", bn: "উত্তর বাড্ডা" },
  { en: "Middle Badda", bn: "মধ্য বাড্ডা" },
  { en: "South Badda", bn: "দক্ষিণ বাড্ডা" },
  { en: "Merul Badda", bn: "মেরুল বাড্ডা" },
  { en: "Bashundhara R/A", bn: "বসুন্ধরা আবাসিক এলাকা" },
  { en: "Vatara", bn: "ভাটারা" },
  { en: "Notun Bazar", bn: "নতুন বাজার" },
  { en: "Kuril", bn: "কুড়িল" },
  { en: "Khilkhet", bn: "খিলক্ষেত" },
  { en: "Nikunja 1", bn: "নিকুঞ্জ ১" },
  { en: "Nikunja 2", bn: "নিকুঞ্জ ২" },
  { en: "Aftabnagar", bn: "আফতাবনগর" },
  { en: "Satarkul", bn: "সাতারকুল" },

  // Dhanmondi Zone
  { en: "Dhanmondi", bn: "ধানমন্ডি" },
  { en: "Dhanmondi 27", bn: "ধানমন্ডি ২৭" },
  { en: "Dhanmondi 32", bn: "ধানমন্ডি ৩২" },
  { en: "Kalabagan", bn: "কলাবাগান" },
  { en: "Labaid Area", bn: "ল্যাবএইড এলাকা" },
  { en: "Jigatola", bn: "জিগাতলা" },
  { en: "Science Lab", bn: "সায়েন্স ল্যাব" },
  { en: "New Market", bn: "নিউ মার্কেট" },
  { en: "Nilkhet", bn: "নীলক্ষেত" },
  { en: "Green Road", bn: "গ্রিন রোড" },
  { en: "Kathalbagan", bn: "কাঁঠালবাগান" },
  { en: "Elephant Road", bn: "এলিফ্যান্ট রোড" },
  { en: "Hazaribagh", bn: "হাজারীবাগ" },

  // Mohammadpur Zone
  { en: "Mohammadpur", bn: "মোহাম্মদপুর" },
  { en: "Asad Gate", bn: "আসাদ গেট" },
  { en: "Town Hall", bn: "টাউন হল" },
  { en: "Lalmatia", bn: "লালমাটিয়া" },
  { en: "Shyamoli", bn: "শ্যামলী" },
  { en: "Adabor", bn: "আদাবর" },
  { en: "Shekhertek", bn: "শেখেরটেক" },
  { en: "Bosila", bn: "বসিলা" },
  { en: "Chandrima Model Town", bn: "চন্দ্রিমা মডেল টাউন" },
  { en: "Dhaka Uddan", bn: "ঢাকা উদ্যান" },

  // Central Dhaka
  { en: "Farmgate", bn: "ফার্মগেট" },
  { en: "Tejgaon", bn: "তেজগাঁও" },
  { en: "Tejkunipara", bn: "তেজকুনিপাড়া" },
  { en: "Karwan Bazar", bn: "কারওয়ান বাজার" },
  { en: "Panthapath", bn: "পান্থপথ" },
  { en: "Indira Road", bn: "ইন্দিরা রোড" },
  { en: "Agargaon", bn: "আগারগাঁও" },
  { en: "Sher-e-Bangla Nagar", bn: "শেরেবাংলা নগর" },
  { en: "Bijoy Sarani", bn: "বিজয় সরণি" },
  { en: "Shahbag", bn: "শাহবাগ" },
  { en: "Ramna", bn: "রমনা" },
  { en: "Kakrail", bn: "কাকরাইল" },
  { en: "Banglamotor", bn: "বাংলামোটর" },
  { en: "Eskaton", bn: "ইস্কাটন" },
  { en: "Maghbazar", bn: "মগবাজার" },
  { en: "Malibagh", bn: "মালিবাগ" },
  { en: "Siddheswari", bn: "সিদ্ধেশ্বরী" },
  { en: "Shantinagar", bn: "শান্তিনগর" },

  // Rampura and Khilgaon Zone
  { en: "Rampura", bn: "রামপুরা" },
  { en: "Banasree", bn: "বনশ্রী" },
  { en: "South Banasree", bn: "দক্ষিণ বনশ্রী" },
  { en: "Khilgaon", bn: "খিলগাঁও" },
  { en: "Taltola", bn: "তালতলা" },
  { en: "Goran", bn: "গোড়ান" },
  { en: "Basabo", bn: "বাসাবো" },
  { en: "Sabujbagh", bn: "সবুজবাগ" },
  { en: "Mugda", bn: "মুগদা" },
  { en: "Madartek", bn: "মাদারটেক" },
  { en: "Maniknagar", bn: "মানিকনগর" },

  // Motijheel Zone
  { en: "Motijheel", bn: "মতিঝিল" },
  { en: "Paltan", bn: "পল্টন" },
  { en: "Purana Paltan", bn: "পুরানা পল্টন" },
  { en: "Gulistan", bn: "গুলিস্তান" },
  { en: "Fakirapool", bn: "ফকিরাপুল" },
  { en: "Arambagh", bn: "আরামবাগ" },
  { en: "Kamalapur", bn: "কমলাপুর" },
  { en: "Shahjahanpur", bn: "শাহজাহানপুর" },
  { en: "Segunbagicha", bn: "সেগুনবাগিচা" },

  // Old Dhaka
  { en: "Lalbagh", bn: "লালবাগ" },
  { en: "Chawkbazar", bn: "চকবাজার" },
  { en: "Azimpur", bn: "আজিমপুর" },
  { en: "Bakshibazar", bn: "বকশীবাজার" },
  { en: "Nazira Bazar", bn: "নাজিরাবাজার" },
  { en: "Bangshal", bn: "বংশাল" },
  { en: "Islampur", bn: "ইসলামপুর" },
  { en: "Sadarghat", bn: "সদরঘাট" },
  { en: "Wari", bn: "ওয়ারী" },
  { en: "Tikatuli", bn: "টিকাটুলি" },
  { en: "Narinda", bn: "নারিন্দা" },
  { en: "Gandaria", bn: "গেন্ডারিয়া" },
  { en: "Sutrapur", bn: "সূত্রাপুর" },
  { en: "Nawabpur", bn: "নবাবপুর" },
  { en: "Mitford", bn: "মিটফোর্ড" },
  { en: "Kotwali", bn: "কোতোয়ালি" },
  { en: "Kamrangirchar", bn: "কামরাঙ্গীরচর" },

  // South and East Dhaka
  { en: "Jatrabari", bn: "যাত্রাবাড়ী" },
  { en: "Sayedabad", bn: "সায়েদাবাদ" },
  { en: "Dholaipar", bn: "ধোলাইপাড়" },
  { en: "Shyampur", bn: "শ্যামপুর" },
  { en: "Kadamtali", bn: "কদমতলী" },
  { en: "Jurain", bn: "জুরাইন" },
  { en: "Dania", bn: "দনিয়া" },
  { en: "Shanir Akhra", bn: "শনির আখড়া" },
  { en: "Rayerbag", bn: "রায়েরবাগ" },
  { en: "Matuail", bn: "মাতুয়াইল" },
  { en: "Demra", bn: "ডেমরা" },
  { en: "Sarulia", bn: "সারুলিয়া" },
  { en: "Konapara", bn: "কোনাপাড়া" },
];

// Match both Bengali and English names, including Bengali digits.
function normalizeSearch(value) {
  return value
    .normalize("NFC")
    .toLowerCase()
    .replace(/[০-৯]/g, (digit) => String("০১২৩৪৫৬৭৮৯".indexOf(digit)))
    .replace(/\s+/g, " ")
    .trim();
}

export default function LocationSelector({
  language = "en",
  location = null,
  onLocationChange,
  mapActive = false,
  loading = false,
  setLoading,
}) {
  const isBangla = language === "bn";
  const { locations, locationsReady, locationError, match } = useDirectoryArea(location);

  const [manualOpen, setManualOpen] = useState(false);
  const [selectedArea, setSelectedArea] = useState("");
  const [areaSearch, setAreaSearch] = useState("");
  const [error, setError] = useState("");

  const requestId = useRef(0);
  const lookupController = useRef(null);

  useEffect(() => {
    // Remove keys introduced by the incompatible replacement; do not restore GPS from storage.
    try {
      localStorage.removeItem("abhoy:selected-location");
      localStorage.removeItem("abhoy:selected-area");
    } catch { /* Storage may be blocked; location remains in memory. */ }
    return () => {
      requestId.current++;
      lookupController.current?.abort();
    };
  }, []);

  function cancelLocationRequest() {
    requestId.current++;
    lookupController.current?.abort();
    lookupController.current = null;
  }

  const query = normalizeSearch(areaSearch);
  const filteredAreas = dhakaAreas.filter((area) =>
    normalizeSearch(area.en).includes(query) ||
    normalizeSearch(area.bn).includes(query)
  );

  /* GPS Location */

  function handleGPSLocation() {
    if (!navigator.geolocation) {
      setError("unsupported");
      setManualOpen(true);
      return;
    }

    // Browser permission alone does not explain third-party sharing.
    const consent = window.confirm((isBangla
      ? "এলাকার নাম জানতে আপনার বর্তমান লোকেশনের কোঅর্ডিনেট ও আইপি ঠিকানা BigDataCloud-এর কাছে পাঠানো হবে। তারা এই তথ্য তাদের লোকেশন সেবা উন্নত করতে ব্যবহার করতে পারে। সম্মতি দিচ্ছেন? না দিলে ম্যানুয়ালি এলাকা নির্বাচন করুন।"
      : "To find your area name, your current location coordinates and IP address will be shared with BigDataCloud, which may use them to improve its location services. Do you agree? You can select your area manually instead.") + (mapActive
      ? (isBangla ? " ম্যাপে জিপিএস অবস্থান দেখালে OpenStreetMap আপনার আইপি ও অবস্থানের কাছাকাছি দেখা অঞ্চল পাবে।" : " Centering the map on GPS also shares your IP and viewed map regions with OpenStreetMap.")
      : ""));

    if (!consent) {
      setManualOpen(true);
      setError("");
      return;
    }

    cancelLocationRequest();
    const currentRequest = requestId.current;
    setError("");
    setManualOpen(false);
    setLoading(true);
    onLocationChange?.(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        if (currentRequest !== requestId.current) return;

        const { latitude, longitude, accuracy } = position.coords;
        const controller = new AbortController();
        lookupController.current = controller;
        const timer = setTimeout(() => controller.abort(), 10000);

        try {
          const params = new URLSearchParams({
            latitude: String(latitude),
            longitude: String(longitude),
            // Directory area identifiers use English names in v0.1.
            localityLanguage: "en",
          });
          const response = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?${params}`,
            { signal: controller.signal, credentials: "omit", cache: "no-store", referrerPolicy: "no-referrer" }
          );
          if (!response.ok) throw new Error("Address lookup failed");
          const data = await response.json();
          if (currentRequest !== requestId.current) return;

          // Use the returned locality, never guess an area from coordinates.
          const locality = typeof data.locality === "string" ? data.locality.trim() : "";
          const city = typeof data.city === "string" ? data.city.trim() : "";
          const country = typeof data.countryName === "string" ? data.countryName.trim() : "";
          if (!locality && !city) throw new Error("No locality found");
          const label = [...new Set([locality, city, country].filter(Boolean))].join(", ");
          const newLocation = {
            type: "gps",
            latitude,
            longitude,
            accuracy,
            locality,
            city,
            country,
            countryCode: data.countryCode || "",
            label,
          };
          onLocationChange?.(newLocation);
        } catch {
          if (currentRequest !== requestId.current) return;
          // Retain the detected point in memory even when address lookup fails.
          // With no returned locality, directory matching cannot authorize a filter.
          onLocationChange?.({ type: "gps", latitude, longitude, accuracy,
            locality: "", city: "", countryCode: "", label: "" });
          setError("addressLookup");
          setManualOpen(true);
        } finally {
          clearTimeout(timer);
          if (currentRequest === requestId.current) {
            lookupController.current = null;
            setLoading(false);
          }
        }
      },
      (positionError) => {
        if (currentRequest !== requestId.current) return;
        setLoading(false);
        setManualOpen(true);
        if (positionError.code === 1) setError("denied");
        else if (positionError.code === 3) setError("timeout");
        else setError("unavailable");
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
  }

  /* Manual Location */

  function handleManualToggle() {
    cancelLocationRequest();
    setLoading(false);
    setError("");
    setSelectedArea("");
    setAreaSearch("");
    setManualOpen((previous) => !previous);
  }

  function handleManualLocation(area = selectedArea) {
    if (!area) {
      setError("selectArea");
      return;
    }

    cancelLocationRequest();
    setLoading(false);
    const newLocation = {
      type: "manual",
      city: "Dhaka",
      district: "Dhaka",
      area,
    };

    setManualOpen(false);
    setError("");

    onLocationChange?.(newLocation);
  }

  /* Clear Location */

  function clearLocation() {
    cancelLocationRequest();
    setSelectedArea("");
    setAreaSearch("");
    setManualOpen(false);
    setLoading(false);
    setError("");

    onLocationChange?.(null);
  }

  /* Bilingual Error Messages */

  const errors = {
    addressLookup: isBangla
      ? "এলাকার নাম পাওয়া যায়নি। ম্যানুয়ালি নির্বাচন করুন।"
      : "Area name unavailable. Please select your area manually.",

    unsupported: isBangla
      ? "আপনার ব্রাউজারে লোকেশন সুবিধা নেই।"
      : "Location is not supported by your browser.",

    denied: isBangla
      ? "লোকেশন অনুমতি দেওয়া হয়নি। ম্যানুয়ালি নির্বাচন করুন।"
      : "Location permission denied. Please select manually.",

    timeout: isBangla
      ? "লোকেশন পেতে বেশি সময় লাগছে। আবার চেষ্টা করুন।"
      : "Location request timed out. Please try again.",

    unavailable: isBangla
      ? "বর্তমান লোকেশন পাওয়া যায়নি।"
      : "Your current location is unavailable.",

    selectArea: isBangla
      ? "অনুগ্রহ করে একটি এলাকা নির্বাচন করুন।"
      : "Please select an area.",
  };

  const areaName = dhakaAreas.find(
    (area) => area.en === location?.area
  );

  const gpsAreaName = dhakaAreas.find(
    (area) => area.en.toLowerCase() === location?.locality?.toLowerCase()
  );
  const gpsLabel = location?.type === "gps" && isBangla &&
    location.countryCode?.toUpperCase() === "BD" && location.city?.toLowerCase() === "dhaka" && gpsAreaName
    ? `${gpsAreaName.bn}, ঢাকা, বাংলাদেশ`
    : location?.label || (isBangla ? "বর্তমান অবস্থান — এলাকা অজানা" : "Current position — area unknown");

  return (
    <section
      className="location-selector"
      aria-label={
        isBangla ? "লোকেশন নির্বাচন" : "Location selection"
      }
    >
      <div className="location-actions">

        <Button
          variant="primary"
          icon={loading ? LoaderCircle : LocateFixed}
          disabled={loading}
          className={loading ? "location-loading" : ""}
          onClick={handleGPSLocation}
        >
          {loading
            ? isBangla
              ? "লোকেশন খোঁজা হচ্ছে..."
              : "Finding location..."
            : isBangla
              ? "আমার লোকেশন ব্যবহার করুন"
              : "Use My Location"}
        </Button>

        <Button
          variant="outline"
          icon={MapPin}
          onClick={handleManualToggle}
          aria-expanded={manualOpen}
          aria-controls="manual-location-panel"
        >
          {isBangla
            ? "ম্যানুয়ালি নির্বাচন করুন"
            : "Select Manually"}
        </Button>

      </div>

      {/* Manual Selection Panel */}

      <div
        id="manual-location-panel"
        hidden={!manualOpen}
        className="manual-location-panel"
      >
        <h3>
          {isBangla
            ? "আপনার এলাকা নির্বাচন করুন"
            : "Select your area"}
        </h3>

        <div className="location-field">
          <label htmlFor="location-city">
            {isBangla ? "শহর" : "City"}
          </label>

          <input
            id="location-city"
            value={isBangla ? "ঢাকা" : "Dhaka"}
            readOnly
          />
        </div>

        <div className="location-field">
          <label htmlFor="location-search">
            {isBangla ? "এলাকা খুঁজুন" : "Search your area"}
          </label>
          <input
            id="location-search"
            type="search"
            value={areaSearch}
            placeholder={isBangla ? "যেমন: মিরপুর ১০" : "e.g. Mirpur 10"}
            onChange={(event) => {
              setAreaSearch(event.target.value);
              setSelectedArea("");
              setError("");
            }}
          />
          <p role="status" style={{ fontSize: "var(--text-sm)", color: "var(--color-text-secondary)" }}>
            {filteredAreas.length === 0
              ? (isBangla ? "কোনো এলাকা পাওয়া যায়নি। অন্য নামে খুঁজুন।" : "No matching areas. Try another name.")
              : `${filteredAreas.length.toLocaleString(isBangla ? "bn-BD" : "en-US")} ${isBangla ? "টি এলাকা পাওয়া গেছে" : "matching areas"}`}
          </p>
        </div>

        <div className="location-field">
          <label htmlFor="location-area">
            {isBangla ? "এলাকা" : "Area"}
          </label>

          <select
            id="location-area"
            value={selectedArea}
            disabled={filteredAreas.length === 0}
            onChange={(event) => {
              const nextArea = event.target.value;
              setSelectedArea(nextArea);
              setError("");
              if (nextArea) handleManualLocation(nextArea);
            }}
          >
            <option value="">
              {isBangla
                ? "এলাকা নির্বাচন করুন"
                : "Choose your area"}
            </option>

            {filteredAreas.map((area) => (
              <option key={area.en} value={area.en}>
                {isBangla ? area.bn : area.en}
                {locationsReady && !locationError &&
                  !locations.some(
                    item => item.district.toLowerCase() === "dhaka" &&
                      item.area.toLowerCase() === area.en.toLowerCase()
                  ) &&
                  (isBangla ? " (ডেমো তালিকার বাইরে)" : " (Outside demo directory)")}
              </option>
            ))}
          </select>
        </div>

      </div>

      {/* Error Message */}

      {error && (
        <div className="location-error" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{errors[error]}</span>
        </div>
      )}

      {/* Selected Location */}

      {location && (
        <div className="location-success">
          <CheckCircle size={20} aria-hidden="true" />

          <div className="location-success-text" role="status">
            <strong>
              {isBangla
                ? "লোকেশন নির্বাচন সম্পন্ন"
                : "Location selected"}
            </strong>

            <span style={{ overflowWrap: "anywhere" }}>
              {location.type === "gps"
                ? gpsLabel
                : location.type === "map"
                  ? (isBangla ? "নির্বাচিত ম্যাপ পিন" : "Selected map pin")
                : isBangla
                  ? `${areaName?.bn || location.area}, ঢাকা`
                  : `${location.area}, Dhaka`}
            </span>

            {location.type === "map" && (
              <span style={{ fontSize: "var(--text-xs)" }}>
                {isBangla ? "ম্যাপ পিন নির্বাচিত। এলাকার নাম পাওয়া যায়নি।" : "Map pin selected. Area name unavailable."}
              </span>
            )}

            {location.type === "gps" && (
              <span style={{ fontSize: "var(--text-xs)" }}>
                {isBangla
                  ? "আনুমানিক এলাকা — ভুল হলে ম্যানুয়ালি নির্বাচন করুন।"
                  : "Approximate area — select manually if incorrect."}
              </span>
            )}
          </div>

          <button
            type="button"
            className="location-clear"
            onClick={clearLocation}
          >
            {isBangla ? "সরান" : "Clear"}
          </button>
        </div>
      )}

      {/* Confirm the exact supported area for directory filtering. */}
      {location?.type === "gps" && locationsReady && !locationError && (
        <div style={{ marginTop: 10 }}>
          {match.status === "gps_candidate" ? (
            <Button
              variant="primary"
              fullWidth
              icon={CheckCircle}
              onClick={() => onLocationChange?.(confirmDirectoryArea(location, locations))}
            >
              {isBangla
                ? `এলাকা নিশ্চিত করুন: ${gpsAreaName?.bn || match.candidateArea}`
                : `Confirm area: ${match.candidateArea}`}
            </Button>
          ) : match.status === "matched" ? (
            <p className="location-privacy" role="status">
              {isBangla
                ? "এলাকা নিশ্চিত হয়েছে। ফলাফল এলাকাভিত্তিক, দূরত্বভিত্তিক নয়।"
                : "Area confirmed. Directory results are area-based, not distance-based."}
            </p>
          ) : (
            <p className="location-privacy" role="status">
              {isBangla
                ? "GPS অবস্থান সংরক্ষিত আছে। সব এলাকা দেখুন অথবা ম্যানুয়ালি এলাকা বেছে নিন।"
                : "GPS position retained. Browse all areas or select an area manually."}
            </p>
          )}
        </div>
      )}
      {location?.type === "gps" && locationError && (
        <p className="location-privacy" role="status">
          {isBangla ? "এলাকার তালিকা পাওয়া যায়নি।" : "Supported area list is unavailable."}
        </p>
      )}

      {location?.type === "gps" && location.label && (
        <div style={{ marginTop: 10 }}>
          <Button
            variant="outline"
            fullWidth
            icon={LocateFixed}
            onClick={() => onLocationChange?.(dismissGpsArea(location))}
          >
            {isBangla
              ? "এলাকা ভুল - শুধু GPS রাখুন"
              : "Incorrect area - keep GPS only"}
          </Button>
        </div>
      )}

      {/* Privacy Information */}

      <p className="location-privacy">
        <ShieldCheck size={16} aria-hidden="true" />

        {isBangla
          ? "আপনার সম্মতিতে BigDataCloud ব্যবহার করে এলাকার নাম খোঁজা হয়।"
          : "Area lookup uses BigDataCloud with your consent."}
      </p>

    </section>
  );
}
