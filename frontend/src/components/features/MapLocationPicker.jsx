import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Circle, CircleMarker, useMap, useMapEvents } from "react-leaflet";
import { Map, Crosshair } from "lucide-react";
import { createMapLocation, getLocationPoint, isPreviewPoint, DHAKA_CENTER, PREVIEW_BOUNDS } from "../../utils/mapLocation.js";
import { getManualAreaPoint } from "../../utils/manualAreaPoints.js";
import "leaflet/dist/leaflet.css";
import "./MapLocationPicker.css";

function MapSync({ latitude, longitude, selectionKey, areaPreview }) {
  const map = useMap();
  useEffect(() => {
    const target = latitude === null ? DHAKA_CENTER : [latitude, longitude];
    const zoom = latitude === null ? 12 : areaPreview ? 14 : 16;
    map.stop();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      map.setView(target, zoom, { animate: false });
    } else {
      map.flyTo(target, zoom, { animate: true, duration: 1.15 });
    }
  }, [map, latitude, longitude, selectionKey, areaPreview]);
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize({ pan: false }));
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}

function MapEvents({ onPoint, onCenter, busy }) {
  const map = useMapEvents({
    click(event) { if (!busy) onPoint([event.latlng.lat, event.latlng.lng]); },
    moveend(event) { const center = event.target.getCenter(); onCenter([center.lat, center.lng]); },
  });
  useEffect(() => { const center = map.getCenter(); onCenter([center.lat, center.lng]); }, [map, onCenter]);
  return null;
}

export default function MapLocationPicker({ language, areas, location, consent, onConsentChange, busy, onConfirm, children }) {
  const bn = language === "bn";
  const t = (en, bangla) => bn ? bangla : en;
  const actualPoint = getLocationPoint(location);
  const manualPoint = getManualAreaPoint(location);
  const selectedPoint = actualPoint || manualPoint;
  const [center, setCenter] = useState(DHAKA_CENTER);
  const [tilesReady, setTilesReady] = useState(false);
  const [tileError, setTileError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState(false);

  useEffect(() => { setError(false); }, [location, consent]);

  const displayedPoint = selectedPoint;
  const isAreaPreview = Boolean(manualPoint);
  const gpsAccuracy = location?.type === "gps" && Number.isFinite(location.accuracy) && location.accuracy > 0 ? location.accuracy : null;
  const knownArea = areas.find(item => item.en === location?.area);
  const gpsArea = areas.find(item => item.en.toLowerCase() === location?.locality?.toLowerCase());
  const gpsLabel = bn && gpsArea && location?.countryCode?.toUpperCase() === "BD" && location?.city?.toLowerCase() === "dhaka" ? `${gpsArea.bn}, ঢাকা, বাংলাদেশ` : location?.label;
  const label = location?.type === "gps" ? (gpsLabel || t("Current position — area unknown", "বর্তমান অবস্থান — এলাকা অজানা")) : location?.type === "map" ? t("Selected pin", "নির্বাচিত পিন") : location?.area ? `${bn ? knownArea?.bn || location.area : location.area}, ${t("Dhaka", "ঢাকা")}` : "";

  function choosePoint(point) {
    if (busy || !tilesReady) return;
    if (!isPreviewPoint(point)) { setError(true); return; }
    const next = createMapLocation(point);
    if (!next) { setError(true); return; }
    // A map click supplies coordinates, not an address or directory area.
    setError(false);
    onConfirm(next);
  }
  function retryMap() {
    setTilesReady(false);
    setTileError(false);
    setAttempt(n => n + 1);
  }
  function disableMap() {
    setTilesReady(false);
    setTileError(false);
    onConsentChange(false);
  }

  return (
    <section className="map-location-panel home-location-map" aria-labelledby="map-picker-heading">
      <div className="map-picker-heading">
        <h3 id="map-picker-heading"><Map size={20} aria-hidden="true" />{t("Your location map", "আপনার লোকেশন ম্যাপ")}</h3>
        {consent && <button type="button" className="map-picker-text" onClick={disableMap}>{t("Pause map", "ম্যাপ বন্ধ করুন")}</button>}
      </div>
      <p className="map-picker-note">{t("Development map. OpenStreetMap receives your IP and viewed regions; these may reveal your approximate location. Base-map places are not verified by Abhoy.", "পরীক্ষামূলক ম্যাপ। OpenStreetMap আপনার আইপি ও দেখা অঞ্চল পায়; এতে আনুমানিক অবস্থান প্রকাশ পেতে পারে। ম্যাপের স্থানগুলো অভয় যাচাই করেনি।")} <a href="https://osmfoundation.org/wiki/Privacy_Policy" target="_blank" rel="noopener noreferrer">{t("Privacy", "গোপনীয়তা")}</a></p>
      {!consent ? (
        <div className="map-picker-consent">
          <div className="home-map-placeholder">{children}</div>
          <p>{t("The map is paused. Resume it when needed. OpenStreetMap receives your IP address and viewed map regions, which may reveal your approximate location when centered on your GPS or pin.", "ম্যাপ বন্ধ আছে। প্রয়োজনে আবার চালু করুন। OpenStreetMap আপনার আইপি ও দেখা অঞ্চল পাবে, যা জিপিএস বা পিনের কাছাকাছি অবস্থান প্রকাশ করতে পারে।")}</p>
          <button type="button" className="map-picker-primary" onClick={() => onConsentChange(true)}>{t("Resume map", "ম্যাপ আবার চালু করুন")}</button>
          <a href="https://osmfoundation.org/wiki/Privacy_Policy" target="_blank" rel="noopener noreferrer">{t("Map privacy policy", "ম্যাপের গোপনীয়তা নীতি")}</a>
        </div>
      ) : (
        <>
          <div className="map-picker-map" aria-label={t("Dhaka location selection map", "ঢাকার লোকেশন নির্বাচন ম্যাপ")}>
            <MapContainer key={attempt} center={selectedPoint || DHAKA_CENTER} zoom={manualPoint ? 14 : selectedPoint ? 16 : 12} minZoom={11} maxZoom={19} maxBounds={PREVIEW_BOUNDS} maxBoundsViscosity={1} scrollWheelZoom={false} className="map-picker-leaflet">
              <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution={'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'} eventHandlers={{ tileload: () => setTilesReady(true), tileerror: () => setTileError(true) }} />
              <MapSync latitude={displayedPoint?.[0] ?? null} longitude={displayedPoint?.[1] ?? null} areaPreview={isAreaPreview} selectionKey={`${location?.type || "none"}:${location?.area || ""}`} />
              <MapEvents onPoint={choosePoint} onCenter={setCenter} busy={busy} />
              {displayedPoint && gpsAccuracy && <Circle center={displayedPoint} radius={gpsAccuracy} pathOptions={{ color: "#0891b2", weight: 1, fillOpacity: .12 }} interactive={false} />}
              {/* Keep the point visible without an unreliable address popup. */}
              {displayedPoint && <CircleMarker center={displayedPoint} radius={10} pathOptions={{ color: isAreaPreview ? "#075985" : "#fff", weight: 3, fillColor: "#075985", fillOpacity: isAreaPreview ? .2 : 1 }} interactive={false} />}
            </MapContainer>
          </div>
          {tileError ? <div className="map-picker-warning" role="alert">{t("Some map tiles failed to load. Retry or use manual selection.", "ম্যাপের কিছু অংশ লোড হয়নি। আবার চেষ্টা করুন বা ম্যানুয়ালি নির্বাচন করুন।")} <button type="button" onClick={retryMap}>{t("Retry map", "আবার চেষ্টা করুন")}</button></div> : !tilesReady && <p role="status" className="map-picker-note">{t("Loading map…", "ম্যাপ লোড হচ্ছে…")}</p>}
          <p className="map-picker-note map-current-status" role="status">
            {busy ? t("Finding your location…", "লোকেশন খোঁজা হচ্ছে…") : selectedPoint ? `${label || t("Selected position", "নির্বাচিত অবস্থান")} · ${isAreaPreview ? t("Approximate area reference, not your precise position", "এলাকার আনুমানিক বিন্দু, আপনার নির্দিষ্ট অবস্থান নয়") : location.type === "gps" ? t("Approximate GPS position; area label is not an exact address", "আনুমানিক জিপিএস অবস্থান; এলাকার নাম নির্দিষ্ট ঠিকানা নয়") : t("Area name unavailable. Select manually to filter by area.", "এলাকার নাম পাওয়া যায়নি। এলাকাভিত্তিক ফিল্টারের জন্য ম্যানুয়ালি নির্বাচন করুন।")}` : location?.type === "manual" ? `${label} · ${t("Area only; no verified coordinates. Choose a pin if needed.", "শুধু এলাকা; যাচাইকৃত কোঅর্ডিনেট নেই। প্রয়োজনে পিন বসান।")}` : location?.type === "gps" ? t("GPS position is outside the Dhaka preview or unavailable.", "জিপিএস অবস্থান ঢাকার প্রিভিউয়ের বাইরে অথবা পাওয়া যায়নি।") : t("Dhaka preview — select your position on the map.", "ঢাকার প্রিভিউ — ম্যাপে আপনার অবস্থান নির্বাচন করুন।")}
          </p>
          <div className="map-inline-actions">
            <button type="button" className="map-picker-secondary" disabled={busy || !tilesReady} onClick={() => choosePoint(center)}><Crosshair size={16} aria-hidden="true" />{t("Use map center", "ম্যাপের কেন্দ্র নিন")}</button>
          </div>
          {error && <p className="map-picker-warning" role="alert">{t("Choose a valid pin within the map preview.", "প্রিভিউয়ের মধ্যে একটি বৈধ পিন নির্বাচন করুন।")}</p>}
          <p className="map-picker-note map-footer-note">{t("Development only · Area-based results, no distance or provider markers.", "পরীক্ষামূলক ম্যাপ · এলাকাভিত্তিক ফলাফল, দূরত্ব বা সেবাদানকারীর মার্কার নয়।")} <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noopener noreferrer">{t("Report map issue", "ম্যাপের সমস্যা জানান")}</a></p>
        </>
      )}
    </section>
  );
}
