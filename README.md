# অভয় | Abhoy

### বিপদে, আপনার পাশে।

Connecting People to Emergency Assistance.

![Status](https://img.shields.io/badge/Status-In%20Development-orange) ![Region](https://img.shields.io/badge/Region-Bangladesh-green)

## Project overview

Abhoy is an experimental, mobile-first emergency assistance information platform for Bangladesh, initially focused on Dhaka. It aims to reduce the difficulty of finding reliable hospital, ambulance and emergency contact information through a bilingual, accessible interface.

This academic and portfolio prototype is not an operational emergency dispatch service.

## Development status — December 11, 2026

| Area | Current status |
|---|---|
| Research | Five preliminary research documents; 12 exploratory survey responses; broader validation pending |
| Requirements and architecture | Initial SRS and system design completed; refinements pending |
| Database | Development schema, synthetic dataset and regression tests validated |
| Backend | Express foundation, validated environment and PostgreSQL connectivity verified |
| REST API | Draft contract v0.1; Seven initial REST endpoints and one route estimation endpoint implemented and tested; frontend integration pending |
| Frontend | Initial UI/UX, layout and language switching reported; latest remote commit describes homepage and location selection; build and functionality review pending |
| Maps, routing, PWA and deployment | Local distance and demo road routing verified; frontend and deployment integration pending |

Backend checkpoint: `44fd897` on `feature/backend`. Latest observed frontend commit: `fce3d9c` on `feature/frontend`. These milestones are on feature branches, not necessarily merged into `main`.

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
    A[React frontend] -->|REST JSON - integration pending| B[Express backend]
    B --> C[Validated configuration and pg pool]
    C -->|One configured restricted role| D[PostgreSQL directory views]
```

| Layer | Technology | Status |
|---|---|---|
| Frontend | React, Vite, CSS, Lucide React | Initial implementation reported |
| Backend | Node.js, Express, pg, dotenv, Zod | Foundation verified |
| HTTP security | Helmet, CORS, express-rate-limit | Development middleware tested |
| Database | PostgreSQL | Development milestone verified |
| Maps and routing | Leaflet, OpenStreetMap, OSRM or authorized equivalent | Planned integration |
| PWA | Web App Manifest, Service Worker, vite-plugin-pwa | Planned |
| Testing | SQL, Vitest, Supertest | Initial suites verified |
| Version control | Git, GitHub | Active |

Design priorities: mobile-first usability, accessible typography, clear emergency actions, consistent visual identity, fast loading, privacy and safe offline access. Final design and accessibility validation remain pending.

## Database and quality assurance

| Component | Verified result |
|---|---:|
| Tables | 13 |
| Executed migrations | 9 |
| Additional indexes | 18 |
| Custom functions / triggers | 16 / 22 |
| Public / demo directory views | 3 / 2 |
| Synthetic hospitals / ambulance providers | 20 / 10 |
| Published public records | 0 |
| Historical SQL test cases | 58 passed |
| Latest automated backend tests | 102 passed |
| Demo / public isolation checks | 7 / 9 passed |

SQL tests passed on the development database and again after same-server restoration. Backend tests and isolation checks were executed separately. These results do not establish production readiness. Fresh-server restoration, concurrency safety and administrative authorization remain pending.

## Getting started

This repository is under active development. Review the relevant feature branch before setup. The backend requires a provisioned local PostgreSQL database and restricted reader account; do not run migrations or seed scripts blindly against an existing database.

- [Backend development guide](backend/README.md) (backend feature branch)
- [API contract draft](docs/api/01-api-contract.md) (backend feature branch)
- [Project context](docs/PROJECT_CONTEXT.md)

Frontend development may continue with clearly labeled, contract-compatible mock data while the directory API is pending. Never connect the browser directly to PostgreSQL.

## Repository structure

```text
Abhoy/
├── assets/branding/
├── backend/          # Express application, scripts and tests
├── database/         # Migrations, demo seeds and restricted access
├── docs/             # Requirements, design, research, API and logs
├── frontend/         # React application on frontend branch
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
- Synthetic providers are unpublished, clearly labeled and must never enable real calls or emergency requests.
- Real records require source verification, publication approval and freshness policies. No real records are published yet.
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

Shared decisions and pull requests require team coordination. Stable reviewed work belongs on `main`; ongoing development uses `feature/backend` and `feature/frontend`.

## Next milestone

B15 — integrate the verified REST APIs with the React frontend.

Project started December 5, 2026. Licensing remains subject to team review; no open-source license is asserted here.

## Route Estimation

The backend supports local straight-line distance and
opt-in synthetic road routing through OSRM.

See the [Routing API Contract](docs/api/02-routing-contract.md).

Road travel estimates are not ambulance arrival predictions.
External demo routing is disabled by default.
