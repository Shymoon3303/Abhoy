import { useState } from "react";
import { Outlet } from "react-router-dom";

import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import MobileNavigation from "../components/layout/MobileNavigation";

import "./PublicLayout.css";

export default function PublicLayout({
  language,
  onLanguageChange,
}) {
  const isBangla = language === "bn";

  // Session-only location: never persist or log precise coordinates.
  const [selectedLocation, setSelectedLocation] = useState(null);
  // Enable the general map by default; GPS access requires permission.
  // Keep map preference and GPS coordinates out of persistent storage.
  const [mapConsent, setMapConsent] = useState(true);

  return (
    <div className="public-layout">

      <a
        href="#main-content"
        className="skip-link"
      >
        {isBangla
          ? "মূল বিষয়বস্তুতে যান"
          : "Skip to main content"}
      </a>

      <Header
        language={language}
        onLanguageChange={onLanguageChange}
      />

      <main
        id="main-content"
        className="public-main"
        tabIndex={-1}
      >
        <Outlet context={{ language, selectedLocation, setSelectedLocation, mapConsent, setMapConsent }} />
      </main>

      <Footer language={language} />

      <MobileNavigation language={language} />

    </div>
  );
}
