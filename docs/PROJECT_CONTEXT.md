# ABHOY (অভয়) — Master Project Context

**Living handover document | Revision 1.0 | 2026-12-05 | Day 01**

## 1. How to use this document

Read this document and the latest development log before resuming work. Treat the actual repository, migration files, verified command output and approved requirements as the source of truth. This document summarizes the conversation and is not a substitute for inspecting relevant source files. Do not silently overwrite earlier decisions or repeat completed steps. If this document conflicts with newer repository evidence, reconcile and update it. Never treat a planned feature, diagram, unexecuted migration or preliminary research as a tested implementation.

## 2. Project identity and objective

- Name: Abhoy (অভয়).
- Bangla tagline: বিপদে, আপনার পাশে।
- English tagline: Connecting People to Emergency Assistance.
- Developer: Md. Tayamul Islam Shymoon, CSE undergraduate, Southeast University, Bangladesh.
- Start date: December 5, 2026.
- Initial geographic scope: Dhaka, Bangladesh; potential future nationwide expansion.
- Objective: build an accessible, mobile-first emergency assistance information platform combining service discovery, communication, location and route information, and offline access to essential public information.
- Project type: solo full-stack web application and installable PWA, academic/portfolio prototype, with a possible future operational service.
- Product positioning: more than an ambulance booking application; emphasize accessible information and transparent verification. Market uniqueness and user demand are not yet established.
- Design quality is a first-class goal alongside functionality. The developer wants a modern, premium-looking, visually appealing, bilingual interface without sacrificing emergency usability.

## 3. Developer environment and working agreement

- Windows, PowerShell, VS Code, Git and GitHub.
- Laptop: Intel Core i3-1215U, 8 GB RAM.
- Local project root: `D:\Abhoy`.
- Repository: https://github.com/Shymoon3303/Abhoy (initially private; current visibility not independently checked).
- Default branch: `main`; remote: `origin`.
- Free development resources preferred; avoid unnecessary virtual machines, Docker, Kubernetes and microservices at this stage.
- Guide the developer in easy Bangla/Banglish, one manageable step at a time. Write code, technical documentation and commit messages in professional English.
- Give complete PowerShell commands, exact paths, expected outputs and verification instructions. Explain what each major step accomplishes and why. Wait for the developer's confirmation/output before marking work complete or moving to the next step.
- Maintain documentation and GitHub continuously rather than creating them retrospectively.
- Midterm exams: December 7–19, 2026. Study takes priority; project work limited to at most two hours per day during the exam period. Follow any session-specific stop time given by the developer.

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
| Testing | Vitest, Supertest; database integration tests to be designed |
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

Primary research plan: anonymous voluntary adult survey, exploratory convenience sample of 20–30 respondents, initial Dhaka focus, no names/email/phone/medical histories/precise locations. Aggregate findings only. Questionnaire prepared; no responses collected or analyzed yet. User validation remains pending.

## 10. Repository structure and documentation index

```text
Abhoy/
  .gitignore
  README.md
  assets/branding/
  backend/
  database/
    migrations/001_initial_schema.sql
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

PostgreSQL relational schema, UUID identifiers (`gen_random_uuid()`), `TIMESTAMPTZ`, foreign keys, nullable booleans for unknown hospital capabilities, 3NF target with intentional verification-status/history redundancy. Current migration: `database/migrations/001_initial_schema.sql`, written but never executed or tested as of Day 01.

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

Pending schema work: exactly one matching provider subtype, case-insensitive email uniqueness, indexes, automatic updated_at triggers, verification history synchronization, reviewer/admin authorization checks, deletion/audit policy validation, stronger validation and synthetic dataset safety. Review actual SQL before writing the next migration; do not claim these constraints are implemented yet. Test valid and invalid cases against real PostgreSQL. Keep credentials out of repository. Do not invent a database password, port, installed version or installation location.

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
- Last confirmed `git status`: main up to date with origin/main; working tree clean.
- User confirmed completing the backup instructions: `D:\Abhoy-Backups\Abhoy-Day01-2026-12-05.bundle`, created using `git bundle create ... --all`, and annotated `day01-foundation` tag pushed to origin. Exact backup verification/tag command outputs were not supplied; recheck when needed. Bundle was planned before tag and before this context-file commit, so it may not contain either.
- Local bundle covers committed Git history, not ignored/untracked files or PostgreSQL runtime data. Copy important backups to a separate device or secure cloud location. A same-drive copy is not protection from drive failure.
- Future PostgreSQL data backup: `pg_dump` and restore testing after database exists. Never commit sensitive dumps or environment secrets.

Use `git status`, review `git diff --cached`, commit and push at meaningful milestones. Conventional commit prefixes: `chore:`, `docs:`, `feat:`, `fix:`, `test:`, `refactor:`, `style:`, `perf:`. Avoid destructive Git commands without clear need and approval.

## 14. Current status and exact next action

Day 01 completed preliminary milestones 1–4: project initiation, research/feasibility, SRS draft, initial system architecture/UML. Phase 05 database design is in progress: ERD, data dictionary and migration source prepared. Four of fourteen preliminary roadmap milestones are complete (not 28.6% of application implementation). No frontend/backend implementation, live database, verified dataset or application testing yet.

**Next session: Day 02. First check actual local environment and Git status, then PostgreSQL installation/configuration.** Previous roadmap used Step 59 for this task, but backup and context creation subsequently reused step numbers. To avoid ambiguity, refer to the task name or resume at Step 61 after context creation.

Ordered next tasks:
1. Verify `D:\Abhoy`, Git status and whether PostgreSQL/psql is already installed; inspect versions before deciding installation method.
2. Install/configure PostgreSQL if necessary; use official supported distribution and free tooling. Keep setup lightweight.
3. Create isolated Abhoy development database and appropriate database roles; keep credentials local and untracked.
4. Inspect and execute `001_initial_schema.sql` with stop-on-error behavior; verify 13 tables and constraints. Check file encoding/BOM compatibility if necessary.
5. Prepare and test subsequent migration(s) for advanced constraints, indexes, timestamps, uniqueness and consistency.
6. Prepare clearly labeled synthetic seed data; keep demo calls disabled.
7. Test referential integrity, constraints, authorization-related behavior and backups. Record actual outputs.
8. Update data dictionary, database design, SRS/traceability as necessary, log and README; commit and push.
9. Begin UI/UX design after database validation, with explicit attention to visual quality, bilingual mobile-first usability and emergency accessibility.

## 15. Overall roadmap

1. Project initiation and GitHub setup — initial complete.
2. Preliminary research and feasibility — initial complete; actual user/provider validation pending.
3. SRS — draft complete; traceability and feedback pending.
4. System architecture and UML — initial complete; refinements pending.
5. Database design and validation — in progress.
6. UI/UX design — pending.
7. Frontend development — pending.
8. Backend/REST API — pending.
9. Location, map and ETA integration — pending.
10. PWA and offline functionality — pending.
11. Security and privacy implementation — pending.
12. Software testing — pending.
13. Deployment — pending.
14. Final documentation and portfolio — pending.

## 16. Session handover maintenance

At the end of each session update this file with the date, completed tasks, verified evidence, files changed, latest checkpoint commit, backup status, decisions, blockers, unfinished tests and exact next task. Update the development log with chronological history and README with truthful public status. Keep this context concise enough to read in a fresh chat while linking detailed source documents. A context commit cannot contain its own final hash in advance; record the preceding verified checkpoint and use `git log -1` for the actual current commit.

When starting a new chat, attach the latest context and development log, plus relevant source files. Private GitHub links alone do not guarantee repository access. Use an authorized connected repository tool if available, or upload a sanitized archive of tracked source files when broader inspection is needed. Do not upload secrets, ignored private data or credentials. A ChatGPT Project can help organize related chats and files, but does not guarantee perfect recall.
