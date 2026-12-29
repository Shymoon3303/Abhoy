import { NavLink } from "react-router-dom";
import {
  House,
  Hospital,
  Ambulance,
  Phone,
  Droplets,
} from "lucide-react";

import "./MobileNavigation.css";

const navigation = [
  {
    path: "/",
    icon: House,
    en: "Home",
    bn: "হোম",
  },
  {
    path: "/hospitals",
    icon: Hospital,
    en: "Hospitals",
    bn: "হাসপাতাল",
  },
  {
    path: "/ambulances",
    icon: Ambulance,
    en: "Ambulances",
    bn: "অ্যাম্বুলেন্স",
  },
  { path: "/blood", icon: Droplets, en: "Blood", bn: "রক্ত" },
  {
    path: "/hotlines",
    icon: Phone,
    en: "Hotlines",
    bn: "হটলাইন",
  },
];

export default function MobileNavigation({
  language = "en",
}) {
  const isBangla = language === "bn";

  return (
    <nav
      className="mobile-navigation"
      aria-label={
        isBangla
          ? "মোবাইল নেভিগেশন"
          : "Mobile navigation"
      }
    >
      <div className="mobile-navigation__container">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `mobile-nav-link ${
                  isActive
                    ? "mobile-nav-link--active"
                    : ""
                }`
              }
            >
              <Icon
                size={24}
                strokeWidth={1.8}
                aria-hidden="true"
              />

              <span>
                {isBangla ? item.bn : item.en}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}