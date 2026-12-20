import test from "node:test";
import assert from "node:assert/strict";
import { resolveDirectoryArea, confirmDirectoryArea } from "../src/utils/directoryLocation.js";

const locations = [
  { district: "Dhaka", area: "Mirpur" },
  { district: "Dhaka", area: "Banani" },
];
const manual = (area, district = "Dhaka") => ({ type: "manual", district, area });

test("exact supported manual area", () => {
  assert.deepEqual(resolveDirectoryArea(manual("Mirpur"), locations), { status: "matched", area: "Mirpur" });
});
test("case-insensitive exact match", () => {
  assert.deepEqual(resolveDirectoryArea(manual("  mirpur  ", "DHAKA"), locations), { status: "matched", area: "Mirpur" });
});
test("no guessed parent area", () => {
  assert.deepEqual(resolveDirectoryArea(manual("Mirpur 10"), locations), { status: "unsupported", area: "" });
});
test("GPS not automatically mapped", () => {
  assert.deepEqual(resolveDirectoryArea({ type: "gps", locality: "Mirpur", city: "Dhaka" }, locations), { status: "gps", area: "" });
});
test("outside pilot district", () => {
  assert.deepEqual(resolveDirectoryArea(manual("Mirpur", "Other"), locations), { status: "unsupported", area: "" });
});
test("cleared location", () => {
  assert.deepEqual(resolveDirectoryArea(null, locations), { status: "none", area: "" });
});
test("empty directory", () => {
  assert.deepEqual(resolveDirectoryArea(manual("Mirpur"), []), { status: "unsupported", area: "" });
});

const gps = (locality = "Mirpur", city = "Dhaka", countryCode = "BD") => ({ type: "gps", locality, city, countryCode });
test("exact GPS locality is candidate until confirmed", () => {
  assert.deepEqual(resolveDirectoryArea(gps(), locations), { status: "gps_candidate", area: "", candidateArea: "Mirpur" });
});
test("confirmed GPS area matches across directories without mutating original", () => {
  const original = gps(" mirpur ");
  const confirmed = confirmDirectoryArea(original, locations);
  assert.equal(original.confirmedDirectoryArea, undefined);
  assert.deepEqual(resolveDirectoryArea(confirmed, locations), { status: "matched", area: "Mirpur" });
});
test("no parent-area inference for GPS", () => {
  assert.deepEqual(resolveDirectoryArea(gps("Mirpur 10"), locations), { status: "gps", area: "" });
});
test("GPS outside Dhaka or Bangladesh cannot match", () => {
  assert.equal(resolveDirectoryArea(gps("Mirpur", "Other"), locations).area, "");
  assert.equal(resolveDirectoryArea(gps("Mirpur", "Dhaka", "XX"), locations).area, "");
});
test("no city or display-label fallback", () => {
  assert.equal(resolveDirectoryArea({ ...gps(""), label: "Mirpur, Dhaka, Bangladesh" }, locations).area, "");
});
test("confirmation cannot authorize a different locality or missing directory area", () => {
  const confirmed = confirmDirectoryArea(gps(), locations);
  assert.equal(resolveDirectoryArea({ ...confirmed, locality: "Banani" }, locations).area, "");
  assert.equal(resolveDirectoryArea(confirmed, []).area, "");
});
test("unsupported GPS cannot be confirmed", () => {
  const original = gps("Unknown");
  assert.equal(confirmDirectoryArea(original, locations), original);
});

test("map pins never apply an area filter, including legacy mislabeled pins", () => {
  for (const area of [null, "Mirpur", "Mirpur 10"]) assert.deepEqual(resolveDirectoryArea({type:"map", district:"Dhaka", area, latitude:23.8, longitude:90.4}, locations), {status:"unsupported", area:""});
});
