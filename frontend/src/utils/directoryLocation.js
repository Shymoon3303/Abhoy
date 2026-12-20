/** Exact matching only. GPS locality requires explicit user confirmation.
 * Never infer a parent area, district from a city fallback, or nearest provider.
 */
function normalize(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function findArea(district, area, supportedLocations) {
  if (normalize(district) !== "dhaka" || !normalize(area)) return undefined;
  return supportedLocations.find(
    (item) => normalize(item.district) === "dhaka" &&
      normalize(item.area) === normalize(area)
  );
}

export function resolveDirectoryArea(location, supportedLocations) {
  if (!location) return { status: "none", area: "" };

  if (location.type === "gps") {
    // Only the returned locality is a candidate; never parse the display label.
    const match = normalize(location.countryCode) === "bd"
      ? findArea(location.city, location.locality, supportedLocations)
      : undefined;
    if (!match) return { status: "gps", area: "" };
    if (normalize(location.confirmedDirectoryArea) === normalize(match.area)) {
      return { status: "matched", area: match.area };
    }
    return { status: "gps_candidate", area: "", candidateArea: match.area };
  }

  // Map pins have no verified area; never apply an inferred or stale filter.
  if (location.type !== "manual") return { status: "unsupported", area: "" };
  const match = findArea(location.district ?? location.city, location.area, supportedLocations);
  return match
    ? { status: "matched", area: match.area }
    : { status: "unsupported", area: "" };
}

export function confirmDirectoryArea(location, supportedLocations) {
  const match = resolveDirectoryArea(location, supportedLocations);
  if (match.status !== "gps_candidate") return location;
  return { ...location, confirmedDirectoryArea: match.candidateArea };
}

// Reject an inaccurate locality without discarding GPS coordinates.
export function dismissGpsArea(location) {
  if (location?.type !== "gps") return location;

  return {
    ...location,
    locality: "",
    label: "",
    confirmedDirectoryArea: null,
  };
}
