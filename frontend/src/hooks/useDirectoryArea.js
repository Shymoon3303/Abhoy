import { useEffect, useState } from "react";
import { getLocations } from "../services/directoryService.js";
import { resolveDirectoryArea } from "../utils/directoryLocation.js";

// Local filters may override the shared homepage selection without mutating it.
export default function useDirectoryArea(selectedLocation) {
  const [locationResult, setLocationResult] = useState(null);
  const [areaOverride, setAreaOverride] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadLocations() {
      try {
        const response = await getLocations();
        if (!response.success || !Array.isArray(response.data)) {
          throw new Error("Location request failed.");
        }
        if (active) {
          setLocationResult({
            locations: response.data.filter(
              (item) => typeof item.district === "string" &&
                item.district.trim().toLowerCase() === "dhaka"
            ),
            error: false,
          });
        }
      } catch {
        if (active) setLocationResult({ locations: [], error: true });
      }
    }
    loadLocations();
    return () => { active = false; };
  }, []);

  const locationsReady = locationResult !== null;
  const locations = locationResult?.locations ?? [];
  const locationError = locationResult?.error ?? false;
  const match = resolveDirectoryArea(selectedLocation, locations);
  const area = areaOverride ?? match.area;

  return {
    locations,
    locationsReady,
    locationError,
    area,
    setArea: setAreaOverride,
    match,
  };
}
