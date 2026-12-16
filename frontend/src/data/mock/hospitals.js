/**
 * ABHOY — Mock Hospital Dataset
 *
 * API Contract: v0.1
 * Purpose: Frontend development and testing.
 *
 * All records are synthetic and must never be
 * presented as operational emergency providers.
 */

const demoDefaults = {
  district: "Dhaka",
  latitude: null,
  longitude: null,
  hospital_type: "Demo facility",
  emergency_department: null,
  ambulance_service: null,
  public_phone: null,
  verification_status: "PENDING_VERIFICATION",
  last_verified_at: null,
  source_url: null,
  is_demo: true,
  calling_enabled: false,
};

export const mockHospitals = [
  {
    ...demoDefaults,
    id: "00000000-0000-4000-8000-000000000101",
    name_en: "Demo Hospital 01",
    name_bn: "ডেমো হাসপাতাল ০১",
    address: "Synthetic address — Dhanmondi",
    area: "Dhanmondi",
  },
  {
    ...demoDefaults,
    id: "00000000-0000-4000-8000-000000000102",
    name_en: "Demo Hospital 02",
    name_bn: "ডেমো হাসপাতাল ০২",
    address: "Synthetic address — Mirpur",
    area: "Mirpur",
  },
  {
    ...demoDefaults,
    id: "00000000-0000-4000-8000-000000000103",
    name_en: "Demo Hospital 03",
    name_bn: "ডেমো হাসপাতাল ০৩",
    address: "Synthetic address — Uttara",
    area: "Uttara",
  },
  {
    ...demoDefaults,
    id: "00000000-0000-4000-8000-000000000104",
    name_en: "Demo Hospital 04",
    name_bn: "ডেমো হাসপাতাল ০৪",
    address: "Synthetic address — Banani",
    area: "Banani",
  },
  {
    ...demoDefaults,
    id: "00000000-0000-4000-8000-000000000105",
    name_en: "Demo Hospital 05",
    name_bn: "ডেমো হাসপাতাল ০৫",
    address: "Synthetic address — Gulshan",
    area: "Gulshan",
  },
  {
    ...demoDefaults,
    id: "00000000-0000-4000-8000-000000000106",
    name_en: "Demo Hospital 06",
    name_bn: "ডেমো হাসপাতাল ০৬",
    address: "Synthetic address — Mohammadpur",
    area: "Mohammadpur",
  },
  {
    ...demoDefaults,
    id: "00000000-0000-4000-8000-000000000107",
    name_en: "Demo Hospital 07",
    name_bn: "ডেমো হাসপাতাল ০৭",
    address: "Synthetic address — Badda",
    area: "Badda",
  },
  {
    ...demoDefaults,
    id: "00000000-0000-4000-8000-000000000108",
    name_en: "Demo Hospital 08",
    name_bn: "ডেমো হাসপাতাল ০৮",
    address: "Synthetic address — Mirpur",
    area: "Mirpur",
  },
];