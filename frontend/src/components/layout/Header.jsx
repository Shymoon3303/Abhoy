import { NavLink, Link } from "react-router-dom";
import { Languages } from "lucide-react";
import abhoyEmblem from "../../assets/branding/abhoy-emblem-web.png";
import "./Header.css";

const navigation = [
  { path: "/", en: "Home", bn: "হোম" },
  { path: "/hospitals", en: "Hospitals", bn: "হাসপাতাল" },
  { path: "/ambulances", en: "Ambulances", bn: "অ্যাম্বুলেন্স" },
  { path: "/blood", en: "Blood Donors", bn: "রক্তদাতা" },
  { path: "/hotlines", en: "Hotlines", bn: "হটলাইন" },
];

export default function Header({
  language = "en",
  onLanguageChange,
}) {
  const isBangla = language === "bn";

  return (
    <header className="site-header">
      <div className="container header-container">

        {/* Brand Identity */}

        <Link to="/" className="header-brand">
          <div className="brand-icon">
            <img
              src={abhoyEmblem}
              alt=""
              width="48"
              height="48"
            />
          </div>

          <div className="brand-text">
            <span className="brand-name">
              ABHOY | <span lang="bn">অভয়</span>
            </span>

            <span className="brand-tagline" lang="bn">
              বিপদে, আপনার পাশে।
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}

        <nav
          className="desktop-navigation"
          aria-label={
            isBangla
              ? "প্রধান নেভিগেশন"
              : "Main navigation"
          }
        >
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `nav-link ${isActive ? "nav-link--active" : ""}`
              }
            >
              {isBangla ? item.bn : item.en}
            </NavLink>
          ))}
        </nav>

        {/* Language Switcher */}

        <button
          type="button"
          className="language-switcher"
          onClick={() =>
            onLanguageChange?.(
              isBangla ? "en" : "bn"
            )
          }
          aria-label={
            isBangla
              ? "Switch to English"
              : "বাংলা ভাষায় পরিবর্তন করুন"
          }
        >
          <Languages
            size={18}
            aria-hidden="true"
          />

          <span lang={isBangla ? "en" : "bn"}>
            {isBangla ? "English" : "বাংলা"}
          </span>
        </button>

      </div>
    </header>
  );
}