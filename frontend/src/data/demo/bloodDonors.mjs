// Synthetic donors only. Never add real people, phone numbers or an imported list here:
// this file is public in the repository and in the built site.
export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

// Red-cell compatibility: patient group -> donor groups.
const DONORS_FOR = {
  "O-": ["O-"],
  "O+": ["O+", "O-"],
  "A-": ["A-", "O-"],
  "A+": ["A+", "A-", "O+", "O-"],
  "B-": ["B-", "O-"],
  "B+": ["B+", "B-", "O+", "O-"],
  "AB-": ["AB-", "A-", "B-", "O-"],
  "AB+": ["AB+", "AB-", "A+", "A-", "B+", "B-", "O+", "O-"],
};

const AREAS = ["Mirpur", "Gulshan", "Dhanmondi", "Uttara", "Banani", "Mohammadpur"];

export const demoDonors = Array.from({ length: 24 }, (_, i) => ({
  id: `demo-donor-${i + 1}`,
  number: String(i + 1).padStart(2, "0"),
  group: BLOOD_GROUPS[i % 8],
  area: AREAS[(i * 5 + Math.floor(i / 8)) % 6],
  available: i % 5 !== 3,
}));

export const donorAreas = [...AREAS].sort();

// Exact group first, then compatible groups; available donors first inside each.
export function findDonors({ group = "", area = "" } = {}, donors = demoDonors) {
  const groups = group ? DONORS_FOR[group] ?? [] : BLOOD_GROUPS;
  return donors
    .filter((d) => groups.includes(d.group) && (!area || d.area === area))
    .map((d) => ({ ...d, exact: d.group === group }))
    .sort((a, b) => b.exact - a.exact || b.available - a.available || a.number.localeCompare(b.number));
}

export function requestText({ group, bags, hospital }, bn) {
  const place = hospital.trim();
  return bn
    ? `জরুরি রক্ত প্রয়োজন। গ্রুপ: ${group}, পরিমাণ: ${bags} ব্যাগ, হাসপাতাল: ${place}। কেউ দিতে পারলে আমাকে জানান।`
    : `Urgent blood needed. Group: ${group}, bags: ${bags}, hospital: ${place}. Please contact me if you can donate.`;
}
