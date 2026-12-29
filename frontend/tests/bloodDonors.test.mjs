import test from "node:test";
import assert from "node:assert/strict";
import { BLOOD_GROUPS, demoDonors, findDonors, requestText } from "../src/data/demo/bloodDonors.mjs";

test("demo donors hold no name or contact field", () => {
  for (const d of demoDonors) assert.deepEqual(Object.keys(d).sort(), ["area", "available", "group", "id", "number"]);
});
test("O- patients only see O- donors", () => {
  const found = findDonors({ group: "O-" });
  assert.ok(found.length && found.every((d) => d.group === "O-"));
});
test("AB+ patients can match every group, exact group first", () => {
  const found = findDonors({ group: "AB+" });
  assert.equal(new Set(found.map((d) => d.group)).size, BLOOD_GROUPS.length);
  assert.equal(found[0].group, "AB+");
});
test("Rh-negative patients never match Rh-positive donors", () => {
  for (const group of BLOOD_GROUPS.filter((g) => g.endsWith("-")))
    assert.ok(findDonors({ group }).every((d) => d.group.endsWith("-")));
});
test("area filter and unknown group", () => {
  assert.ok(findDonors({ area: "Mirpur" }).every((d) => d.area === "Mirpur"));
  assert.deepEqual(findDonors({ group: "X" }), []);
});
test("request text carries the entered details", () => {
  assert.match(requestText({ group: "B+", bags: 2, hospital: " Demo Hospital " }, false), /B\+.*2.*hospital: Demo Hospital\./);
});
