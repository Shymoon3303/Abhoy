/**
 * ABHOY — Mock Location Dataset
 *
 * API Contract: v0.1
 *
 * Locations are derived from available mock
 * hospital and ambulance directory records.
 *
 * This dataset does not represent complete
 * administrative geography or real coverage.
 */

import { mockHospitals } from "./hospitals.js";
import { mockAmbulances } from "./ambulances.js";

const providers = [
  ...mockHospitals,
  ...mockAmbulances,
];

const uniqueLocations = new Map();

providers.forEach(({ district, area }) => {
  const key = JSON.stringify([district, area]);

  if (!uniqueLocations.has(key)) {
    uniqueLocations.set(key, {
      district,
      area,
    });
  }
});

export const mockLocations = [
  ...uniqueLocations.values(),
].sort(
  (a, b) =>
    a.district.localeCompare(b.district, "en") ||
    a.area.localeCompare(b.area, "en")
);