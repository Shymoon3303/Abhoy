import { Link } from "react-router-dom";
import { Info } from "lucide-react";
import abhoyEmblem from "../../assets/branding/abhoy-emblem-web.png";
import "./Footer.css";

const quickLinks = [
  { path: "/", en: "Home", bn: "হোম" },
  {
    path: "/hospitals",
    en: "Hospitals",
    bn: "হাসপাতাল",
  },
  {
    path: "/ambulances",
    en: "Ambulances",
    bn: "অ্যাম্বুলেন্স",
  },
  { path: "/blood", en: "Blood Donors", bn: "রক্তদাতা" },
  {
    path: "/hotlines",
    en: "Emergency Hotlines",
    bn: "জরুরি হটলাইন",
  },
];

export default function Footer({
  language = "en",
}) {
  const isBangla = language === "bn";
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container footer-container">

        {/* Footer Main Content */}

        <div className="footer-grid">

          {/* Brand */}

          <div className="footer-brand">
            <Link to="/" className="footer-brand-link">
              <img
                src={abhoyEmblem}
                alt=""
                width="48"
                height="48"
              />

              <span>
                ABHOY | <span lang="bn">অভয়</span>
              </span>
            </Link>

            <p className="footer-tagline" lang="bn">
              বিপদে, আপনার পাশে।
            </p>

            <p className="footer-description">
              {isBangla
                ? "সহজলভ্য ও নির্ভরযোগ্য তথ্যের মাধ্যমে মানুষকে জরুরি সহায়তার সঙ্গে সংযুক্ত করা।"
                : "Connecting people to emergency assistance through accessible and reliable information."}
            </p>
          </div>

          {/* Quick Links */}

          <div className="footer-section">
            <h2>
              {isBangla
                ? "প্রয়োজনীয় লিংক"
                : "Quick Links"}
            </h2>

            <nav
              aria-label={
                isBangla
                  ? "ফুটার নেভিগেশন"
                  : "Footer navigation"
              }
              className="footer-links"
            >
              {quickLinks.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                >
                  {isBangla ? item.bn : item.en}
                </Link>
              ))}
            </nav>
          </div>

          {/* Important Information */}

          <div className="footer-section">
            <h2>
              {isBangla
                ? "গুরুত্বপূর্ণ তথ্য"
                : "Important Information"}
            </h2>

            <p>
              {isBangla
                ? "তথ্য যাচাই করা হলেও তা সেবার বর্তমান প্রাপ্যতা নিশ্চিত করে না।"
                : "Information verification does not guarantee live service availability."}
            </p>

            <p>
              {isBangla
                ? "বর্তমানে উন্নয়নাধীন।"
                : "Currently under development."}
            </p>
          </div>

        </div>

        {/* Disclaimer */}

        <div className="footer-disclaimer">
          <Info size={20} aria-hidden="true" />

          <p>
            {isBangla
              ? "অভয় একটি জরুরি সেবা তথ্য প্ল্যাটফর্ম, সরাসরি জরুরি সেবা পরিচালনাকারী প্রতিষ্ঠান নয়।"
              : "Abhoy is an emergency assistance information platform, not an emergency dispatch service."}
          </p>
        </div>

        {/* Copyright */}

        <div className="footer-bottom">
          <p>
            © {year}{" "}
            {isBangla
              ? "অভয়। সর্বস্বত্ব সংরক্ষিত।"
              : "Abhoy. All rights reserved."}
          </p>
        </div>

      </div>
    </footer>
  );
}