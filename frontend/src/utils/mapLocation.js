/** Development preview bounds, not verified administrative boundaries. */
export const DHAKA_CENTER = [23.78, 90.40];
export const PREVIEW_BOUNDS = [[23.60, 90.22], [24.02, 90.58]];

export function isPreviewPoint(point) {
  if (!Array.isArray(point) || point.length !== 2 || !point.every(Number.isFinite)) return false;
  const [lat, lng] = point;
  return lat >= PREVIEW_BOUNDS[0][0] && lat <= PREVIEW_BOUNDS[1][0] && lng >= PREVIEW_BOUNDS[0][1] && lng <= PREVIEW_BOUNDS[1][1];
}

/** Only real GPS coordinates or a user-confirmed pin; manual areas have no verified geometry. */
export function getLocationPoint(location) {
  if (!location || !["gps", "map"].includes(location.type)) return null;
  const point = [location.latitude, location.longitude];
  return isPreviewPoint(point) ? point : null;
}

/** A selected pin has coordinates only. Do not attach an unverified area. */
export function createMapLocation(point) {
  if (!isPreviewPoint(point)) return null;
  const [latitude, longitude] = point;
  return { type: "map", area: null, latitude, longitude };
}
