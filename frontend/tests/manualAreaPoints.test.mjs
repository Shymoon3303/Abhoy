import test from "node:test";
import assert from "node:assert/strict";
import { getManualAreaPoint } from "../src/utils/manualAreaPoints.js";
import { getLocationPoint, isPreviewPoint } from "../src/utils/mapLocation.js";

const expected = [
  [
    "Mirpur 1",
    [
      23.80192,
      90.35235
    ]
  ],
  [
    "Mirpur 2",
    [
      23.80504,
      90.35853
    ]
  ],
  [
    "Mirpur 6",
    [
      23.81046,
      90.36471
    ]
  ],
  [
    "Mirpur 10",
    [
      23.81041,
      90.37146
    ]
  ],
  [
    "Mirpur 11",
    [
      23.81793,
      90.37214
    ]
  ],
  [
    "Mirpur 12",
    [
      23.82538,
      90.36972
    ]
  ],
  [
    "Mirpur 13",
    [
      23.8064,
      90.37765
    ]
  ],
  [
    "Mirpur 14",
    [
      23.79884,
      90.38471
    ]
  ]
];
for (const [area, point] of expected) {
  test(`manual ${area} has its own sourced map reference`, () => {
    const location = {type: "manual", district: "Dhaka", area};
    assert.deepEqual(getManualAreaPoint(location), point);
    assert.equal(isPreviewPoint(point), true);
    assert.equal(getLocationPoint(location), null);
    assert.equal(location.latitude, undefined);
  });
}
