# ABHOY - Software Requirements Specification

Document Version: 1.0 Draft
Date: December 5, 2026
Target Release: Application Version 1.0
Status: Proposed requirements

## 1. Introduction

### 1.1 Purpose

This document defines the functional, non-functional,
security, privacy, and operational requirements
for the Abhoy emergency assistance platform.

### 1.2 Scope

Abhoy is a mobile-first, location-aware emergency
assistance web application and Progressive Web App
designed initially for Dhaka, Bangladesh.

The application will facilitate emergency information
discovery, communication, and location-based services.

Abhoy is not an operational emergency dispatch system
or a replacement for official emergency services.

## 2. User Roles

### 2.1 Guest User

- Access emergency hotline information.
- Search for hospitals and ambulance providers.
- View maps and estimated travel times.
- Initiate direct phone calls.
- Share location with trusted contacts.
- Access previously cached public emergency information.
- Report incorrect directory information.

### 2.2 Registered User

- Access all guest functionality.
- Manage saved emergency contacts.
- Manage account and language preferences.

### 2.3 Administrator

- Manage hospital and ambulance provider records.
- Review and verify submitted information.
- Publish approved directory records.
- Review incorrect information reports.
- Maintain administrative audit records.

Provider and driver roles are reserved for Version 2.0.

## 3. Functional Requirements

FR-01: Emergency Hotline Directory
The system shall display officially sourced emergency
hotline information with direct calling functionality.

FR-02: Guest Access
The system shall allow access to essential emergency
features without mandatory registration.

FR-03: GPS Location Detection
The system shall request explicit permission before
accessing the user's device location.

FR-04: Manual Location Selection
The system shall provide manual area selection
when location permission is denied or unavailable.

FR-05: Hospital Discovery
The system shall allow users to discover listed
hospitals by location and available directory filters.

FR-06: Ambulance Discovery
The system shall allow users to discover listed
ambulance providers by location and service area.

FR-07: Interactive Map
The system shall display approved service locations
on an interactive map with appropriate attribution.

FR-08: Road Distance
The system shall calculate road distance using
an authorized routing service when available.

FR-09: Estimated Travel Time
The system shall display route-based travel estimates.
Estimates must not be represented as guaranteed
ambulance arrival times.

FR-10: Direct Calling
The system shall provide telephone links for approved
public contact numbers.

FR-11: Location Sharing
The system shall allow users to explicitly share
their selected location with trusted contacts.

FR-12: Information Verification
The system shall display relevant verification status,
information sources, and last verification dates.

FR-13: Administrative Dashboard
Authorized administrators shall be able to create,
update, verify, publish, and archive service records.

FR-14: PWA Installation
The application shall support installation on
compatible browsers and devices.

FR-15: Offline Emergency Information
The system shall provide previously cached approved
public emergency information with update timestamps.

FR-16: Bilingual Interface
The application shall support Bengali and English.

FR-17: Responsive Interface
The interface shall adapt to mobile, tablet,
and desktop screen sizes.

FR-18: User Authentication
The system should support secure account registration,
login, logout, and session management.

FR-19: Emergency Contacts
Registered users should be able to manage saved
emergency contacts.

FR-20: Incorrect Information Reporting
Users should be able to report incorrect service
directory information for administrative review.

FR-21: Theme Selection
The application should support light and dark themes.

FR-22: Low-Connectivity Mode
The system shall provide lightweight directory views
when map services are unavailable or connectivity is poor.

## 4. Non-Functional Requirements

NFR-01: Performance
Target initial page loading within three seconds
under documented device and network test conditions.

NFR-02: Security
Use HTTPS in production, secure authentication,
authorization, input validation, and rate limiting.

NFR-03: Privacy
Collect minimum necessary data and request explicit
consent before accessing or sharing user location.

NFR-04: Accessibility
Target WCAG 2.2 AA accessibility requirements.
Provide keyboard navigation, readable typography,
accessible labels, and sufficient color contrast.

NFR-05: Compatibility
Support documented modern mobile and desktop browsers.

NFR-06: Reliability
Handle unavailable APIs, denied permissions,
network failures, and missing data gracefully.

NFR-07: Maintainability
Maintain modular source code, documented APIs,
database migrations, and automated tests.

NFR-08: Usability
Essential emergency actions should be accessible
without unnecessary navigation or account creation.

NFR-09: Visual Design
Maintain a consistent design system, typography,
color palette, spacing, and reusable UI components.

NFR-10: Data Integrity
Validate service information and maintain its
verification status, source, and update timestamps.

NFR-11: Offline Safety
Clearly distinguish cached information from live data.

NFR-12: Testability
Each functional requirement shall have corresponding
acceptance criteria and documented test cases.

## 5. Business Rules

BR-01: Emergency information must be accessible
without mandatory authentication.

BR-02: Verification status must not imply
real-time availability or medical suitability.

BR-03: Estimated travel duration must not be
presented as a guaranteed response time.

BR-04: Only authorized administrators may publish
or modify approved public service records.

BR-05: Unknown information must be displayed as
unknown rather than inferred or fabricated.

BR-06: Synthetic records must be clearly identified
and separated from production records.

BR-07: Demo records must not initiate real calls
or emergency service requests.

BR-08: Location sharing requires an explicit
user-initiated action.

BR-09: Private location information and personal
contacts must not enter public offline caches.

BR-10: Live ambulance booking and dispatch are
outside Version 1.0 scope.

BR-11: Hospital proximity must not be interpreted
as clinical suitability.

BR-12: Provider availability must be confirmed
directly unless reliable live integration exists.

## 6. Acceptance Criteria

AC-01: A guest can access emergency hotlines
without logging in.

AC-02: When location permission is granted,
the system can use valid device coordinates.

AC-03: When location permission is denied,
manual location selection remains available.

AC-04: Users can view approved hospital and
ambulance directory results.

AC-05: A successful routing response displays
road distance and estimated travel duration.

AC-06: A routing failure displays an unavailable
status instead of an invented estimate.

AC-07: Location is shared only after the user
initiates and confirms the sharing action.

AC-08: Previously cached approved emergency
information remains accessible offline.

AC-09: Cached information displays its update date.

AC-10: The interface operates at documented
mobile, tablet, and desktop viewport sizes.

AC-11: Unauthorized users cannot modify
administrative service records.

AC-12: Synthetic records are identifiable and
cannot initiate real emergency service requests.

AC-13: The PWA passes installation tests on
supported devices.

AC-14: Essential workflows support Bengali
and English interfaces.

AC-15: Reported incorrect information is available
for authorized administrative review.

## 7. Error Handling

The application shall handle:

- Denied location permission
- Unavailable GPS coordinates
- Invalid search input
- Empty search results
- Routing service failure
- Map service failure
- Database connection failure
- Authentication failure
- Unauthorized administrative access
- Expired or outdated cached data
- Loss of network connectivity

Error messages shall be understandable,
non-technical where appropriate, and actionable.

## 8. Requirements Prioritization

Must Have:

FR-01 through FR-17 and FR-22.

Should Have:

FR-18 through FR-21.

Future Release:

- Provider onboarding
- Ambulance booking
- Live vehicle tracking
- Dynamic arrival estimates
- Provider availability management
- Live traffic integration

## 9. Dependencies

- Verified emergency service information
- Browser geolocation support
- Mapping and routing service availability
- External service usage permissions
- Database infrastructure
- Compatible PWA browsers
- Secure HTTPS hosting

## 10. Validation Status

Requirements are based on preliminary secondary
research and technical feasibility assessment.

Primary user validation is pending.
Individual provider verification is pending.

Requirements may be revised after user feedback
and implementation testing.
