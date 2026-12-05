# অভয় | Abhoy

### বিপদে, আপনার পাশে।

Connecting People to Emergency Assistance.

![Status](https://img.shields.io/badge/Status-In%20Development-orange)
![Platform](https://img.shields.io/badge/Platform-Web%20%26%20PWA-blue)
![Region](https://img.shields.io/badge/Region-Bangladesh-green)
![Version](https://img.shields.io/badge/Version-0.1.0-lightgrey)

## Project Overview

Abhoy is a proposed location-aware emergency assistance
platform designed for Bangladesh.

The project aims to simplify access to emergency service
information, nearby hospitals, ambulance providers,
and essential emergency contacts through a centralized,
accessible, and user-friendly application.

The initial development will focus on Dhaka.

## The Problem

During emergencies, people may face difficulties finding
reliable ambulance services, nearby hospitals, and
important emergency contact information.

Scattered information and uncertain service availability
may cause unnecessary delays.

Abhoy aims to address these challenges.

## Planned Features

### Version 1.0 - Core Application

- [ ] Emergency hotline directory
- [ ] Location-based hospital discovery
- [ ] Ambulance service directory
- [ ] Interactive map
- [ ] Road distance calculation
- [ ] Estimated travel time
- [ ] Direct phone call functionality
- [ ] Emergency location sharing
- [ ] Provider verification status
- [ ] Administrative dashboard
- [ ] Bengali and English language support
- [ ] Mobile-responsive interface
- [ ] Progressive Web App installation
- [ ] Offline emergency information
- [ ] Light and dark mode

### Version 2.0 - Advanced Application

- [ ] Ambulance provider registration
- [ ] Provider availability management
- [ ] Ambulance request and acceptance
- [ ] Request status tracking
- [ ] Real-time ambulance GPS tracking
- [ ] Dynamic ETA updates
- [ ] Emergency contact management
- [ ] User feedback system

## Proposed Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Maps | Leaflet, OpenStreetMap |
| Routing | OSRM or equivalent |
| PWA | Service Worker, Web App Manifest |
| Testing | PostgreSQL SQL tests; Vitest and Supertest planned |
| Version Control | Git, GitHub |

## Design Philosophy

Abhoy prioritizes:

- Beautiful and modern user interfaces
- Mobile-first development
- Accessibility and usability
- Fast loading performance
- Clear emergency actions
- Consistent visual identity
- Security and privacy
- Offline accessibility

## Project Structure

    Abhoy/
    |-- assets/
    |   |-- branding/
    |-- backend/
    |-- database/
    |-- docs/
    |   |-- design/
    |   |-- diagrams/
    |   |-- research/
    |   |-- screenshots/
    |   |-- 01-project-charter.md
    |   |-- development-log.md
    |-- frontend/
    |-- tests/
    |-- .gitignore
    |-- README.md

## Documentation

- [Project Charter](docs/01-project-charter.md)
- [Development Log](docs/development-log.md)
- [Master Project Context](docs/PROJECT_CONTEXT.md)

Additional documentation will be added throughout
the development process.

## Development Roadmap

- [x] Project initiation
- [x] Initial project scope
- [x] Folder structure
- [x] Project Charter
- [x] Development Log
- [x] Initial README
- [x] GitHub repository setup
- [ ] Problem research and validation (primary validation pending)
- [x] Requirements analysis
- [x] System architecture
- [x] Development database design and validation
- [ ] UI/UX design
- [ ] Frontend development
- [ ] Backend development
- [ ] Map and routing integration
- [ ] PWA implementation
- [ ] Security and privacy implementation
- [ ] Software testing
- [ ] Deployment

## Security and Privacy

The project will prioritize explicit location consent,
minimal personal data collection, secure authentication,
environment-based secret management, and HTTPS.

Development and testing will use synthetic data.

## Important Disclaimer

Abhoy is currently an experimental software project.

It is not an operational emergency dispatch service
or a replacement for official emergency services.

Estimated travel times are not guaranteed arrival times.
Service availability must be confirmed directly with
the respective providers.

## Developer

Md. Tayamul Islam Shymoon

Computer Science and Engineering Undergraduate
Southeast University, Bangladesh

GitHub: https://github.com/Shymoon3303

## Project Status

Version 0.1.0 - Development Database Milestone

Started: December 5, 2026

Development database implementation and regression testing are complete. Frontend and backend application development have not started.

---

Built with the vision of making emergency assistance
information more accessible in Bangladesh.

## Preliminary Research Documents

- [Problem Research](docs/research/01-problem-research.md)
- [Competitor Analysis](docs/research/02-competitor-analysis.md)
- [Technical Feasibility](docs/research/03-technical-feasibility.md)
- [Data Source Strategy](docs/research/04-data-source-strategy.md)
- [User Research Plan](docs/research/05-user-research-plan.md)

Primary user validation is pending.

## Requirements and System Design

- [Software Requirements Specification](docs/03-software-requirements.md)
- [System Design Document](docs/04-system-design.md)

### System Design Diagrams

- [Use Case Diagram](docs/diagrams/01-use-case-diagram.png)
- [User Flow Diagram](docs/diagrams/02-user-flow-diagram.png)
- [System Architecture](docs/diagrams/03-system-architecture.png)
- [DFD Level 0](docs/diagrams/04-dfd-level-0.png)
- [DFD Level 1](docs/diagrams/05-dfd-level-1.png)
- [Sequence Diagram](docs/diagrams/06-sequence-diagram.png)
- [Class Diagram](docs/diagrams/07-class-diagram.png)

All diagrams are preliminary design artifacts.
Application functionality is not yet implemented.



## Database Design

Database Engine: PostgreSQL

- [Database Design Document](docs/05-database-design.md)
- [Data Dictionary](docs/database/01-data-dictionary.md)
- [Entity Relationship Diagram](docs/diagrams/08-entity-relationship-diagram.png)
- [Initial SQL Migration](database/migrations/001_initial_schema.sql)

### Database Development Status

- [x] Entity identification
- [x] Data dictionary
- [x] Primary and foreign key planning
- [x] Preliminary normalization
- [x] Entity Relationship Diagram
- [x] Initial SQL migration
- [x] Advanced constraints and indexes
- [x] Database configuration
- [x] Migration execution
- [x] Synthetic dataset
- [x] Database testing

### Database Implementation Summary

| Component | Verified Result |
|---|---:|
| Relational tables | 13 |
| SQL migrations | 9 |
| Additional indexes | 18 |
| Custom functions | 16 |
| Custom triggers | 22 |
| Public directory views | 3 |
| Development-only views | 2 |
| Synthetic hospitals | 20 |
| Synthetic ambulance providers | 10 |
| Automated test suites | 7 |
| Automated test cases | 58 |

### Database Testing and Recovery

- All 58 automated database tests passed.
- PostgreSQL backup and same-server restoration succeeded.
- All 58 tests passed again against the restored database.
- Public and synthetic directory access are separated.
- All synthetic providers remain unpublished.
- No dialable synthetic provider phone numbers are stored.
- Bangla Unicode storage has been validated.

### Database Resources

- [SQL Migrations](database/migrations/)
- [Synthetic Dataset](database/seeds/)
- [Development Access Configuration](database/dev/)
- [Automated Database Tests](tests/database/)
- [Database Initialization Screenshot](docs/screenshots/01-database-initialization.png)

### Current Limitations

The database is validated for local development, not
production operation.

Full concurrency safety, authenticated administrative
write workflows, verification freshness policies,
fresh-server recovery and production security remain
pending.

No real emergency service records have been published.
The synthetic dataset must never be used for actual
emergency assistance.

### Next Milestone

Phase 06 - Mobile-first UI/UX Design.

