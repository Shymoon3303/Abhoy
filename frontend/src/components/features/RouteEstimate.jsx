import { useState } from "react";
import { Route, MapPin, Clock, Info } from "lucide-react";
import { Link } from "react-router-dom";
import {
  MapContainer,
  TileLayer,
  Polyline,
  CircleMarker,
} from "react-leaflet";

import {
  estimateRoute,
  getRouteOrigin,
} from "../../services/routeService.js";

import {
  DIRECTORY_DATA_SOURCE,
} from "../../services/directoryService.js";

import "leaflet/dist/leaflet.css";
import "./RouteEstimate.css";

function formatDistance(meters) {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(2)} km`;
}

function EstimatePanel({
  origin,
  providerType,
  providerId,
  language,
}) {
  const t = (en, bn) => language === "bn" ? bn : en;

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [allowExternal, setAllowExternal] = useState(false);

  async function calculate() {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await estimateRoute(
        origin,
        providerType,
        providerId,
        allowExternal
      );

      setResult(data);
    } catch (failure) {
      setError(failure.message === "LOCATION_UNAVAILABLE"
        ? "location"
        : "unavailable");
    } finally {
      setLoading(false);
    }
  }

  const road = result?.road_route;
  const roadAvailable = road?.status === "available";

  const points = roadAvailable
    ? road.geometry.coordinates.map(
        ([longitude, latitude]) => [latitude, longitude]
      )
    : [];

  return (
    <section className="route-estimate">

      <div className="route-estimate-heading">
        <Route size={24} aria-hidden="true" />
        <h2>{t("Distance & Travel Estimate", "দূরত্ব ও যাত্রার আনুমানিক সময়")}</h2>
      </div>

      <p className="route-estimate-description">
        {origin.kind === "area"
          ? t(
              `Origin: representative demo point in ${origin.area}, not your exact location.`,
              `যাত্রার শুরু: ${origin.area} এলাকার আনুমানিক ডেমো বিন্দু।`
            )
          : t(
              "Selected GPS or map position. Distance calculation stays local.",
              "নির্বাচিত অবস্থান থেকে স্থানীয়ভাবে দূরত্ব হিসাব করা হবে।"
            )}
      </p>

      {origin.kind === "area" && (
        <label className="route-estimate-consent">
          <input
            type="checkbox"
            checked={allowExternal}
            disabled={loading}
            onChange={(event) => {
              setAllowExternal(event.target.checked);
              setResult(null);
              setError("");
            }}
          />
          <span>
            {t(
              "Allow synthetic demo routing through OSRM and display the route using OpenStreetMap. These services receive request information.",
              "OSRM ব্যবহার করে ডেমো রুট এবং OpenStreetMap-এ রুট প্রদর্শনের অনুমতি দিন। এসব সেবা অনুরোধের তথ্য পায়।"
            )}
          </span>
        </label>
      )}

      <button
        type="button"
        className="route-estimate-button"
        disabled={loading}
        onClick={calculate}
      >
        <Route size={18} aria-hidden="true" />
        {loading
          ? t("Calculating...", "হিসাব করা হচ্ছে...")
          : t("Calculate estimate", "দূরত্ব ও সময় হিসাব করুন")}
      </button>

      {error && (
        <p role="alert" className="route-estimate-error">
          {error === "location"
            ? t(
                "No supported origin or destination coordinates.",
                "নির্বাচিত এলাকার বা গন্তব্যের কোঅর্ডিনেট পাওয়া যায়নি।"
              )
            : t(
                "Estimate unavailable. Please try again.",
                "হিসাব পাওয়া যায়নি। আবার চেষ্টা করুন।"
              )}
        </p>
      )}

      {result && (
        <div aria-live="polite">
          <div className="route-estimate-grid">

            <div className="route-estimate-stat">
              <MapPin size={20} aria-hidden="true" />
              <span>{t("Straight-line distance", "সরলরেখার দূরত্ব")}</span>
              <strong>
                {formatDistance(result.straight_line_distance_meters)}
              </strong>
            </div>

            <div className="route-estimate-stat">
              <Route size={20} aria-hidden="true" />
              <span>{t("Road distance", "সড়কপথের দূরত্ব")}</span>
              <strong>
                {roadAvailable
                  ? formatDistance(road.distance_meters)
                  : t("Unavailable", "অনুপলব্ধ")}
              </strong>
            </div>

            <div className="route-estimate-stat">
              <Clock size={20} aria-hidden="true" />
              <span>{t("Estimated driving time", "আনুমানিক যাত্রার সময়")}</span>
              <strong>
                {roadAvailable
                  ? `${(road.duration_seconds / 60).toFixed(1)} min`
                  : t("Unavailable", "অনুপলব্ধ")}
              </strong>
            </div>

          </div>

          {!roadAvailable && (
            <p className="route-estimate-description">
              {origin.kind === "coordinates"
                ? t(
                    "Precise coordinates are not shared with the external demo routing server.",
                    "নির্দিষ্ট অবস্থানের কোঅর্ডিনেট বাহ্যিক ডেমো রাউটিং সার্ভারে পাঠানো হয় না।"
                  )
                : t(
                    "Road routing is disabled, not authorized or temporarily unavailable.",
                    "সড়কপথের হিসাব বন্ধ রয়েছে, অনুমোদিত নয় অথবা সাময়িকভাবে অনুপলব্ধ।"
                  )}
            </p>
          )}

          {roadAvailable && (
            <>
              <div className="route-estimate-map">
                <MapContainer
                  bounds={points}
                  boundsOptions={{ padding: [24, 24], maxZoom: 15 }}
                  scrollWheelZoom={false}
                  style={{ height: "100%", width: "100%" }}
                >
                  <TileLayer
                    url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution={'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}
                  />

                  <Polyline
                    positions={points}
                    pathOptions={{ color: "#075985", weight: 5 }}
                  />

                  <CircleMarker
                    center={points[0]}
                    radius={7}
                    pathOptions={{ color: "#0891B2" }}
                  />

                  <CircleMarker
                    center={points[points.length - 1]}
                    radius={7}
                    pathOptions={{ color: "#C5283D" }}
                  />
                </MapContainer>
              </div>

              <p className="route-estimate-description">
                OSRM / OpenStreetMap — {t("Synthetic demonstration route.", "পরীক্ষামূলক রুট।")}{" "}
                <a
                  href="https://www.openstreetmap.org/fixthemap"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t("Report map issue", "ম্যাপের সমস্যা জানান")}
                </a>
              </p>
            </>
          )}

        </div>
      )}

      <div className="route-estimate-notice">
        <Info size={18} aria-hidden="true" />
        <span>
          {t(
            "Demo estimates only. No live traffic, dispatch, tracking or ambulance arrival prediction. Do not use for real emergencies.",
            "শুধু ডেমো হিসাব। লাইভ ট্রাফিক, অ্যাম্বুলেন্স পাঠানো, ট্র্যাকিং বা পৌঁছানোর সময় নির্ধারণ করা হয় না। বাস্তব জরুরি অবস্থায় ব্যবহার করবেন না।"
          )}
        </span>
      </div>

    </section>
  );
}

export default function RouteEstimate(props) {
  const { location, language, providerId, providerType } = props;

  if (DIRECTORY_DATA_SOURCE !== "api") return null;

  const origin = getRouteOrigin(location);

  if (!origin) {
    return (
      <section className="route-estimate">
        <div className="route-estimate-heading">
          <MapPin size={24} />
          <h2>
            {language === "bn"
              ? "দূরত্ব ও যাত্রার সময়"
              : "Distance & Travel Estimate"}
          </h2>
        </div>

        <p>
          {language === "bn"
            ? "প্রথমে আপনার অবস্থান নির্বাচন করুন।"
            : "Select your location first."}
        </p>

        <Link to="/">
          {language === "bn"
            ? "লোকেশন নির্বাচন করুন"
            : "Select location"}
        </Link>
      </section>
    );
  }

  return (
    <EstimatePanel
      key={JSON.stringify([providerId, providerType, origin])}
      origin={origin}
      providerId={providerId}
      providerType={providerType}
      language={language}
    />
  );
}
