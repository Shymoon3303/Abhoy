import SosPanel from "../../components/features/SosPanel.jsx";
import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";

import {
  Hospital,
  Ambulance,
  PhoneCall,
  Droplets,
  ArrowRight,
  ShieldCheck,
  ClipboardCheck,
  LockKeyhole,
  UserRound,
  MapPin,
  Info,
} from "lucide-react";

import EmergencyBanner from "../../components/common/EmergencyBanner";
import HeroIllustration from "../../components/features/HeroIllustration";
import LocationSelector, { dhakaAreas } from "../../components/features/LocationSelector";
import MapLocationPicker from "../../components/features/MapLocationPicker.jsx";
import useMapOnlineStatus from "../../hooks/useMapOnlineStatus.js";

import { LocationShare, OfflineDirectory } from "../../components/completion/CompletionTools.jsx";
import "./HomePage.css";
import "./HomeLocationMap.css";


/* Service Information */

const services = [
  {
    id: "hospitals",
    icon: Hospital,
    path: "/hospitals",

    en: {
      title: "Find Hospitals",
      description:
        "Explore healthcare facilities and emergency contact information.",
      action: "Explore Hospitals",
    },

    bn: {
      title: "হাসপাতাল খুঁজুন",
      description:
        "হাসপাতাল ও জরুরি চিকিৎসাসেবার যোগাযোগের তথ্য খুঁজুন।",
      action: "হাসপাতাল দেখুন",
    },
  },

  {
    id: "ambulances",
    icon: Ambulance,
    path: "/ambulances",

    en: {
      title: "Find Ambulances",
      description:
        "Discover ambulance service providers and their service information.",
      action: "Explore Ambulances",
    },

    bn: {
      title: "অ্যাম্বুলেন্স খুঁজুন",
      description:
        "অ্যাম্বুলেন্স সেবাদানকারী প্রতিষ্ঠানের তথ্য খুঁজুন।",
      action: "অ্যাম্বুলেন্স দেখুন",
    },
  },

  {
    id: "blood",
    icon: Droplets,
    path: "/blood",
    en: {
      title: "Find Blood Donors",
      description: "Search demo donors by blood group and area, and prepare a request.",
      action: "Find Donors",
    },
    bn: {
      title: "রক্তদাতা খুঁজুন",
      description: "গ্রুপ ও এলাকা দিয়ে ডেমো রক্তদাতা খুঁজুন, অনুরোধ তৈরি করুন।",
      action: "রক্তদাতা দেখুন",
    },
  },

  {
    id: "hotlines",
    icon: PhoneCall,
    path: "/hotlines",

    en: {
      title: "Emergency Hotlines",
      description:
        "Access important emergency contact numbers in one place.",
      action: "View Hotlines",
    },

    bn: {
      title: "জরুরি হটলাইন",
      description:
        "গুরুত্বপূর্ণ জরুরি যোগাযোগের নম্বর এক জায়গায় পান।",
      action: "হটলাইন দেখুন",
    },
  },
];


/* Trust and Safety Information */

const safetyFeatures = [
  {
    icon: ClipboardCheck,

    en: {
      title: "Information Verification",
      description:
        "Designed to display information sources and verification status.",
    },

    bn: {
      title: "তথ্য যাচাই",
      description:
        "তথ্যের উৎস ও যাচাইয়ের অবস্থা প্রদর্শনের ব্যবস্থা।",
    },
  },

  {
    icon: LockKeyhole,

    en: {
      title: "Location Privacy",
      description:
        "Your location is accessed only with your permission.",
    },

    bn: {
      title: "লোকেশনের গোপনীয়তা",
      description:
        "আপনার অনুমতি নিয়েই লোকেশন ব্যবহার করা হয়।",
    },
  },

  {
    icon: UserRound,

    en: {
      title: "Easy Access",
      description:
        "Explore essential emergency information without mandatory registration.",
    },

    bn: {
      title: "সহজ প্রবেশাধিকার",
      description:
        "বাধ্যতামূলক নিবন্ধন ছাড়াই জরুরি তথ্য খুঁজুন।",
    },
  },
];


/* Homepage Component */

export default function HomePage() {
  const { language, selectedLocation, setSelectedLocation, mapConsent, setMapConsent } = useOutletContext();

  const isMapOnline = useMapOnlineStatus();

  const mapPreviewEnabled =
    import.meta.env.DEV ||
    (
      import.meta.env.MODE === "pwa-local" &&
      ["localhost", "127.0.0.1", "[::1]"].includes(
        window.location.hostname
      )
    );

  const mapAvailable = mapPreviewEnabled && isMapOnline;

  const [gpsBusy, setGpsBusy] = useState(false);

  const isBangla = language === "bn";
  const lang = isBangla ? "bn" : "en";

  return (
    <div className="homepage container">

      {/* Emergency Banner */}

      <EmergencyBanner
        language={language}
        demoMode={true}
      />

      <SosPanel isBangla={isBangla} />


      {/* Hero Section */}

      <section
        className="home-hero"
        aria-labelledby="hero-title"
      >
        <div className="home-hero__content">

          <div className="hero-eyebrow">
            <ShieldCheck
              size={18}
              aria-hidden="true"
            />

            <span>
              {isBangla
                ? "জরুরি সহায়তা প্ল্যাটফর্ম"
                : "EMERGENCY ASSISTANCE PLATFORM"}
            </span>
          </div>

          <h1 id="hero-title">
            {isBangla
              ? "বিপদে,"
              : "Help starts"}

            <span className="hero-title-highlight">
              {isBangla
                ? " আপনার পাশে।"
                : " here."}
            </span>
          </h1>

          <p className="hero-description">
            {isBangla
              ? "হাসপাতাল, অ্যাম্বুলেন্স এবং জরুরি যোগাযোগের তথ্য সহজেই খুঁজে নিন।"
              : "Find hospitals, ambulances and emergency contacts — all in one place."}
          </p>

          <div className="hero-coverage">
            <MapPin size={16} aria-hidden="true" />

            <span>
              {isBangla
                ? "প্রাথমিক সেবা এলাকা: ঢাকা"
                : "Pilot coverage: Dhaka, Bangladesh"}
            </span>
          </div>

          <div className="hero-location-card">
            <LocationSelector
              language={language}
              location={selectedLocation}
              onLocationChange={setSelectedLocation}
              mapActive={mapAvailable && mapConsent === true}
              loading={gpsBusy}
              setLoading={setGpsBusy}
            />

            <LocationShare key={JSON.stringify(selectedLocation)} location={selectedLocation} language={language} />

            <p className="hero-demo-note">
              {isBangla
                ? "নিশ্চিত করা সমর্থিত এলাকা দিয়ে পরীক্ষামূলক তালিকা ফিল্টার করা হয়। দূরত্বভিত্তিক অনুসন্ধান এখনো চালু হয়নি।"
                : "Confirmed supported areas filter the demo directories. Distance-based discovery is not connected."}
            </p>
          </div>

        </div>

        <div className="home-hero__visual">
          {mapPreviewEnabled ? (
            <MapLocationPicker
              key={isMapOnline ? "online" : "offline"}
              available={isMapOnline}
              language={language}
              areas={dhakaAreas}
              location={selectedLocation}
              consent={mapConsent === true}
              onConsentChange={setMapConsent}
              busy={gpsBusy}
              onConfirm={setSelectedLocation}
            >
              <HeroIllustration />
            </MapLocationPicker>
          ) : (
            <div className="home-map-static">
              <HeroIllustration />
            </div>
          )}
        </div>

      </section>


      {/* Essential Services */}

      <section
        className="home-services"
        aria-labelledby="services-title"
      >
        <div className="home-section-heading">

          <h2 id="services-title">
            {isBangla
              ? "কীভাবে সাহায্য করতে পারি?"
              : "How can we help?"}
          </h2>

          <p>
            {isBangla
              ? "প্রয়োজনীয় জরুরি সেবাগুলো খুঁজে নিন।"
              : "Explore essential emergency services."}
          </p>

        </div>

        <div className="service-grid">

          {services.map((service) => {
            const Icon = service.icon;
            const content = service[lang];

            return (
              <article
                key={service.id}
                className="home-service-card"
              >

                <div className="service-card-icon">
                  <Icon
                    size={32}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </div>

                <h3>{content.title}</h3>

                <p>{content.description}</p>

                <Link
                  to={service.path}
                  className="service-card-link"
                >
                  <span>{content.action}</span>

                  <ArrowRight
                    size={18}
                    aria-hidden="true"
                  />
                </Link>

              </article>
            );
          })}

        </div>
      </section>


      <div className="home-offline-tools">
        <OfflineDirectory language={language} />
      </div>

      {/* Trust and Safety Section */}

      <section
        className="home-safety"
        aria-labelledby="safety-title"
      >

        <div className="home-section-heading">
          <h2 id="safety-title">
            {isBangla
              ? "আপনার নিরাপত্তার কথা মাথায় রেখে"
              : "Designed for your safety"}
          </h2>

          <p>
            {isBangla
              ? "সহজ, নিরাপদ ও স্বচ্ছ তথ্যপ্রাপ্তির লক্ষ্য নিয়ে।"
              : "Built around accessibility, privacy and information transparency."}
          </p>
        </div>

        <div className="safety-grid">

          {safetyFeatures.map((feature) => {
            const Icon = feature.icon;
            const content = feature[lang];

            return (
              <article
                key={feature.en.title}
                className="safety-item"
              >

                <div className="safety-icon">
                  <Icon
                    size={26}
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <h3>{content.title}</h3>
                  <p>{content.description}</p>
                </div>

              </article>
            );
          })}

        </div>

      </section>


      {/* Important Notice */}

      <aside className="home-notice">

        <Info
          size={22}
          aria-hidden="true"
        />

        <div>
          <h3>
            {isBangla
              ? "গুরুত্বপূর্ণ তথ্য"
              : "Important Information"}
          </h3>

          <p>
            {isBangla
              ? "অভয় একটি জরুরি সেবা তথ্য প্ল্যাটফর্ম। তথ্য যাচাই করা হলেও তা সেবার বর্তমান প্রাপ্যতা নিশ্চিত করে না।"
              : "Abhoy is an emergency assistance information platform. Information verification does not guarantee current service availability."}
          </p>
        </div>

      </aside>

    </div>
  );
}
