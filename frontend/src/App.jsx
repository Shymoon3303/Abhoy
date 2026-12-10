import { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useOutletContext,
} from "react-router-dom";

import PublicLayout from "./layouts/PublicLayout";
import HomePage from "./pages/public/HomePage";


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

          <Route
            path="hospitals"
            element={
              <ComingSoon
                en="Hospitals"
                bn="হাসপাতাল"
              />
            }
          />

          <Route
            path="ambulances"
            element={
              <ComingSoon
                en="Ambulances"
                bn="অ্যাম্বুলেন্স"
              />
            }
          />

          <Route
            path="hotlines"
            element={
              <ComingSoon
                en="Emergency Hotlines"
                bn="জরুরি হটলাইন"
              />
            }
          />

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