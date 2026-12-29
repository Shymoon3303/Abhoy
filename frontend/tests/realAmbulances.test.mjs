import test from "node:test";
import assert from "node:assert/strict";
import { realAmbulances, sortAmbulances, telLink } from "../src/data/realAmbulances.mjs";
import { getManualAreaPoint } from "../src/utils/manualAreaPoints.js";
const at = (area) => getManualAreaPoint({ type: "manual", district: "Dhaka", area });

test("dial links keep only digits and a leading plus", () => {
  assert.equal(telLink("+880 1713-377775"), "tel:+8801713377775");
  assert.equal(telLink("01714-090000"), "tel:01714090000");
});
test("every real service has an https source and a number", () => {
  for (const s of realAmbulances) { assert.match(s.source, /^https:/); assert.match(telLink(s.number), /^tel:\+?\d{10,14}$/); }
});
test("nearest service comes first", () => {
  assert.equal(sortAmbulances(at("Dhanmondi"))[0].id, "square");
  assert.equal(sortAmbulances(at("Gulshan"))[0].id, "evercare");
});
test("no distance is claimed without an area", () => assert.ok(sortAmbulances(null).every((s) => s.km === null)));
