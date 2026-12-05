# ABHOY - Project Charter

## 1. Project Information

- Project Name: Abhoy
- Bengali Name: অভয়
- Tagline: বিপদে, আপনার পাশে।
- Project Type: Full-Stack Web Application and PWA
- Developer: Md. Tayamul Islam Shymoon
- Start Date: December 5, 2026
- Target Country: Bangladesh
- Initial Coverage: Dhaka
- Development Budget: Free and open-source resources
- Project Status: Initiated

## 2. Problem Statement

During emergencies, people may struggle to find nearby
ambulance services, hospitals, and reliable emergency
contact information quickly.

Scattered information, uncertain service availability,
and unfamiliar locations may cause unnecessary delays.

Abhoy aims to reduce these difficulties through a
centralized, accessible, location-aware platform.

## 3. Project Objectives

- Simplify access to emergency service information.
- Help users discover nearby hospitals and ambulance providers.
- Provide estimated road travel times.
- Enable quick communication with emergency services.
- Allow users to share their location with trusted contacts.
- Provide essential emergency information offline.
- Build a visually appealing and accessible user interface.
- Protect user privacy and sensitive location information.

## 4. Target Users

- General citizens
- Patients and caregivers
- Elderly individuals
- Students and travelers
- Ambulance service providers
- Hospital administrators

## 5. Version 1.0 - Core Features

- Mobile-first responsive web application
- Bengali and English language support
- Emergency hotline directory
- Location-based hospital discovery
- Ambulance service directory
- Interactive map
- Road distance calculation
- Estimated travel time
- Direct phone call functionality
- Emergency location sharing
- Administrative dashboard
- Provider verification status
- Progressive Web App installation
- Offline emergency information
- Light and dark mode

## 6. Version 2.0 - Advanced Features

- Ambulance provider registration
- Provider availability management
- Ambulance request and acceptance
- Request status tracking
- Real-time ambulance GPS tracking
- Dynamic ETA updates
- Emergency contact management
- User feedback and verification

## 7. Future Expansion

- Live traffic-aware ETA
- Hospital emergency facility availability
- Emergency service provider partnerships
- Provider analytics dashboard
- Nationwide expansion

## 8. Proposed Technology Stack

Frontend:
- React.js
- Vite
- CSS

Backend:
- Node.js
- Express.js

Database:
- PostgreSQL

Mapping and Routing:
- Leaflet
- OpenStreetMap
- OSRM or an equivalent routing service

PWA:
- Web App Manifest
- Service Worker
- Cache Storage

Testing:
- Vitest
- Supertest

Version Control:
- Git
- GitHub

The technology stack is provisional and may be refined
during requirements analysis.

## 9. UI and UX Requirements

- Modern and visually consistent design
- Mobile-first responsive layout
- Accessible Bengali and English typography
- Clear emergency call-to-action buttons
- Consistent colors, icons, and spacing
- High-contrast text
- Lightweight animations
- Optimized loading performance
- Accessible navigation
- Minimal interaction steps during emergencies

## 10. Security and Privacy Requirements

- Explicit consent before accessing user location
- HTTPS for production deployment
- Secure authentication and authorization
- Input validation
- API rate limiting
- Protection of sensitive personal information
- Environment-based secret management
- Minimal collection of personal data
- Secure database access
- No sensitive information in Git history
- No caching of private location or medical data

## 11. Safety Requirements

- Abhoy is not a replacement for official emergency services.
- Emergency service information must be verified.
- Unverified provider availability must not be presented as confirmed.
- Travel time estimates are not guaranteed arrival times.
- Offline information must display its last update time.
- Booking confirmation requires actual provider acceptance.
- Live emergency dispatch requires operational provider integration.
- Synthetic data must be clearly identified during development.

## 12. Project Constraints

- Limited development budget
- Solo development
- Maximum two hours of daily development during examinations
- Dependence on external mapping and routing services
- Limited access to verified real-time emergency service data
- Provider cooperation required for live dispatch

## 13. Success Criteria

- Users can easily discover emergency contact information.
- Users can search for nearby registered service locations.
- Users can view estimated travel times when routing is available.
- Essential cached emergency information works offline.
- The PWA can be installed on supported devices.
- The interface works across desktop and mobile screens.
- Critical application workflows pass documented tests.
- Security and privacy requirements are implemented and tested.
- Source code and documentation are maintained on GitHub.

## 14. Development Methodology

The project will follow an iterative and incremental
software development approach.

Each feature will include:

1. Requirements analysis
2. System design
3. Implementation
4. Testing
5. Documentation
6. Git commit
7. Review

## 15. Expected Deliverables

- Full-stack web application
- Progressive Web App
- Database schema
- REST API documentation
- Software Requirements Specification
- System architecture diagrams
- UML diagrams
- UI/UX design system
- Testing reports
- Security and privacy documentation
- Deployment guide
- GitHub repository

## 16. Project Status

Current Phase: Project Initiation

This charter represents the initial planned scope.
Features listed here are proposed, not yet implemented.
Changes will be documented throughout development.
