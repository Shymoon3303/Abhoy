# ABHOY (অভয়) — Master Project Context

**Living team handover document | Revision 3.1 | 2026-12-21**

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
| PWA | Web App Manifest, custom Service Worker, Cache Storage |
| Testing | Vitest and Supertest implemented; 102 backend tests, 123 frontend tests and 58 historical SQL tests passed |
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

Status updated: December 21, 2026.

### Latest additive local admin package (December 21, 2026)

- Source baseline: af11bba0c19112409491e71449e663303818b00f; ZIP comment verified.
- Quality bundle Abhoy-Quality-20261221-112543.bundle user-verified; 2,847,677 bytes; 11 refs; checksum matched.
- New opt-in local authenticated /admin/live and synthetic-only administration API.
- Separate restricted DB role and functions; existing public data boundaries preserved.
- Synthetic provider create/edit/review, internal hotline drafts, reports and audit are implemented in the package.
- Backend 104 tests, separate admin security 5 tests, frontend 126 tests passed.
- Both frontend builds passed; PGlite embedded PostgreSQL 19 smoke experiment passed (database-name guard adapted only in the experiment).
- The live Windows PostgreSQL migration, original SQL regression suites on that server, visual/browser and concurrency checks remain pending.
- Operational publishing, calls, verified real data, production authentication/deployment and broader SRS work remain out of scope for this package.
- Exact next task: apply package only on separate branch from verified baseline; follow docs/admin/01-local-admin-workspace.md; verify SQL and browser before committing or merging.

Earlier sections below describe historical checkpoints; this subsection supersedes their current-status statements.

### Verified integration checkpoints

- Backend branch: feature/backend, commit d385500.
- Frontend branch: feature/frontend, commit c1a4864.
- Integration merge commit: d1eb6b9.
- Integrated implementation commit: 5fd84b6.
- Development branch: feature/integration.
- Implementation working tree was clean after commit.
- Team review, remote integration push and main merge remain pending.

### Member 1 - Backend and Integration

- Completed nine development database migrations.
- PostgreSQL demo and public reader roles isolated.
- Eight REST API endpoints implemented and tested.
- Backend automated tests: 102 passed across 10 suites.
- Historical SQL tests: 58 passed.
- Frontend HTTP adapter implemented.
- Explicit mock/API mode selection implemented.
- API failures do not fall back to mock records.
- Live HTTP integration: 7/7 passed.
- Comprehensive full-stack integration: 12/12 passed.
- Backend process outage: 3/3 passed.
- Hospital records recovered after server restart.
- 20 demo hospitals, 10 demo ambulances and 10 supported areas.
- Zero published real directory records.
- All synthetic provider calling remains disabled.

### Member 2 - Frontend

- Responsive bilingual public interface implemented.
- Ocean Blue and Cyan design system integrated.
- Homepage, hospital, ambulance and hotline pages implemented.
- Shared location selection and map preview implemented.
- Development-only administration workspace previews implemented.
- Administrative authentication and writes are not implemented.
- Frontend baseline suite: 99 tests passed.
- Integration added 24 tests.
- Latest frontend suite: 123 passed, 0 failed.

### Location and routing

- Precise GPS and map pin coordinates remain session-only.
- Reverse geocoding provides approximate locality information.
- Incorrect GPS area can be dismissed without discarding coordinates.
- Unsupported manual areas are identified in the selection interface.
- No automatic parent-area inference.
- Straight-line distance available through local backend calculation.
- Opt-in OSRM road routing is restricted to supported synthetic area origins.
- Browser hospital route demonstration: 7.41 km straight-line, 10.70 km road, 15.2 minutes estimated driving time.
- Route visualization demonstrated successfully.
- External routing was disabled after live testing.
- No live traffic, dispatch, tracking or ambulance arrival prediction.

### PWA and resilience

- Custom Service Worker registers in production-build preview.
- Reviewed static offline assets are cached.
- Frontend does not cache API responses, credentials, GPS or map tiles.
- Service Worker activation verified in browser.
- Offline fallback and automatic online recovery were user-confirmed.
- Backend outage produces a controlled unavailable response.
- Integrated PWA build uses pwa-local mode.
- Final PWA regression after route-based code splitting remains pending.

### Performance and portability

- Lazy loading implemented for public pages.
- Initial JavaScript entry chunk reduced from 519.58 kB to 284.04 kB.
- Entry chunk reduction: approximately 45.33 percent.
- Other modules remain separate; total download size was not measured.
- Production build completed without the previous oversized chunk warning.
- EmergencyBanner component import casing corrected.
- Hospital page operation confirmed after optimization and backend restart.
- Full Linux portability and cross-device validation remain pending.

### Research and production limitations

- Preliminary survey: 12 responses; formal analysis and broader validation pending.
- Real emergency provider and hotline information is unverified and unpublished.
- Public directory integration model exists; frontend currently accepts demo API mode only.
- Directory proximity ranking, verified street address lookup and precise-coordinate external road routing are not implemented.
- No operational emergency calling, accounts, booking, dispatch or provider tracking.
- Admin workspace is a preview, not a secure administrative system.
- Production HTTPS, database concurrency safety, authentication, authorization and deployment reviews remain pending.

### Frontend quality improvement milestone

- Date: December 21, 2026.
- Quality improvement commit: c272223.
- Frontend tests: 123 passed, 0 failed.
- Previously verified backend tests: 102 passed.
- Manual accessibility and visual checks: 10/10 passed (developer-confirmed).
- Post-code-splitting PWA recovery verified.
- Mobile and tablet layouts reviewed.
- Hospital directory Lighthouse: Performance 92, Accessibility 100, Best Practices 100, SEO 66.
- CLS reduced from 0.445 to 0 in updated audits.
- Latest LCP: 3.2 seconds.
- Branding asset reduced from 178796 to 31923 bytes (82.15 percent).
- Application metadata and robots.txt corrected.
- Search indexing remains intentionally restricted.
- Ambulance route: 8.04 km straight-line, 12.32 km road, 16.2 minutes estimated driving time.
- Production build passed.
- Full accessibility compliance and production readiness are not claimed.

### Backup status

- Verified bundle: Abhoy-Integration-20261221-011029.bundle.
- Backup checkpoint: 91b9215.
- Complete Git history and SHA256 checksum verified.
- Updated quality milestone backup pending.
- Git bundles exclude ignored .env files and PostgreSQL runtime data.

### Exact next development task

1. Complete quality assurance documentation and push feature/integration.
2. Create and verify an updated Git bundle.
3. Complete remaining regression checks and joint team review.
4. Review administrative requirements and database security.
5. Design secure authentication and authorization.
6. Implement privileged provider management APIs only after security requirements are met.
7. Proceed with verified real data and reviewed deployment.

Preserve the existing prototype, demo safety and location privacy requirements.

## 15. Overall roadmap

1. Project initiation and GitHub setup - completed.
2. Preliminary research and feasibility - initial completed; further validation pending.
3. SRS - draft completed; traceability pending.
4. System architecture and UML - initial completed.
5. Database design and validation - development milestone completed.
6. UI/UX design - implemented; accessibility review pending.
7. Frontend development - integrated prototype implemented.
8. Backend REST API - eight endpoints implemented and tested.
9. Location, map and ETA - local integration demonstrated.
10. PWA - static offline fallback and recovery demonstrated.
11. Security and privacy - development safeguards implemented; production hardening pending.
12. Software testing - automated and local live integration verified; remaining regression testing pending.
13. Deployment - local preview verified; production deployment pending.
14. Documentation and portfolio - integration milestone documentation prepared.

## 16. Session handover maintenance

At the end of each session update this file with the date, completed tasks, verified evidence, files changed, latest checkpoint commit, backup status, decisions, blockers, unfinished tests and exact next task. Update the development log with chronological history and README with truthful public status. Keep this context concise enough to read in a fresh chat while linking detailed source documents. A context commit cannot contain its own final hash in advance; record the preceding verified checkpoint and use `git log -1` for the actual current commit.

For team handovers and reviews, share the latest context, development log and relevant source files through authorized channels. Private repository links require appropriate access. Share only sanitized files and never disclose secrets, ignored private data or credentials.

## Local Admin Integration and Acceptance - December 21, 2026

- Development branch: feature/final-development.
- Application tests: 235 passed, 0 failed.
- Original database tests: 58 passed, 0 failed.
- Admin database migration and smoke test passed.
- Production build passed on Windows.
- Administrator login and logout confirmed in browser.
- Hospital and ambulance creation and editing confirmed.
- Synthetic verification and reverification confirmed.
- Hotline draft review and archive confirmed.
- Report resolution and audit history confirmed.
- Final demo directory: 21 hospitals and 11 ambulances.
- Published real hospitals, ambulances and hotlines: zero.
- Original 30 synthetic providers preserved; two QA records added.
- Pre-admin database backup and SHA256 verified.
- Browser functional checks developer-confirmed.
- Local synthetic administration milestone completed.
- Production deployment and operational emergency services remain unapproved.

Next task: complete team review, remaining security and device checks, verified data approval and deployment preparation.

## Local completion acceptance - December 21, 2026

- Local completion package: enhanced synthetic admin data and review history, credential-change invalidation, location sharing and opt-in offline summary.
- Application automated tests, SQL regression, live HTTP and browser checklist developer-confirmed.
- Actual-device review was initially outstanding; physical Android acceptance was subsequently recorded below.
- Original prototype safety boundaries remain active; public real data and calling disabled.
- See docs/testing/05-local-completion-acceptance.md.
- Next: resolve any device issues, complete team review and approve only the academic prototype. Production emergency use and deployment are separate.

## Actual Android Device Acceptance - December 21, 2026

- Device: CMF Phone 2 Pro.
- Physical Android testing through USB reverse port forwarding.
- Mobile public and admin interfaces verified.
- GPS, manual location, native sharing and directory filters passed.
- Bilingual interface and responsive orientations passed.
- Admin authentication and logout passed.
- Offline directory and connection recovery passed.
- Functional checklist developer-confirmed.
- iOS and production deployment remain unverified.

## Member 1 Individual Acceptance - December 21, 2026

- Reviewer: Md. Tayamul Islam Shymoon.
- Reviewed commit: 856c8d457664a4d508d48bbb59969b81da30b6d9.
- Application regression: 243/243 passed.
- Database regression: nine suites passed.
- Production build and live HTTP regression passed.
- Administrative review developer-confirmed.
- Development safety, privacy and credential rotation confirmed by reviewer.
- Demo directory preserved: 21 hospitals and 11 ambulance providers.
- All published public directory counts remain zero.
- Git bundle and database archive verified with SHA256 checks.
- Member 1 decision: APPROVED for the local academic MVP.
- See docs/testing/06-shymoon-individual-acceptance.md.
- Member 2 independent acceptance and joint approval remain pending.

Next task: joint review preparation and final pull request after both members approve.

## Final Team Acceptance - December 21, 2026

- Accepted application commit: 5a730824ad3b13cca1532b4014d7a1ed1125504f.
- Member 1 and Member 2 individual reviews completed.
- Joint functional review team-confirmed.
- Final responsive UI improvements integrated from commit 7f8b110.
- Final application regression: 243 passed, zero failed.
- Nine database suites passed before the UI-only integration.
- Final production build passed.
- Integrated browser and responsive checks developer-confirmed.
- Physical Android acceptance recorded previously.
- Both team members approved the local academic MVP.
- Report: docs/testing/07-final-team-acceptance.md.
- Earlier pending review statements represent historical milestones.
- Production hosting, real data approval and operational emergency services remain outside this acceptance.

Next task: complete the reviewed merge into main,
create a release tag and verify final milestone backups.

## Academic MVP Release Completion - December 21, 2026

- Final team acceptance: APPROVED by both members.
- GitHub pull request: #2, successfully merged into main.
- Release tag: v1.0.0-academic.
- Release commit: c1574e1268a0d1eed41f2a7eedcfdc56a344d342.
- Final main application source matches the tested integration checkpoint.
- Final application regression: 243/243 passed.
- Database regression: nine suites passed before the UI-only merge.
- Git bundle: Abhoy-v1.0.0-Academic-20261221-224722.bundle.
- Git bundle size: 2910023 bytes.
- Complete history and 17 refs verified.
- Database archive: Abhoy-v1.0.0-DB-20261221-224722.backup.
- Database archive size: 97238 bytes.
- Git and database SHA256 verification passed.
- Database archive listing passed; full restore drill not performed.
- Local academic MVP development session completed.

Earlier pending release statements represent historical status.

Next task: university presentation and demonstration.
Any future production development requires a separate
scope, security review and verified real provider data.
