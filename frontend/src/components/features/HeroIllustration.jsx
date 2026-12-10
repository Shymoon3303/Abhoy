export default function HeroIllustration() {
  return (
    <svg
      className="hero-illustration"
      viewBox="0 0 500 320"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      {/* Map Background */}

      <rect
        x="20"
        y="20"
        width="460"
        height="280"
        rx="28"
        fill="#E0F2FE"
      />

      {/* Map Blocks */}

      <g fill="#C5E5F2">
        <rect x="38" y="38" width="125" height="104" rx="14" />
        <rect x="187" y="38" width="125" height="104" rx="14" />
        <rect x="337" y="38" width="125" height="104" rx="14" />

        <rect x="38" y="178" width="125" height="104" rx="14" />
        <rect x="187" y="178" width="125" height="104" rx="14" />
        <rect x="337" y="178" width="125" height="104" rx="14" />
      </g>

      {/* Roads */}

      <g
        stroke="#FFFFFF"
        strokeWidth="18"
        fill="none"
      >
        <path d="M175 25 V295" />
        <path d="M325 25 V295" />
        <path d="M25 160 H475" />
      </g>

      {/* Route */}

      <path
        d="M85 245 H175 V160 H325 V92 H407"
        stroke="#0891B2"
        strokeWidth="5"
        strokeDasharray="9 8"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* User Location */}

      <circle
        cx="85"
        cy="245"
        r="23"
        fill="#0891B2"
        opacity="0.2"
      />

      <circle
        cx="85"
        cy="245"
        r="10"
        fill="#075985"
        stroke="#FFFFFF"
        strokeWidth="4"
      />

      {/* Hospital */}

      <rect
        x="364"
        y="49"
        width="86"
        height="85"
        rx="16"
        fill="#FFFFFF"
      />

      <path
        d="M382 116 V68 H432 V116
           M376 116 H438
           M401 116 V101 H413 V116"
        stroke="#075985"
        strokeWidth="3"
        fill="none"
      />

      <path
        d="M397 83 H417 M407 73 V93"
        stroke="#0891B2"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Ambulance */}

      <rect
        x="338"
        y="200"
        width="113"
        height="70"
        rx="15"
        fill="#FFFFFF"
      />

      <path
        d="M350 218 H408 V226 H423
           L438 242 V252 H350Z"
        fill="#075985"
      />

      <path
        d="M412 230 H422 L431 241 H412Z"
        fill="#BAE6FD"
      />

      <circle
        cx="369"
        cy="253"
        r="9"
        fill="#0C354B"
        stroke="#FFFFFF"
        strokeWidth="2"
      />

      <circle
        cx="420"
        cy="253"
        r="9"
        fill="#0C354B"
        stroke="#FFFFFF"
        strokeWidth="2"
      />

      <path
        d="M366 235 H390 M378 223 V247"
        stroke="#FFFFFF"
        strokeWidth="5"
        strokeLinecap="round"
      />

      {/* Location Pin Shadow */}

      <ellipse
        cx="250"
        cy="208"
        rx="28"
        ry="8"
        fill="#075985"
        opacity="0.14"
      />

      {/* Main Location Pin */}

      <path
        d="M250 57
           C210 57 187 85 187 116
           C187 155 250 200 250 200
           C250 200 313 155 313 116
           C313 85 290 57 250 57Z"
        fill="#075985"
        stroke="#FFFFFF"
        strokeWidth="5"
      />

      <circle
        cx="250"
        cy="115"
        r="35"
        fill="#FFFFFF"
      />

      <path
        d="M232 115 H268 M250 97 V133"
        stroke="#0891B2"
        strokeWidth="10"
        strokeLinecap="round"
      />

      {/* Verification Symbol */}

      <circle
        cx="90"
        cy="85"
        r="29"
        fill="#FFFFFF"
      />

      <path
        d="M77 85 L86 94 L104 76"
        fill="none"
        stroke="#0891B2"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

    </svg>
  );
}