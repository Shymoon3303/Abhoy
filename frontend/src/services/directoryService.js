/**
 * ABHOY — Directory Service
 *
 * API Contract: v0.1
 * Current data source: Synthetic mock data.
 * Live backend integration is pending.
 */

import * as mockService from "./mockService.js";

export const DIRECTORY_DATA_SOURCE = "mock";

const activeService = mockService;

export function getHospitals(params = {}) {
  return activeService.getHospitals(params);
}

export function getHospitalById(id) {
  return activeService.getHospitalById(id);
}

export function getAmbulances(params = {}) {
  return activeService.getAmbulances(params);
}

export function getAmbulanceById(id) {
  return activeService.getAmbulanceById(id);
}

export function getHotlines() {
  return activeService.getHotlines();
}

export function getLocations() {
  return activeService.getLocations();
}