# ABHOY - Routing API Contract

- Version: 0.1
- Status: Implemented backend development prototype
- Team review: Pending

## Endpoint

POST /api/routes/estimate

Content-Type: application/json

## Supported Origin Types

### Coordinates

{
  "origin": {
    "kind": "coordinates",
    "latitude": 23.81,
    "longitude": 90.365
  },
  "provider_type": "hospital",
  "provider_id": "VALID_PROVIDER_UUID"
}

Precise coordinates are processed locally by the backend.
They are not transmitted to the external OSRM demo server.

### Directory-Supported Area

{
  "origin": {
    "kind": "area",
    "district": "Dhaka",
    "area": "Mirpur"
  },
  "provider_type": "hospital",
  "provider_id": "VALID_PROVIDER_UUID",
  "allow_external_demo_routing": true
}

The origin is a representative provider coordinate
within the selected directory-supported area.

It is not the user's precise location or an official
geographic area center.

## Provider Types

- hospital
- ambulance

Provider identifiers must be valid UUIDs.
Destination coordinates are retrieved from restricted
database views rather than supplied by the client.

## Response Fields

| Field | Meaning |
|---|---|
| provider_id | Selected provider UUID |
| provider_type | Hospital or ambulance |
| origin_kind | Coordinates or area |
| representative_area_point | Whether origin is approximate |
| straight_line_distance_meters | Locally calculated distance |
| road_route.status | available or unavailable |
| road_route.reason | Unavailability reason or null |
| road_route.distance_meters | Estimated road distance or null |
| road_route.duration_seconds | Estimated driving duration or null |
| road_route.geometry | GeoJSON LineString or null |
| eta_type | estimated_road_travel_time |
| live_traffic | false |
| dispatch_tracking | false |

## Routing Configuration

ROUTING_MODE=disabled

External demo routing may be explicitly enabled using
ROUTING_MODE=osrm_demo in non-production demo mode.

The public demo adapter must not receive precise user GPS.
External routing is rate-limited per backend process.
The demo configuration is not suitable for production use.

## Safety and Privacy

- No fabricated road distances or travel estimates.
- No precise GPS persistence or application-level logging.
- No external demo requests using coordinate-based origins.
- External demo service requests may be logged by its operator.
- Missing road route fields must be shown as unavailable.
- Travel estimates do not represent ambulance arrival times.
- Provider selection does not confirm medical suitability.
- Frontend must provide OpenStreetMap attribution and a map
  correction link when displaying externally sourced routes.

## Verified Live Demonstration

Origin: Representative Mirpur demo point.
Destination: Badda synthetic hospital.

Straight-line distance: 7407 meters.
Road distance: 10704 meters.
Estimated travel duration: 909 seconds.
Route geometry: GeoJSON LineString, 31 coordinate points.

These measurements describe one synthetic test route.
They are not guaranteed travel times or operational data.

## HTTP Status Codes

- 200: Successful distance estimation, including partial results
  when road routing is unavailable.
- 400: Invalid request.
- 404: Provider or origin location unavailable.
- 500: Unexpected internal error.
- 503: Required database service unavailable.

## References

- https://project-osrm.org/docs/
- https://github.com/Project-OSRM/osrm-backend/wiki/Demo-server
- https://routing.openstreetmap.de/about.html
