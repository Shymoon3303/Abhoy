# অভয় | Abhoy

### বিপদে, আপনার পাশে।

Connecting People to Emergency Assistance.

![Status](https://img.shields.io/badge/Status-Academic%20MVP%20Approved-brightgreen) ![Region](https://img.shields.io/badge/Region-Bangladesh-green)

## Project overview

Abhoy is an experimental, mobile-first emergency assistance information platform for Bangladesh, initially focused on Dhaka. It aims to reduce the difficulty of finding reliable hospital, ambulance and emergency contact information through a bilingual, accessible interface.

This academic and portfolio prototype is not an operational emergency dispatch service.

## Showcase prototype (SEU CS SPARK 2026, Team NEXSHIELD)

| Ambulance page | SOS message | Blood donors |
|---|---|---|
| <img src="docs/screenshots/02-ambulance-page.jpg" width="240" alt="Ambulance page with the 999 button and the nearest hospital ambulance"> | <img src="docs/screenshots/03-sos-message.jpg" width="240" alt="SOS message with a map link and share buttons"> | <img src="docs/screenshots/04-blood-donors.jpg" width="240" alt="Demo blood donors for group B positive"> |

![Hospitals ranked by emergency department, distance and ambulance](docs/screenshots/05-hospital-ranking.jpg)

What works:

- One tap opens the phone dialer with 999.
- Hospital ambulance numbers, nearest first for the selected area.
- Hospitals and ambulances ranked by a fixed rule, with the reason shown.
- SOS message with a map link. The user chooses who receives it.
- Blood donor search by compatible group and area, with a ready request to share.
- Area by GPS (with consent) or by hand, saved list for offline use, Bangla and English.

What is real and what is demo:

| Data | Status |
|---|---|
| 999, 16263, 1098, 109, 333 | Real, source linked in the app |
| Square, Evercare and United hospital cards | Real, taken from the hospitals' official websites, not yet confirmed by phone |
| Square and Evercare ambulance numbers | Real, same condition |
| Other hospitals, ambulance scores, blood donors | Demo, labelled in the app, calling switched off |

Ambulance score: 30 points if the provider covers the area, plus up to 70 for distance (0 at 10 km).
Hospital score: emergency department 50, distance up to 40, ambulance service 10.
See `backend/src/services/recommendation.service.js`.

### Try the interface without a database

```bash
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173. The demo rankings need the backend and PostgreSQL, see [Backend development guide](backend/README.md).

## Development status - December 29, 2026

**Current milestone: showcase prototype, built on the team-approved local academic MVP of December 21.**

| Area | Current status |
|---|---|
| Research | Five preliminary research documents and 12 exploratory survey responses; broader validation pending |
| Requirements and architecture | Initial SRS, UML and database design completed |
| Database | Nine migrations, restricted reader accounts and synthetic dataset validated |
| Backend | Ten REST API endpoints implemented, including health, route estimation and rule-based recommendations |
| Frontend | Responsive bilingual public interface and authenticated local demo administration |
| Integration | React connected to live local Express and PostgreSQL services |
| Maps and routing | GPS distance, manual area selection and opt-in synthetic road routing |
| PWA | Searchable opt-in offline demo directory and connection recovery verified |
| Deployment | Local development and production-build preview verified; public deployment pending |

Accepted application checkpoint: `5a73082` on `feature/local-completion`.

The integration branch combines backend checkpoint `d385500` and frontend checkpoint `c1a4864`. Team review is completed. Final reviewed merge into main is complete.

## Product roadmap

### Version 1 — planned core application

- Guest emergency hotline access without mandatory registration.
- Hospital and ambulance discovery with consent-based GPS and manual area selection.
- Interactive maps, road distance and estimated road travel duration.
- Direct calling and user-initiated location sharing.
- Provider verification status, source and date.
- Authenticated administrative dashboard.
- Responsive Bengali and English interface.
- Installable PWA, cached approved public information and lightweight directory mode.

Optional V1 scope: public accounts, saved emergency contacts, incorrect-information reporting and light/dark mode.

### Version 2 — future scope

Provider and driver onboarding, availability management, ambulance requests and acceptance, request tracking, real-time GPS tracking, dynamic arrival estimates and feedback. These are not implemented services.

## Architecture and technology

```mermaid
flowchart TD
    A[React frontend] -->|REST JSON - integrated| B[Express backend]
    B --> C[Validated configuration and pg pool]
    C -->|One configured restricted role| D[PostgreSQL directory views]
```

| Layer | Technology | Status |
|---|---|---|
| Frontend | React, Vite, CSS, Lucide React | Integrated and tested |
| Backend | Node.js, Express, pg, dotenv, Zod | REST API implemented and tested |
| HTTP security | Helmet, CORS, express-rate-limit | Development middleware tested |
| Database | PostgreSQL | Development milestone verified |
| Maps and routing | Leaflet, OpenStreetMap, OSRM | Local demo integration verified |
| PWA | Web App Manifest, custom Service Worker | Offline fallback and recovery demonstrated |
| Testing | SQL, Vitest, Supertest, Node.js test runner | Integrated testing completed |
| Version control | Git, GitHub | Active |

Design priorities: mobile-first usability, accessible typography, clear emergency actions, consistent visual identity, fast loading, privacy and safe offline access. Final responsive and manual UI reviews were completed; full accessibility compliance is not asserted.

## Database and quality assurance

| Component | Verified result |
|---|---:|
| Tables | 13 |
| Executed migrations | 9 |
| Additional indexes | 18 |
| Custom functions / triggers | 16 / 22 |
| Public / demo directory views | 3 / 2 |
| Last verified synthetic hospitals / ambulance providers | 21 / 11 |
| Published public records | 0 |
| Historical SQL test cases | 58 passed |
| Automated backend tests | 107 passed |
| Admin security tests | 7 passed |
| Automated frontend tests | 142 passed |
| Total automated application tests (December 29) | 256/256 passed |
| Database regression suites | 9/9 passed |
| Live full-stack integration checks | 12 passed |
| Backend process outage checks | 3 passed |
| Demo / public isolation checks | 7 / 9 passed |

SQL tests passed on the development database and again after same-server restoration. Backend tests and isolation checks were executed separately. These results do not establish production readiness. Fresh-server restoration, concurrency safety and administrative authorization remain pending.

## Getting started

The local academic MVP has been approved by both team members. Review the relevant feature branch before setup. The backend requires a provisioned local PostgreSQL database and restricted reader account; do not run migrations or seed scripts blindly against an existing database.

- [Backend development guide](backend/README.md)
- [Frontend development guide](frontend/README.md)
- [Integration test report](docs/testing/02-full-stack-integration-report.md)
- [API contract draft](docs/api/01-api-contract.md)
- [Project context](docs/PROJECT_CONTEXT.md)

Frontend development supports both mock mode and explicit local HTTP API mode. API mode does not silently fall back to mock data. Never connect the browser directly to PostgreSQL.

## Repository structure

```text
Abhoy/
├── assets/branding/
├── backend/          # Express application, scripts and tests
├── database/         # Migrations, demo seeds and restricted access
├── docs/             # Requirements, design, research, API and logs
├── frontend/         # React application and PWA
├── tests/database/   # SQL regression tests
└── README.md
```

## Documentation

- [Project Charter](docs/01-project-charter.md)
- [Master Project Context](docs/PROJECT_CONTEXT.md)
- [Development Log](docs/development-log.md)

## Preliminary Research Documents

- [Problem Research](docs/research/01-problem-research.md)
- [Competitor Analysis](docs/research/02-competitor-analysis.md)
- [Technical Feasibility](docs/research/03-technical-feasibility.md)
- [Data Source Strategy](docs/research/04-data-source-strategy.md)
- [User Research Plan](docs/research/05-user-research-plan.md)

Twelve preliminary survey responses have been collected; broader validation remains pending.

## Requirements and System Design

- [Software Requirements Specification](docs/03-software-requirements.md)
- [System Design Document](docs/04-system-design.md)

### System Design Diagrams

- [Use Case Diagram](docs/diagrams/01_use_case_diagram.svg.png)
- [User Flow Diagram](docs/diagrams/02-user-flow-diagram.png)
- [System Architecture](docs/diagrams/03-system-architecture.png)
- [DFD Level 0](docs/diagrams/04-dfd-level-0.png)
- [DFD Level 1](docs/diagrams/05-dfd-level-1.png)
- [Sequence Diagram](docs/diagrams/06-sequence-diagram.png)
- [Class Diagram](docs/diagrams/07-class-diagram.png)

All diagrams are preliminary design artifacts.
These diagrams describe the intended system, not a fully implemented application.



## Database Design

Database Engine: PostgreSQL

- [Database Design Document](docs/05-database-design.md)
- [Data Dictionary](docs/database/01-data-dictionary.md)
- [Entity Relationship Diagram](docs/diagrams/08-entity-relationship-diagram.png)
- [Initial SQL Migration](database/migrations/001_initial_schema.sql)


### Database resources

- [SQL migrations](database/migrations/)
- [Synthetic dataset](database/seeds/)
- [Development access configuration](database/dev/)
- [Database tests](tests/database/)
- [Database initialization screenshot](docs/screenshots/01-database-initialization.png)

## Security, privacy and emergency safety

- Restricted database roles separate public and demo data; credentials stay in local ignored environment files.
- Synthetic providers are unpublished, clearly labeled and must never enable real calls or emergency requests. Only the real numbers listed above have call buttons.
- Real records require source verification, publication approval and freshness policies. No real records are published in the database yet. The few real contacts in the interface are stored with their source links in the frontend code.
- Explicit consent is required for location detection and sharing; precise user coordinates must not be stored or logged by default.
- Production HTTPS, authentication, authorization, cache safety, concurrency and deployment reviews remain pending.
- Road travel estimates are not guaranteed ambulance arrival times. Provider verification does not establish availability, capacity or clinical suitability.

Abhoy is not a replacement for official emergency services. Do not rely on this prototype for an actual emergency.

## Team

Both members are CSE undergraduates at Southeast University, Bangladesh.

| Member | Role |
|---|---|
| [Md. Tayamul Islam Shymoon](https://github.com/Shymoon3303) | Project Lead & Backend Developer — architecture, database, APIs, security and integration |
| Ayman Nehar Siddiqa Sayma | Concept Planner, UI/UX Designer & Frontend Developer — research, design, frontend and accessibility |

Shared decisions and pull requests require team coordination. Stable reviewed work belongs on `main`; ongoing development uses `feature/backend`, `feature/frontend` and `feature/integration`.

## Frontend quality assurance

| Latest recorded hospital directory audit | Result |
|---|---:|
| Lighthouse Performance | 92 |
| Lighthouse Accessibility | 100 |
| Lighthouse Best Practices | 100 |
| Lighthouse SEO | 66 |
| Cumulative Layout Shift | 0 |
| Branding asset size reduction | 82.15% |
| Manual accessibility and visual checks | 10/10 passed |

These are local laboratory results. Search indexing remains
intentionally restricted for the synthetic demonstration prototype.

See the [Frontend Quality Assurance Report](docs/testing/03-frontend-quality-assurance-report.md).

## Next milestone

Academic MVP v1.0.0-academic is released. Next milestone: university presentation and demonstration. Production authentication, verified real data and secure deployment remain separate milestones.

Project started December 5, 2026. Licensing remains subject to team review; no open-source license is asserted here.

## Route Estimation

The backend supports local straight-line distance and
opt-in synthetic road routing through OSRM.

See the [Routing API Contract](docs/api/02-routing-contract.md).

Road travel estimates are not ambulance arrival predictions.
External demo routing is disabled by default.

## Local authenticated administration extension

An opt-in synthetic-only administration workspace is provided separately from
the original preview. See [Local admin setup and acceptance checks](docs/admin/01-local-admin-workspace.md).
Operational publication and production deployment remain disabled/unapproved.

## Final Academic MVP Acceptance

Both project members approved the integrated local
academic MVP on December 21, 2026.

- Final application regression: 243/243 passed.
- Database regression: 9/9 suites passed before the UI-only merge.
- Final production build: passed.
- Integrated browser review: developer-confirmed.
- Individual and joint team acceptance: completed.

See the [Final Team Acceptance Report](docs/testing/07-final-team-acceptance.md).

This milestone is limited to the local academic prototype.
Production emergency service operation remains unapproved.
