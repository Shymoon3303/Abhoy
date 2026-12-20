import { getLocationPoint } from "../utils/mapLocation.js";

const ROUTE_URL =
  "http://127.0.0.1:5000/api/routes/estimate";

export function getRouteOrigin(location) {
  if (!location) return null;

  if (location.type === "manual") {
    const district = location.district ?? location.city;
    if (!district || !location.area) return null;

    return {
      kind: "area",
      district,
      area: location.area,
    };
  }

  const point = getLocationPoint(location);

  if (!point) return null;

  return {
    kind: "coordinates",
    latitude: point[0],
    longitude: point[1],
  };
}

function validNumber(value) {
  return Number.isFinite(value) && value >= 0;
}

function validGeometry(geometry) {
  return (
    geometry?.type === "LineString" &&
    Array.isArray(geometry.coordinates) &&
    geometry.coordinates.length >= 2 &&
    geometry.coordinates.length <= 10000 &&
    geometry.coordinates.every(
      (point) =>
        Array.isArray(point) &&
        point.length === 2 &&
        point.every(Number.isFinite) &&
        Math.abs(point[0]) <= 180 &&
        Math.abs(point[1]) <= 90
    )
  );
}

export async function estimateRoute(
  origin,
  providerType,
  providerId,
  allowExternal = false,
  fetchImpl = globalThis.fetch
) {
  if (!origin) {
    throw new Error("ORIGIN_REQUIRED");
  }

  if (!["hospital", "ambulance"].includes(providerType)) {
    throw new Error("INVALID_REQUEST");
  }

  const externalAllowed =
    origin.kind === "area" && allowExternal === true;

  const response = await fetchImpl(ROUTE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      origin,
      provider_type: providerType,
      provider_id: providerId,
      allow_external_demo_routing: externalAllowed,
    }),
    credentials: "omit",
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(12000),
  });

  if (!response.ok) {
    throw new Error(
      response.status === 404
        ? "LOCATION_UNAVAILABLE"
        : "SERVICE_UNAVAILABLE"
    );
  }

  const body = await response.json();
  const data = body.data;

  if (
    body.success !== true ||
    body.meta?.data_mode !== "demo" ||
    !data ||
    data.provider_id !== providerId ||
    data.provider_type !== providerType ||
    data.origin_kind !== origin.kind ||
    data.representative_area_point !== (origin.kind === "area") ||
    !validNumber(data.straight_line_distance_meters) ||
    data.eta_type !== "estimated_road_travel_time" ||
    data.live_traffic !== false ||
    data.dispatch_tracking !== false
  ) {
    throw new Error("INVALID_RESPONSE");
  }

  const road = data.road_route;

  if (
    road?.status === "available" &&
    externalAllowed &&
    body.meta?.routing_mode === "osrm_demo" &&
    validNumber(road.distance_meters) &&
    validNumber(road.duration_seconds) &&
    validGeometry(road.geometry)
  ) {
    return data;
  }

  if (
    road?.status === "unavailable" &&
    road.distance_meters === null &&
    road.duration_seconds === null &&
    road.geometry === null
  ) {
    return data;
  }

  throw new Error("INVALID_RESPONSE");
}
