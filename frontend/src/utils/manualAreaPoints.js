/** Public place reference points for DEVELOPMENT map display only.
 * Not user coordinates, official boundaries, address matches or provider locations.
 * Source: OpenStreetMap-based place pages listed below (reviewed 2026-12-11).
 * © OpenStreetMap contributors, https://www.openstreetmap.org/copyright
 */
const areaPoints = new Map([
  ["Dhanmondi", [23.7479, 90.3746, "https://mapcarta.com/27713626"]],
  ["Mirpur", [23.81236, 90.36409, "https://mapcarta.com/27739598"]],
  ["Mirpur 7", [23.81834, 90.36306, "https://mapcarta.com/N392523449"]],
  ["Uttara", [23.86933, 90.39269, "https://mapcarta.com/27739894"]],
  ["Banani", [23.79032, 90.4077, "https://mapcarta.com/N5166963838"]],
  ["Gulshan", [23.79218, 90.41555, "https://mapcarta.com/N9439896189"]],
  ["Mohammadpur", [23.76367, 90.36324, "https://mapcarta.com/N4914582442"]],
  ["Badda", [23.78422, 90.43051, "https://mapcarta.com/14769940"]],
  ["Shahjadpur", [23.79191, 90.42428, "https://mapcarta.com/31153108"]],
  ["Mirpur 1", [23.80192, 90.35235, "https://mapcarta.com/N392523377"]],
  ["Mirpur 2", [23.80504, 90.35853, "https://mapcarta.com/N392523379"]],
  ["Mirpur 6", [23.81046, 90.36471, "https://mapcarta.com/W443173146"]],
  ["Mirpur 10", [23.81041, 90.37146, "https://mapcarta.com/N9036224435"]],
  ["Mirpur 11", [23.81793, 90.37214, "https://mapcarta.com/N4310456538"]],
  ["Mirpur 12", [23.82538, 90.36972, "https://mapcarta.com/N4423517137"]],
  ["Mirpur 13", [23.8064, 90.37765, "https://mapcarta.com/N392523363"]],
  ["Mirpur 14", [23.79884, 90.38471, "https://mapcarta.com/N9032323756"]],
]);

export function getManualAreaPoint(location) {
  if (location?.type !== "manual" || location.district !== "Dhaka") return null;
  const entry = areaPoints.get(location.area);
  return entry ? entry.slice(0, 2) : null;
}
