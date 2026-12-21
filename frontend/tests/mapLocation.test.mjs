import test from "node:test";
import assert from "node:assert/strict";
import { createMapLocation } from "../src/utils/mapLocation.js";
test("selected pin retains coordinates without a guessed area", () => {
  assert.deepEqual(createMapLocation([23.8, 90.4]), { type: "map", area: null, latitude: 23.8, longitude: 90.4 });
});
test("missing or invalid pin cannot be selected", () => {
  for (const point of [null, [NaN, 90.4], [23.8], [0, 0], [23.8, "90.4"]]) assert.equal(createMapLocation(point), null);
});
test("legacy area arguments cannot relabel a pin", () => {
  assert.equal(createMapLocation([23.8, 90.4], "Mirpur", [{en:"Mirpur"}]).area, null);
});

test("GPS and confirmed map pins show their own coordinates", async () => {
  const { getLocationPoint } = await import("../src/utils/mapLocation.js");
  assert.deepEqual(getLocationPoint({type:"gps",latitude:23.8,longitude:90.4}), [23.8,90.4]);
  assert.deepEqual(getLocationPoint({type:"map",latitude:23.81,longitude:90.41}), [23.81,90.41]);
});
test("manual areas, cleared location and invalid points never invent coordinates", async () => {
  const { getLocationPoint } = await import("../src/utils/mapLocation.js");
  for (const item of [null, {type:"manual",area:"Gulshan"}, {type:"manual",latitude:23.8,longitude:90.4}, {type:"gps",latitude:0,longitude:0}, {type:"gps",latitude:null,longitude:90.4}]) assert.equal(getLocationPoint(item), null);
});

test("manual area previews use sourced reference points without altering precise coordinates", async () => {
  const { getManualAreaPoint } = await import("../src/utils/manualAreaPoints.js");
  const { getLocationPoint } = await import("../src/utils/mapLocation.js");
  const manual = {type:"manual", district:"Dhaka", area:"Mirpur 7"};
  assert.deepEqual(getManualAreaPoint(manual), [23.81834, 90.36306]);
  assert.equal(getLocationPoint(manual), null);
  assert.equal(manual.latitude, undefined);
});
test("unsupported manual areas do not reuse GPS or guess a parent area", async () => {
  const { getManualAreaPoint } = await import("../src/utils/manualAreaPoints.js");
  for (const item of [null, {type:"manual",district:"Dhaka",area:"Mirpur 77"}, {type:"manual",district:"Khulna",area:"Mirpur 7"}, {type:"gps",district:"Dhaka",area:"Mirpur 7"}]) assert.equal(getManualAreaPoint(item), null);
});
