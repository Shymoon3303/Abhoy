import { useState, useEffect, lazy, Suspense } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useOutletContext,
} from "react-router-dom";

import PublicLayout from "./layouts/PublicLayout";
import AdminWorkspace from "./layouts/AdminWorkspace.jsx";
const SecureAdmin = import.meta.env.VITE_ADMIN_DEMO_ENABLED === "true"
  ? lazy(() => import("./pages/secure-admin/SecureAdmin.jsx")) : null;
const HomePage = lazy(() => import("./pages/public/HomePage.jsx"));
const HospitalPage = lazy(() => import("./pages/public/HospitalPage.jsx"));
const HospitalDetailsPage = lazy(() => import("./pages/public/HospitalDetailsPage.jsx"));
const AmbulancePage = lazy(() => import("./pages/public/AmbulancePage.jsx"));
const AmbulanceDetailsPage = lazy(() => import("./pages/public/AmbulanceDetailsPage.jsx"));
const BloodDonorPage = lazy(() => import("./pages/public/BloodDonorPage.jsx"));
const HotlinePage = lazy(() => import("./pages/public/HotlinePage.jsx"));
/* Temporary Page Component */

function ComingSoon({ en, bn }) {
  const { language } = useOutletContext();
  const isBangla = language === "bn";

  return (
    <section
      className="container"
      style={{ paddingBlock: "48px" }}
    >
      <h1>{isBangla ? bn : en}</h1>

      <p style={{ marginTop: "12px" }}>
        {isBangla
          ? "এই পেজটি বর্তমানে উন্নয়নাধীন।"
          : "This page is currently under development."}
      </p>
    </section>
  );
}


/* Main Application */

export default function App() {
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem("abhoy-language")
        === "bn" ? "bn" : "en";
    } catch {
      return "en";
    }
  });

  useEffect(() => {
    document.documentElement.lang = language;

    try {
      localStorage.setItem(
        "abhoy-language",
        language
      );
    } catch {
      // Language switching still works
      // when storage is unavailable.
    }
  }, [language]);

  return (
    <BrowserRouter>
      <Routes>
        {import.meta.env.VITE_ADMIN_DEMO_ENABLED === "true" && <Route path="/admin/live" element={<Suspense fallback={<p role="status">Loading administration…</p>}><SecureAdmin language={language} onLanguageChange={setLanguage} /></Suspense>} />}
        {/* ABHOY_ADMIN_PREVIEW */}
        {import.meta.env.DEV && <Route path="/admin/*" element={<AdminWorkspace language={language} onLanguageChange={setLanguage} />} />}

        <Route
          element={
            <PublicLayout
              language={language}
              onLanguageChange={setLanguage}
            />
          }
        >

          <Route
            index
            element={<HomePage />}
          />

          <Route path="hospitals" element={<HospitalPage />} />
          <Route path="hospitals/:id" element={<HospitalDetailsPage />} />
          <Route path="ambulances" element={<AmbulancePage />} />
          <Route path="ambulances/:id" element={<AmbulanceDetailsPage />} />
          <Route path="blood" element={<BloodDonorPage />} />
          <Route path="hotlines" element={<HotlinePage />} />

          <Route
            path="*"
            element={
              <ComingSoon
                en="Page Not Found"
                bn="পেজটি পাওয়া যায়নি"
              />
            }
          />

        </Route>

      </Routes>
    </BrowserRouter>
  );
}
