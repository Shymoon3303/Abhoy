# ABHOY (অভয়) — Master Project Context

**Living team handover document | Revision 2.3 | 2026-12-20**

## 1. How to use this document

Read this document and the latest development log before resuming work. Treat the actual repository, migration files, verified command output and approved requirements as the source of truth. This document summarizes project decisions and is not a substitute for inspecting relevant source files. Do not silently overwrite earlier decisions or repeat completed steps. If this document conflicts with newer repository evidence, reconcile and update it. Never treat a planned feature, diagram, unexecuted migration or preliminary research as a tested implementation.

## 2. Project identity and objective

- Name: Abhoy (অভয়).
- Bangla tagline: বিপদে, আপনার পাশে।
- English tagline: Connecting People to Emergency Assistance.
- Start date: December 5, 2026.
- Initial geographic scope: Dhaka, Bangladesh; potential future nationwide expansion.
- Objective: build an accessible, mobile-first emergency assistance information platform combining service discovery, communication, location and route information, and offline access to essential public information.
- Project type: collaborative full-stack web application and installable PWA, academic/portfolio prototype, with a possible future operational service.
- Product positioning: more than an ambulance booking application; emphasize accessible information and transparent verification. Market uniqueness and user demand are not yet established.
- Design quality is a first-class goal alongside functionality. The team aims for a modern, premium-looking, visually appealing, bilingual interface without sacrificing emergency usability.

### Project team and responsibilities

#### Member 1 — Md. Tayamul Islam Shymoon

CSE undergraduate, Southeast University, Bangladesh.

**Role: Project Lead & Backend Developer**

- Project planning, technical leadership and milestone coordination.
- System architecture, database design and implementation.
- Backend development and REST API design.
- Security, authorization and data integrity.
- System integration, backend testing and deployment coordination.
- Review frontend integration and maintain technical documentation.

#### Member 2 — Ayman Nehar Siddiqa Sayma

CSE undergraduate, Southeast University, Bangladesh.

**Role: Concept Planner, UI/UX Designer & Frontend Developer**

- Project concept development and planning.
- User experience research, user journeys and information architecture.
- UI/UX design, wireframes, design system and prototyping.
- Frontend development, reusable components and responsive bilingual interfaces.
- Frontend API integration in coordination with Member 1.
- Accessibility, frontend testing and design documentation.

Both members collaborate on product decisions, requirements review, emergency usability, quality assurance and milestone reviews. Responsibilities describe ownership and planned work, not completed implementation.

## 3. Development environment and team working agreement

- Windows, PowerShell, VS Code, Git and GitHub are the established development tools. Local paths and hardware may differ between members; use repository-relative paths in shared instructions.
- Repository: https://github.com/Shymoon3303/Abhoy (initially private; current visibility not independently checked).
- Default branch: `main`; remote: `origin`. Member 2's frontend branch: `feature/frontend`.
- Use free development resources where feasible; avoid unnecessary virtual machines, Docker, Kubernetes and microservices at this stage.
- Maintain reviewed, stable code on `main`. Use dedicated feature branches for development; coordinate changes to shared files and review pull requests before merging.
- Keep technical documentation, code identifiers and commit messages in professional English.
- Provide reproducible setup and verification instructions with expected outcomes. Mark work complete only when supported by evidence.
- Maintain documentation and GitHub continuously rather than creating them retrospectively.
- Keep credentials, local configuration, private information and personal schedules outside shared project documentation.

## 4. Product scope and priorities

### Version 1.0 — core application (proposed, not implemented)

Must-have requirements from the SRS:

| ID | Requirement |
|---|---|
| FR-01 | Official emergency hotline directory |
| FR-02 | Guest access without mandatory registration |
| FR-03 | GPS location detection with explicit permission |
| FR-04 | Manual location selection fallback |
| FR-05 | Location-based hospital discovery |
| FR-06 | Ambulance provider discovery |
| FR-07 | Interactive map |
| FR-08 | Road distance calculation |
| FR-09 | Estimated road travel time |
| FR-10 | Direct calling |
| FR-11 | User-initiated location sharing |
| FR-12 | Verification status, source and date |
| FR-13 | Administrative dashboard |
| FR-14 | Installable PWA |
| FR-15 | Previously cached public emergency information |
| FR-16 | Bengali and English interfaces |
| FR-17 | Responsive interface |
| FR-22 | Lightweight directory/low-connectivity mode |

Should-have requirements in the current SRS draft: FR-18 registration and login; FR-19 saved emergency contacts; FR-20 incorrect information reporting; FR-21 light/dark mode. Public user accounts and saved contacts were moved forward from earlier V2 planning as optional V1 scope; they may be deferred. Admin authentication is mandatory regardless of optional public accounts. Theme and language settings should not require an account for essential access.

### Version 2.0 — future scope

Provider and driver onboarding, availability management, ambulance request/acceptance, request status tracking, real-time ambulance GPS tracking, dynamic arrival estimates and feedback. Emergency contacts may be deferred here if V1 time is insufficient. No operational booking, dispatch or tracking in V1.

### Longer-term possibilities

Live traffic ETA, facility availability, partnerships, analytics and nationwide expansion. These depend on reliable infrastructure, verified data, permissions and provider integration.

## 5. User roles

- Guest: hotline access, search, maps, route estimates, calls, location sharing, cached information; optional incorrect-information reports.
- Registered user (optional V1): guest capabilities plus saved contacts and account preferences.
- Administrator: authenticated and authorized management of service records, verification, publication, archiving, reports and audit history.
- Provider and driver roles: V2 only.
- Database uses role-based authorization (`USER`, `ADMIN`), not a separate administrator table. Backend must enforce permissions; frontend visibility is not access control.

## 6. Selected technical direction

| Layer | Proposed technology |
|---|---|
| Frontend | React.js, Vite, custom CSS |
| Icons | Lucide React |
| Typography | Noto Sans Bengali, Inter |
| Backend | Node.js, Express.js, REST/JSON |
| Database | PostgreSQL |
| Maps | Leaflet, OpenStreetMap |
| Routing | OSRM or authorized equivalent |
| Location | Browser Geolocation API |
| Sharing | Web Share API with fallback to be designed |
| PWA | vite-plugin-pwa, Web App Manifest, Service Worker, Cache Storage |
| Testing | Vitest and Supertest implemented; 102 backend tests and 58 historical SQL tests passed |
| Diagrams | PlantUML editable `.puml` sources plus rendered images |
| Version control | Git, GitHub, Conventional Commits |

Architecture: three-tier, modular monolith. Browser/installed PWA contains React UI, map, location and public offline cache. HTTPS REST API handles validation, authorization, directory, verification, routing and reports. PostgreSQL stores persistent application data. Leaflet obtains map tiles from an authorized service; backend routing integration obtains distance, duration and route geometry. Exact dependencies, versions, hosting and production service providers are not finalized. Verify current official documentation and service policies when implementing.

## 7. UI/UX direction

Initial proposed palette (not finalized): deep teal `#086B62`, emergency red `#D93644`, mint `#E8F4F0`, background `#F8FAFC`, text `#172B36`. Initial shield/heartbeat branding concept; final logo and design system not yet created.

Mobile first, accessible typography, consistent spacing, clear action buttons and low visual clutter. Make emergency hotline access prominent without login or location permission. Allow GPS or manual location. Keep a lightweight list usable when maps fail. Display verification dates, unknown values and clear error messages. Distinguish cached information from fresh information. Avoid distracting animation and reliance on color alone.

NFR targets include performance (initial load within three seconds under documented test conditions), HTTPS, secure authentication, privacy, WCAG 2.2 AA design target, cross-device support, resilience, modularity, usability, visual consistency, data integrity, offline safety and testability. These are proposed targets, not achieved measurements.

## 8. Emergency safety, security and privacy — non-negotiable boundaries

- Abhoy is currently an experimental prototype, not an official emergency dispatch service or replacement for Bangladesh's national emergency service (999). Verify official hotline information before publication.
- Road travel estimates are not guaranteed ambulance arrival times, response times, live traffic estimates or dispatch predictions. Provider availability must be confirmed separately. Label estimates clearly; show unavailable if routing fails rather than inventing numbers.
- Hospital proximity does not establish clinical suitability, capacity or treatment capability. Directory registration/verification does not establish live availability or quality of care.
- Only authorized administrators publish approved public records. Unknown information must not be fabricated. Record sources and verification dates; review outdated and reported records.
- Use clearly labeled synthetic development data, separate from production. Demo records must never initiate actual calls or emergency requests. No real personal phone numbers in demo records.
- Request explicit location permission and user-initiated consent before sharing. Do not persist precise user GPS coordinates or log them by default. Minimize disclosure to external map/routing services and document it before deployment.
- No medical history collection in V1. Do not put private user locations, contacts, credentials or medical data in public offline cache or Git history.
- Offline access requires a previously loaded/cached application. Show timestamps and stale-data warnings. Phone calls depend on available calling service. No new live routing, booking or tracking offline.
- Follow OpenStreetMap attribution and usage policies. Do not bulk download standard map tiles for offline maps. V1 offline directory only, not offline maps. Public OSRM demo infrastructure is not an operational emergency service dependency.
- Use secure password hashing, server-side authorization, input validation, rate limiting, environment-based secrets and HTTPS in production. Implementation and tests remain pending.

## 9. Preliminary research status

Five research documents have been prepared and committed. Secondary research is preliminary. Existing platforms reviewed: National Emergency Service, DGHS Facility Registry, AmbuFast, Ambu Life, BPDA. Platform capabilities were assessed from public descriptions, not independent app testing. Absence from reviewed descriptions does not prove absence of a feature. Research references and claims must be checked against original sources before public reporting.

Potential sources: Bangladesh Police hotline page, DGHS Facility Registry, official hospital websites, direct provider confirmation, OpenStreetMap as supporting geographic data, DGHS ambulance enlistment notice as a potential source requiring investigation. Individual records, reuse permissions and operational availability remain unverified.

Verification statuses: `VERIFIED`, `PENDING_VERIFICATION`, `NEEDS_REVERIFICATION`. Keep verification distinct from availability. Collect source and date, cross-check, review, publish approved records, periodically reverify. Proposed pilot: 20 synthetic hospitals, 10 synthetic ambulance providers, and separately verified official hotline information; counts can be adjusted.

Primary research plan: anonymous voluntary adult survey, exploratory convenience sample of 20–30 respondents, initial Dhaka focus, no names/email/phone/medical histories/precise locations. Aggregate findings only. Questionnaire prepared. Twelve initial responses were collected on December 5-6, 2026. Preliminary analysis indicates positive interest, but the sample is small and limited to respondents aged 18-25. Further data collection and formal requirements validation remain pending.

## 10. Repository structure and documentation index

```text
Abhoy/
  .gitignore
  README.md
  assets/branding/
  backend/
  database/
    migrations/ (001-009)
    seeds/001_demo_dataset.sql
    dev/001_demo_access.sql
  docs/
    01-project-charter.md
    03-software-requirements.md
    04-system-design.md
    05-database-design.md
    development-log.md
    PROJECT_CONTEXT.md
    database/01-data-dictionary.md
    research/
      01-problem-research.md
      02-competitor-analysis.md
      03-technical-feasibility.md
      04-data-source-strategy.md
      05-user-research-plan.md
    diagrams/
      01-use-case-diagram-draft.puml
      01-use-case-diagram.puml
      02-user-flow-diagram.puml
      03-system-architecture.puml
      04-dfd-level-0.puml
      05-dfd-level-1.puml
      06-sequence-diagram.puml
      07-class-diagram.puml
      08-entity-relationship-diagram.puml
      (rendered PNG counterparts)
    design/
    screenshots/
  frontend/
  tests/
```

Empty folders contain `.gitkeep` as needed. Confirm exact filenames and file formats from local listing, especially rendered images; renaming an extension does not convert a file. `.gitignore` excludes dependencies, build outputs, environment secrets, credentials, database dumps, logs, private data and other generated files. Inspect staged content for secrets before every push.

## 11. Database design baseline

PostgreSQL relational schema, UUID identifiers (`gen_random_uuid()`), `TIMESTAMPTZ`, foreign keys, nullable booleans for unknown hospital capabilities, 3NF target with intentional verification-status/history redundancy. Migrations 001-009 executed and validated on December 5, 2026.

| Table | Main relationships and purpose |
|---|---|
| users | Accounts, roles, password hash, preferences |
| emergency_contacts | FK users; cascade on user deletion |
| locations | Public provider locations, validated latitude/longitude |
| service_providers | FK locations; common provider data and publication status |
| hospitals | PK/FK service_providers; facility code and capabilities |
| ambulance_providers | PK/FK service_providers; service area/capabilities |
| ambulance_types | Unique vehicle category name |
| provider_ambulance_types | Composite PK; FKs ambulance_providers and ambulance_types |
| emergency_hotlines | Official contact, source, verification and publication |
| verification_records | Provider verification history; verifier FK users |
| hotline_verification_records | Hotline verification history; verifier FK users |
| information_reports | Exactly one provider or hotline target; optional submitter/reviewer |
| audit_logs | Actor FK users; action and polymorphic entity reference |

Initial SQL already contains basic PK/FK, role/type/status checks, coordinate checks, report target XOR check, composite PK, basic publication checks and selected deletion policies. Operational provider publication requires non-demo, VERIFIED, source and last verification date. Development demo directory must be isolated from operational publication. No separate tables for user GPS, route estimates or browser cache.

### Implemented database environment

- PostgreSQL 19.0 installed and operational.
- Installation and data paths are machine-specific and should be recorded in local setup notes.
- Development database: abhoy_dev.
- Server and client encoding: UTF8.
- Local port: 5432.
- Windows service: postgresql-x64-19.
- pgAdmin 4 configured.
- No database passwords stored in the repository.

### Implemented database objects

- 13 relational tables.
- 9 executed SQL migrations.
- 18 additional indexes.
- 16 custom functions.
- 22 custom triggers.
- 3 public directory views.
- 2 development-only directory views.
- Case-insensitive email uniqueness.
- Automatic updated_at timestamps.
- Provider subtype integrity.
- Verification history synchronization and protection.
- Publication integrity constraints.
- Information report lifecycle validation.
- Verified information protection.
- Immutable provider demo identity.

### Database roles

- abhoy_owner: non-login database and schema owner.
- abhoy_app: restricted public directory reader.
- abhoy_demo_reader: restricted synthetic directory reader.
- Application roles cannot directly access protected base tables.
- Administrative writes and authentication require future backend implementation.
- Database role passwords are configured locally.

### Synthetic development dataset

- 10 sample locations across Dhaka.
- 20 synthetic hospitals.
- 10 synthetic ambulance providers.
- 3 synthetic ambulance categories.
- 10 provider-category associations.
- 83 persistent rows across the six populated tables.
- All 30 providers are demo records and unpublished.
- Provider names are available in Bangla and English.
- No dialable provider phone numbers.
- No synthetic hotline records persisted.
- Public directory counts are zero.
- Demo directories return 20 hospitals and 10 ambulance providers.
- Demo views expose calling_enabled as false.

### Verified database testing

- Seven automated SQL test suites.
- 58 unique test cases passed on the development database.
- All 58 tests passed again after restoration.
- Test fixtures are rolled back.
- Unicode storage and bilingual dataset validated.
- Windows console rendering artifacts observed; stored English data and pgAdmin sample display verified.
- Basic concurrency test update and rollback confirmed; lock timeout evidence incomplete.

### Outstanding database safety work

- Resolve possible transient verification-status manipulation under deferred constraints before enabling administrative writes.
- Validate concurrent verification and shared-table modifications.
- Define transaction isolation, locking and retry policies.
- Implement authenticated administrator authorization and restricted write workflows.
- Implement verification freshness and publication review policies.
- Complete auditing and deletion policy validation.
- Keep demo data isolated from all operational services.
- Do not treat this development milestone as production readiness.

## 12. System design artifacts and known refinements

Eight initial diagrams generated: use case, user flow/activity, system architecture, DFD Level 0, DFD Level 1, service discovery sequence, domain class diagram, ERD. SRS draft: 22 FR, 12 NFR, 12 business rules, 15 preliminary acceptance criteria. Complete requirement-to-test traceability is still pending.

Known refinements:
- DFD Level 1 label overlap and line crossing; verify balancing with Level 0, including report/account/offline flows.
- Use case authentication distinctions between guest and registered user.
- User flow/sequence: request browser permission before interpreting its outcome; handle GPS denial/error and manual selection correctly. Keep hotline access available whenever the application shell is accessible, even if directory cache is absent.
- Sequence diagram: separate activation periods for search and routing API requests.
- Class diagram: role-based administration versus inheritance; location cardinality; hotline verification history.
- ERD: some label overlaps, subtype exclusivity and report target rules need actual SQL enforcement.
- No diagrams or design targets imply functioning software. Formal normalization, security, usability and implementation testing remain pending.

## 13. Git and backup checkpoint

Day 01 verified Git output:
- First commit: `91200ac` (project foundation).
- Requirements/system design commit: `dd332a7`.
- Database design commit: `823236f` (latest confirmed commit before creation of this context file).
- Morning checkpoint: main was clean and synchronized before Session 02 database implementation.
- User confirmed completing the backup instructions: `Abhoy-Day01-2026-12-05.bundle` (stored outside the repository), created using `git bundle create ... --all`, and annotated `day01-foundation` tag pushed to origin. Exact backup verification/tag command outputs were not supplied; recheck when needed. Bundle was planned before tag and before this context-file commit, so it may not contain either.
- Local bundle covers committed Git history, not ignored/untracked files or PostgreSQL runtime data. Copy important backups to a separate device or secure cloud location. A same-drive copy is not protection from drive failure.
- Database backup completed on December 5, 2026:

- Archive: `abhoy_dev_day01_2026-12-05.backup` (stored outside the repository).
- Format: PostgreSQL custom archive, gzip compression.
- Size: 78,223 bytes.
- Archive TOC: 149 entries.
- SHA256 checksum saved in a separate .sha256 file.
- Restored successfully into abhoy_restore_test.
- Recovered 13 tables, 5 views and all 30 demo providers.
- All seven restored database test suites passed.
- Application and demo reader connection permissions revoked on the restore database.
- Fresh-server recovery and cluster role reconstruction remain untested.
- Backup remains on the same physical-drive failure domain.

Latest verified repository baseline before the Session 02 commit: 09aa368. Database milestone commit 5a9ac3b and tag phase05-database-validated were successfully pushed to GitHub. Final Git bundle was successfully verified on December 5, 2026. It contains complete Git history through commit 6077181 and both milestone tags. A SHA256 checksum was saved.

Never commit database dumps, role passwords or environment secrets.

Use `git status`, review `git diff --cached`, commit and push at meaningful milestones. Conventional commit prefixes: `chore:`, `docs:`, `feat:`, `fix:`, `test:`, `refactor:`, `style:`, `perf:`. Avoid destructive Git commands without clear need and approval.

## 14. Current status and exact next action

Status updated: December 20, 2026.

### Member 1 - Backend Development

- Phase 05 development database milestone completed.
- All 58 SQL database tests previously passed.
- Database backup and restoration verified.
- Local main synchronized with the reviewed team changes.
- Backend development branch: feature/backend.
- Remote backend branch established.
- Verified starting commit: 1ef86dd.
- Node.js v26.15.0 installed and tested.
- npm v11.21.3 verified.
- API contract draft v0.1 created at docs/api/01-api-contract.md.
- API contract review by Member 2 is pending.
- Backend foundation implemented using Express.
- Runtime and testing dependencies installed.
- Local HTTP server verified on 127.0.0.1:5000.
- Security middleware configured and tested.
- All 22 automated backend foundation and environment tests passed.
- Validated environment configuration implemented.
- PostgreSQL connection pool implemented.
- Node.js connectivity verified for both restricted database roles.
- Demo isolation checks: 7/7 passed.
- Public isolation checks: 9/9 passed.
- Database-aware Express startup verified.
- Graceful shutdown and connection cleanup verified.
- B10 database health endpoint implemented and tested.
- Seven new health API tests passed.
- B10 automated backend checkpoint: 29 passed, 0 failed.
- Live database outage returned controlled HTTP 503.
- Database service recovery returned HTTP 200.
- Live outage and recovery verified in demo mode.
- B11 hospital directory API implementation and testing completed.
- Shared directory validation implemented with Zod.
- Hospital repository, service, controller and routes implemented.
- Hospital list and detail endpoints tested.
- B11 automated backend checkpoint: 55 passed, 0 failed.
- Hospital repository live verification: 8/8 passed.
- Hospital public-mode integration: 6/6 passed.
- Live hospital database outage returned controlled HTTP 503.
- Both hospital endpoints recovered to HTTP 200.
- All 20 synthetic hospitals remain isolated from public access.
- Public directory remains empty.
- B12 ambulance directory API implemented and verified.
- Shared directory validator reused.
- Ambulance list and details endpoints implemented.
- All 10 synthetic ambulance providers accessible in demo mode.
- B12 automated backend checkpoint: 69 passed, 0 failed.
- Public ambulance integration: 5/5 passed.
- Real database outage returned HTTP 503.
- Both ambulance endpoints recovered to HTTP 200.
- Demo calling remains disabled.
- B13 hotline directory API implemented and tested.
- B14 supported locations API implemented and tested.
- All seven initial REST API endpoints are implemented.
- Initial REST API checkpoint: 81 passed, 0 failed.
- B16 route estimation endpoint implemented and tested.
- Haversine distance engine implemented.
- Seven distance utility tests passed.
- Fourteen routing API and configuration tests passed.
- Total automated backend tests: 102 passed, 0 failed.
- Total backend test suites: 10 passed.
- Live synthetic OSRM road routing verified.
- Straight-line demonstration distance: 7407 meters.
- Road demonstration distance: 10704 meters.
- Estimated driving duration: 909 seconds.
- GeoJSON LineString: 31 coordinate points.
- External routing disabled by default.
- Precise GPS calculations remain local to the backend.
- Road estimates do not represent ambulance arrival times.
- Automated backend test suites: 8 passed.
- Complete real public REST API integration: 8/8 passed.
- Demo locations endpoint returns 10 distinct supported areas.
- Demo hotline endpoint returns an empty array without querying public data.
- Real locations outage returned HTTP 503.
- Demo hotline remained HTTP 200 with an empty array during outage.
- Locations recovery returned HTTP 200.
- All published public directory counts remain zero.
- Frontend integration remains pending.

### Member 2 - Frontend Development

According to the December 10 handover report:

- Initial UI/UX planning and design system completed.
- Initial homepage prototype completed and reviewed.
- React and Vite development environment established.
- Common layout and reusable components implemented.
- Basic routing and language switching implemented.
- Final homepage and functional service pages remain pending.
- Frontend implementation requires repository and build verification.
- Last observed remote frontend commit: fce3d9c (homepage and location selection; source and build verification pending).

### Shared Design Direction

Member 2's reported design system:

- Primary: Ocean Blue #075985.
- Accent: Cyan #0891B2.
- Emergency: #C5283D.
- Background: Ice White #F5FAFF.
- Typography: Inter and Noto Sans Bengali.
- Icons: Lucide React.
- Mobile-first and WCAG 2.2 AA design target.

Final design review and accessibility validation remain pending.

### Research Status

- Twelve preliminary survey responses collected.
- Further demographic coverage and formal analysis pending.
- Real emergency provider verification remains pending.

### Application Status

- Development database: implemented and validated.
- Frontend: homepage and location selection commit observed; functional verification pending.
- Seven initial REST endpoints and one routing endpoint implemented and tested; frontend integration pending.
- Authentication and authorization: pending.
- Local distance and synthetic road routing implemented; frontend routing integration pending.
- Administrative workflows: pending.
- PWA and offline functionality: pending.
- Production deployment: pending.


### Documentation and Backup Checkpoint

- Root README updated with current project status.
- Backend-specific README created with setup and testing instructions.
- Both team members' roles and contributions documented.
- All 33 relative README links verified.
- Incorrect use case diagram link corrected.
- GitHub Markdown rendering verification remains pending.
- Previous verified backend checkpoint: c16d908 (initial REST API milestone).
- Day 02 Git bundle created and verified.
- Day 02 final Git bundle was verified on December 11, 2026. A new bundle is required after the current development session.
- Independent bundle restoration and off-device backup remain pending.

### Exact Next Development Task

Member 1 - Step B15: Frontend and Backend Integration.

Fetch and review the latest frontend branch without
overwriting Member 2's work.

Coordinate API contract review, frontend environment
configuration and service integration.

Verify hospital, ambulance, hotline and location
responses, loading states, empty states, error handling,
bilingual display and disabled demo calling.

Use a separate integration branch following team agreement.

### Safety Requirements

- Use restricted database reader roles.
- Never use the PostgreSQL superuser as the application account.
- Keep public and synthetic development data isolated.
- Keep emergency calling disabled for synthetic records.
- Do not persist or log precise user GPS coordinates by default.
- Resolve known database integrity and concurrency issues
  before enabling administrative write access.

## 15. Overall roadmap

1. Project initiation and GitHub setup — initial complete.
2. Preliminary research and feasibility — initial complete; actual user/provider validation pending.
3. SRS — draft complete; traceability and feedback pending.
4. System architecture and UML — initial complete; refinements pending.
5. Database design and validation — development milestone complete; production hardening remains pending.
6. UI/UX design — initial design reported complete; final review pending.
7. Frontend development — initial implementation reported; repository verification pending.
8. Backend/REST API — seven initial endpoints implemented and tested; routing and administrative APIs remain pending.
9. Location, map and ETA integration — backend distance and synthetic road routing verified; frontend integration pending.
10. PWA and offline functionality — pending.
11. Security and privacy implementation — pending.
12. Software testing — pending.
13. Deployment — pending.
14. Final documentation and portfolio — pending.

## 16. Session handover maintenance

At the end of each session update this file with the date, completed tasks, verified evidence, files changed, latest checkpoint commit, backup status, decisions, blockers, unfinished tests and exact next task. Update the development log with chronological history and README with truthful public status. Keep this context concise enough to read in a fresh chat while linking detailed source documents. A context commit cannot contain its own final hash in advance; record the preceding verified checkpoint and use `git log -1` for the actual current commit.

For team handovers and reviews, share the latest context, development log and relevant source files through authorized channels. Private repository links require appropriate access. Share only sanitized files and never disclose secrets, ignored private data or credentials.
