import test from "node:test";
import assert from "node:assert/strict";

import {
  dismissGpsArea,
  resolveDirectoryArea
} from "../src/utils/directoryLocation.js";

test("Rejecting area preserves coordinates and disables area filtering", () => {
  const original = {
    type: "gps",
    latitude: 23.78,
    longitude: 90.40,
    accuracy: 25,
    locality: "Gulshan",
    city: "Dhaka",
    countryCode: "BD",
    label: "Gulshan, Dhaka, Bangladesh",
    confirmedDirectoryArea: "Gulshan"
  };

  const result = dismissGpsArea(original);

  assert.equal(result.latitude, original.latitude);
  assert.equal(result.longitude, original.longitude);
  assert.equal(result.accuracy, original.accuracy);
  assert.equal(result.locality, "");
  assert.equal(result.label, "");
  assert.equal(result.confirmedDirectoryArea, null);

  const match = resolveDirectoryArea(result, [
    { district: "Dhaka", area: "Gulshan" }
  ]);

  assert.equal(match.area, "");
  assert.equal(original.locality, "Gulshan");
});

test("Rejecting GPS area does not modify manual selection", () => {
  const location = {
    type: "manual",
    district: "Dhaka",
    area: "Mirpur"
  };

  assert.deepEqual(dismissGpsArea(location), location);
});
