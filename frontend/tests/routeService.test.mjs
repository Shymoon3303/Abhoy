import test from "node:test";
import assert from "node:assert/strict";

import {
  getRouteOrigin,
  estimateRoute,
} from "../src/services/routeService.js";

const id = "00000000-0000-4000-8000-000000000001";

const coordinates = {
  kind: "coordinates",
  latitude: 23.81,
  longitude: 90.365,
};

const area = {
  kind: "area",
  district: "Dhaka",
  area: "Mirpur",
};

function result(origin, options = {}) {
  return {
    success: true,
    data: {
      provider_id: id,
      provider_type: "hospital",
      origin_kind: origin.kind,
      representative_area_point: origin.kind === "area",
      straight_line_distance_meters: 7407,
      road_route: {
        status: "unavailable",
        reason: "ROUTING_DISABLED",
        distance_meters: null,
        duration_seconds: null,
        geometry: null,
      },
      eta_type: "estimated_road_travel_time",
      live_traffic: false,
      dispatch_tracking: false,
      ...options,
    },
    meta: {
      data_mode: "demo",
      routing_mode: "osrm_demo",
    },
  };
}

function availableRoad() {
  return {
    status: "available",
    reason: null,
    distance_meters: 10704,
    duration_seconds: 909,
    geometry: {
      type: "LineString",
      coordinates: [
        [90.365, 23.81],
        [90.43, 23.78],
      ],
    },
  };
}

test("GPS origin preserves coordinates even with confirmed area", () => {
  assert.deepEqual(
    getRouteOrigin({
      type: "gps",
      latitude: 23.81,
      longitude: 90.365,
      confirmedDirectoryArea: "Mirpur",
    }),
    coordinates
  );
});

test("Map pin uses coordinates", () => {
  assert.deepEqual(
    getRouteOrigin({
      type: "map",
      latitude: 23.81,
      longitude: 90.365,
    }),
    coordinates
  );
});

test("Manual location uses representative area request", () => {
  assert.deepEqual(
    getRouteOrigin({
      type: "manual",
      district: "Dhaka",
      area: "Mirpur",
    }),
    area
  );
});

test("Missing and unsupported coordinates are rejected", () => {
  assert.equal(getRouteOrigin(null), null);

  assert.equal(
    getRouteOrigin({
      type: "gps",
      latitude: 50,
      longitude: 90,
    }),
    null
  );
});

test("GPS request cannot authorize external demo routing", async () => {
  const data = await estimateRoute(
    coordinates, "hospital", id, true,
    async (url, init) => {
      const body = JSON.parse(init.body);

      assert.equal(body.allow_external_demo_routing, false);
      assert.equal(init.method, "POST");
      assert.equal(init.cache, "no-store");
      assert.equal(init.credentials, "omit");

      return Response.json(result(coordinates));
    }
  );

  assert.equal(data.straight_line_distance_meters, 7407);
  assert.equal(data.road_route.duration_seconds, null);
});

test("Manual routing does not obtain automatic consent", async () => {
  await estimateRoute(
    area, "hospital", id, false,
    async (url, init) => {
      assert.equal(
        JSON.parse(init.body).allow_external_demo_routing,
        false
      );

      return Response.json(result(area));
    }
  );
});

test("Authorized synthetic road estimate is accepted", async () => {
  const data = await estimateRoute(
    area, "hospital", id, true,
    async (url, init) => {
      assert.equal(
        JSON.parse(init.body).allow_external_demo_routing,
        true
      );

      return Response.json(result(area, {
        road_route: availableRoad(),
      }));
    }
  );

  assert.equal(data.road_route.distance_meters, 10704);
  assert.equal(data.road_route.duration_seconds, 909);
});

test("Unexpected GPS road estimate is rejected", async () => {
  await assert.rejects(
    estimateRoute(
      coordinates, "hospital", id, true,
      async () => Response.json(result(coordinates, {
        road_route: availableRoad(),
      }))
    ),
    /INVALID_RESPONSE/
  );
});

test("Invalid geometry and dispatch predictions are rejected", async () => {
  const road = availableRoad();
  road.geometry.coordinates = [[900, 23], [90, 24]];

  await assert.rejects(
    estimateRoute(
      area, "hospital", id, true,
      async () => Response.json(result(area, {
        road_route: road,
      }))
    ),
    /INVALID_RESPONSE/
  );

  await assert.rejects(
    estimateRoute(
      area, "hospital", id, true,
      async () => Response.json(result(area, {
        dispatch_tracking: true,
      }))
    ),
    /INVALID_RESPONSE/
  );
});

test("Public responses and database failures are rejected", async () => {
  const body = result(area);
  body.meta.data_mode = "public";

  await assert.rejects(
    estimateRoute(
      area, "hospital", id, false,
      async () => Response.json(body)
    ),
    /INVALID_RESPONSE/
  );

  await assert.rejects(
    estimateRoute(
      area, "hospital", id, false,
      async () => new Response(null, { status: 503 })
    ),
    /SERVICE_UNAVAILABLE/
  );
});
