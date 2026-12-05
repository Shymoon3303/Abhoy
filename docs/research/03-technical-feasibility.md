# ABHOY - Technical Feasibility Analysis

Date: December 5, 2026
Status: Preliminary feasibility assessment

## 1. Objective

Evaluate the technical feasibility of Abhoy using
free and open-source development technologies.

## 2. Development Environment

- Windows
- Intel Core i3-1215U
- 8 GB RAM
- Visual Studio Code
- Git and GitHub

The initial development environment will avoid
unnecessary virtualization and heavyweight tools.

## 3. Proposed Technology Stack

Frontend:
- React.js
- Vite
- Custom CSS
- Lucide React
- Noto Sans Bengali
- Inter

Backend:
- Node.js
- Express.js
- REST API

Database:
- PostgreSQL

Location and Mapping:
- Browser Geolocation API
- Leaflet
- OpenStreetMap
- OSRM Routing API

Progressive Web Application:
- vite-plugin-pwa
- Web App Manifest
- Service Worker
- Cache Storage

Testing:
- Vitest
- Supertest

## 4. Location-Based Services

The application will request explicit location permission.

If location access is denied or unavailable,
users may manually select their area.

Location accuracy may vary depending on the device
and environmental conditions.

HTTPS is required for production geolocation access.

## 5. Map and Routing Integration

Leaflet will render interactive maps.

OpenStreetMap will provide map data.

A routing service such as OSRM will calculate
road distance and estimated travel duration.

Public demo routing services will be restricted
to permitted development and prototype usage.

Production routing infrastructure must be evaluated
before operational release.

## 6. Estimated Travel Time

Version 1.0 will provide route-based travel estimates.

The estimated duration does not include guaranteed
ambulance dispatch time, live traffic conditions,
provider acceptance, or emergency response delays.

If routing fails, the application must display
that travel time is unavailable.

The system must not generate misleading estimates.

## 7. Progressive Web App

Abhoy will support installation on compatible devices.

A service worker will cache the application shell
and approved public emergency information.

Offline functionality will include previously cached
emergency contact information and service directories.

Cached information must display its last update time.

Private location data and medical information
must not be stored in the offline cache.

Live routing, booking, and tracking require connectivity.

## 8. Map Usage Restrictions

OpenStreetMap attribution must be displayed.

Standard OpenStreetMap tiles must not be bulk downloaded
or prefetched for offline map functionality.

All external service usage policies must be followed.

## 9. Security and Privacy

- Explicit geolocation consent
- HTTPS
- Environment-based secret management
- Secure administrative authentication
- Role-based access control
- Input validation
- API rate limiting
- Minimal personal data collection
- No sensitive data in Git history
- No logging of precise user location by default

## 10. Technical Risks

- Unavailable external routing services
- Inaccurate device location
- Outdated emergency service information
- Browser compatibility limitations
- Limited free hosting resources
- External API usage restrictions
- Lack of verified live provider availability

## 11. Risk Mitigation

- Provide manual location selection.
- Provide graceful error handling.
- Display information verification dates.
- Use clearly labeled synthetic development data.
- Provide lightweight list-based service discovery.
- Provide offline access to approved public information.
- Review external service policies before deployment.
- Perform responsive and cross-browser testing.

## 12. Official Technical References

MDN Geolocation API:
https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API

OpenStreetMap Tile Usage Policy:
https://operations.osmfoundation.org/policies/tiles/

OpenStreetMap Nominatim Usage Policy:
https://operations.osmfoundation.org/policies/nominatim/

OSRM:
https://github.com/Project-OSRM/osrm-backend

OSRM Demo Server:
https://github.com/Project-OSRM/osrm-backend/wiki/Demo-server

Vite PWA Plugin:
https://vite-pwa-org.netlify.app/

Leaflet:
https://leafletjs.com/

## 13. Feasibility Conclusion

The proposed Version 1.0 is technically feasible
as a free-resource software prototype.

Actual implementation, device compatibility,
performance, and deployment feasibility must
be verified through testing.

Operational emergency dispatch requires additional
infrastructure and verified provider partnerships.

This assessment does not establish production readiness.
