# ABHOY — Navigation Planning

**Version:** 1.0 (Draft)
**Phase:** 06 — UI/UX Design
**Prepared by:** Ayman Nehar Siddiqa Sayma
**Role:** Concept Planner, UI/UX Designer & Frontend Developer

## 1. Objective

Design a simple, consistent, and accessible
navigation system that allows users to find
emergency assistance with minimal interaction.

## 2. Desktop Navigation

The primary navigation bar will include:

- Abhoy logo
- Home
- Hospitals
- Ambulances
- Emergency Hotlines
- Language switcher
- Emergency call action

The navigation bar must remain accessible
without mandatory user authentication.

## 3. Mobile Navigation

The proposed mobile bottom navigation includes:

- Home
- Hospitals
- Ambulances
- Emergency Hotlines

Additional settings and optional features may
be accessed through a secondary menu.

The emergency call action and language switcher
will remain easily accessible.

## 4. Proposed Application Routes

| Screen | Proposed Route |
|---|---|
| Home | / |
| Emergency Hotlines | /hotlines |
| Location Selection | /location |
| Hospital Directory | /hospitals |
| Hospital Details | /hospitals/:id |
| Ambulance Directory | /ambulances |
| Ambulance Details | /ambulances/:id |
| Map and Directions | /directions |
| Admin Login | /admin/login |
| Admin Dashboard | /admin/dashboard |
| Report Information | /report |
| User Login | /login |
| User Registration | /register |
| Saved Contacts | /saved-contacts |

Routes are preliminary and may be refined
during frontend implementation.

Public login, registration, saved contacts,
and information reporting are optional scope.

## 5. Admin Navigation

The admin portal will use a separate navigation
structure containing:

- Dashboard
- Provider Management
- Hospital Management
- Ambulance Management
- Hotline Management
- Verification
- Publication Management
- Reports
- Logout

Administrative navigation requires authenticated
and authorized access enforced by the backend.

## 6. Navigation Behaviour

- Highlight the active navigation item.
- Maintain consistent navigation across screens.
- Preserve relevant search and filter selections.
- Provide clear back navigation.
- Avoid unnecessary page transitions.
- Support keyboard navigation.
- Provide accessible labels for icons.
- Maintain readable Bengali and English labels.

## 7. Emergency Navigation Rules

- Emergency hotlines must be easily accessible.
- Essential public services must not require login.
- Location permission must not block hotline access.
- Provide manual location selection when GPS fails.
- Maintain directory access when maps fail.
- Clearly indicate unavailable offline features.
- Verify official hotline information before
  enabling production calling actions.
- Disable calling actions for synthetic records.

## 8. Responsive Navigation

### Desktop
Horizontal navigation bar.

### Mobile
Compact header and bottom navigation.

### Tablet
Adaptive navigation based on available screen width.

Final breakpoints will be established during
responsive layout design.

## 9. Next Step

Mobile-first Layout Planning.

## 10. Document Status

Draft — Pending usability and design review.
