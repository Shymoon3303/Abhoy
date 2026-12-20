/**
 * ABHOY - Directory Service
 *
 * Supports synthetic mock data and local demo HTTP API.
 * No automatic fallback from API to mock data.
 */

import * as mockService from "./mockService.js";
import * as httpService from "./httpService.js";

export const DIRECTORY_DATA_SOURCE =
  import.meta.env?.VITE_DIRECTORY_SOURCE ?? "mock";

if (!["mock", "api"].includes(DIRECTORY_DATA_SOURCE)) {
  throw new Error("Invalid directory data source.");
}

const activeService =
  DIRECTORY_DATA_SOURCE === "api"
    ? httpService
    : mockService;

export function getHospitals(params = {}) {
  return activeService.getHospitals(params);
}

export function getHospitalById(id, params = {}) {
  return activeService.getHospitalById(id, params);
}

export function getAmbulances(params = {}) {
  return activeService.getAmbulances(params);
}

export function getAmbulanceById(id, params = {}) {
  return activeService.getAmbulanceById(id, params);
}

export function getHotlines(params = {}) {
  return activeService.getHotlines(params);
}

export function getLocations(params = {}) {
  return activeService.getLocations(params);
}
