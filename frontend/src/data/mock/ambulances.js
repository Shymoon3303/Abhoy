/**
 * ABHOY — Mock Ambulance Dataset
 *
 * API Contract: v0.1
 * Purpose: Frontend development and testing.
 *
 * All records are synthetic.
 * Operational calling and dispatch are prohibited.
 */

const demoDefaults = {
  district: "Dhaka",
  latitude: null,
  longitude: null,
  service_area: "Synthetic service area",
  service_capabilities: null,
  public_phone: null,
  verification_status: "PENDING_VERIFICATION",
  last_verified_at: null,
  source_url: null,
  is_demo: true,
  calling_enabled: false,
};

export const mockAmbulances = [
  {
    ...demoDefaults,
    id: "00000000-0000-4000-8000-000000000201",
    name_en: "Demo Ambulance 01",
    name_bn: "ডেমো অ্যাম্বুলেন্স ০১",
    address: "Synthetic address — Mirpur",
    area: "Mirpur",
  },
  {
    ...demoDefaults,
    id: "00000000-0000-4000-8000-000000000202",
    name_en: "Demo Ambulance 02",
    name_bn: "ডেমো অ্যাম্বুলেন্স ০২",
    address: "Synthetic address — Dhanmondi",
    area: "Dhanmondi",
  },
  {
    ...demoDefaults,
    id: "00000000-0000-4000-8000-000000000203",
    name_en: "Demo Ambulance 03",
    name_bn: "ডেমো অ্যাম্বুলেন্স ০৩",
    address: "Synthetic address — Uttara",
    area: "Uttara",
  },
  {
    ...demoDefaults,
    id: "00000000-0000-4000-8000-000000000204",
    name_en: "Demo Ambulance 04",
    name_bn: "ডেমো অ্যাম্বুলেন্স ০৪",
    address: "Synthetic address — Mohammadpur",
    area: "Mohammadpur",
  },
  {
    ...demoDefaults,
    id: "00000000-0000-4000-8000-000000000205",
    name_en: "Demo Ambulance 05",
    name_bn: "ডেমো অ্যাম্বুলেন্স ০৫",
    address: "Synthetic address — Gulshan",
    area: "Gulshan",
  },
  {
    ...demoDefaults,
    id: "00000000-0000-4000-8000-000000000206",
    name_en: "Demo Ambulance 06",
    name_bn: "ডেমো অ্যাম্বুলেন্স ০৬",
    address: "Synthetic address — Mirpur",
    area: "Mirpur",
  },
];