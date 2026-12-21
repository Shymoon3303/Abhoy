# ABHOY — Information Architecture

**Version:** 1.0 (Draft)
**Phase:** 06 — UI/UX Design
**Prepared by:** Ayman Nehar Siddiqa Sayma
**Role:** Concept Planner, UI/UX Designer & Frontend Developer

## 1. Objective

Organize Abhoy's screens, content, and features into
a clear and accessible structure.

Users should be able to find emergency assistance
quickly without unnecessary navigation.

## 2. Information Architecture Principles

- Emergency assistance comes first.
- Essential services require no registration.
- Maintain a simple navigation structure.
- Minimize the number of user interactions.
- Support Bengali and English.
- Prioritize mobile users.
- Maintain accessibility and consistency.

## 3. System Structure

The application consists of two main sections:

### 3.1 Public Website

- Home
  - Emergency Hotlines
  - Location Selection
    - Current Location
    - Manual Location
  - Hospital Directory
    - Hospital Details
    - Contact Information
    - Map and Directions
  - Ambulance Directory
    - Ambulance Details
    - Contact Information
    - Map and Directions
  - Optional User Features
    - Login and Registration
    - Saved Emergency Contacts
    - Report Incorrect Information

### 3.2 Admin Portal

- Admin Login
- Admin Dashboard
  - Provider Management
  - Hospital Management
  - Ambulance Management
  - Hotline Management
  - Information Verification
  - Publication Management
  - Report Management

Administrative access must be authorized.
Frontend visibility alone does not provide security.

## 4. Content Hierarchy

### Primary Information

- Emergency hotline numbers
- Hospital and ambulance discovery
- Direct call actions
- Location selection

### Secondary Information

- Provider details
- Service categories
- Verification status
- Source and verification date
- Road distance and estimated travel time

### Tertiary Information

- User preferences
- Language settings
- Theme settings
- Saved contacts
- Feedback and information reports

## 5. Global Interface Elements

- Header and branding
- Main navigation
- Emergency access button
- Language switcher
- Offline status indicator
- Footer

## 6. Accessibility and Safety

- Essential information must remain accessible
  without registration or location permission.
- Provide manual location selection as a fallback.
- Keep directory lists usable when maps fail.
- Display clear verification and freshness indicators.
- Distinguish estimated travel time from actual
  emergency response time.
- Display appropriate offline and error messages.
- Disable real calling actions for synthetic records.

## 7. Offline Information Structure

Previously cached public information may include:

- Verified emergency hotline information
- Hospital directory information
- Ambulance directory information
- Provider contact information
- Verification dates

Cached information must display freshness warnings.

Live routing, tracking, and private user information
are excluded from the public offline cache.

## 8. Expected Outcome

A structured, mobile-first application that enables
users to access emergency information efficiently.

## 9. Next Step

User Journey Mapping.

## 10. Document Status

Draft — Pending design review and approval.
