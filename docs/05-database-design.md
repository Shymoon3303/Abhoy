# ABHOY - Database Design

Document Version: 0.2 - Development Baseline
Date: December 5, 2026
Database Engine: PostgreSQL
Status: Implemented and validated for local development

## 1. Objective

Design a normalized, secure, maintainable,
and extensible relational database for Abhoy.

## 2. Implemented Database Tables

1. users
2. emergency_contacts
3. locations
4. service_providers
5. hospitals
6. ambulance_providers
7. ambulance_types
8. provider_ambulance_types
9. emergency_hotlines
10. verification_records
11. hotline_verification_records
12. information_reports
13. audit_logs

## 3. Design Principles

- Third Normal Form (3NF) target.
- UUID-based primary keys.
- Foreign key referential integrity.
- Appropriate uniqueness constraints.
- Role-based administrative authorization.
- Password hashing.
- Timezone-aware timestamps.
- Minimal personal data collection.
- Traceable provider information sources.
- Separate synthetic and production data.
- Database migration support.

## 4. Preliminary Relationships

- One user may have multiple emergency contacts.
- Multiple providers may share a geographic location.
- Hospital records extend common provider information.
- Ambulance records extend common provider information.
- Ambulance providers may support multiple ambulance types.
- Providers may have multiple verification records.
- Providers may receive multiple information reports.
- Emergency hotlines may have multiple verification records.
- Emergency hotlines may receive multiple information reports.
- Each information report references exactly one provider or hotline.
- Each provider must have exactly one matching subtype.
- Administrators may generate multiple audit records.

## 5. Privacy Boundaries

Precise user GPS coordinates will not be
persisted by default.

Offline public information will be maintained
in browser cache rather than personal data tables.

Medical histories will not be collected
in Version 1.0.

## 6. Design Validation Status

- Entities, attributes and relational keys implemented.
- Provider and hotline verification relationships implemented.
- Information reporting relationships implemented.
- Initial ERD and data dictionary prepared.
- PostgreSQL migrations executed.
- Synthetic dataset generated and tested.
- Formal normalization and diagram refinement remain pending.

## 7. Current Status

The development database implementation is complete.

All seven automated SQL test suites passed, including
58 unique test cases.

The same test suites passed after backup restoration.

This does not establish production readiness.

## 8. Database Design Progress

Date: December 5, 2026

- Identified 13 relational database tables.
- Prepared the database data dictionary.
- Defined primary and foreign keys.
- Defined entity relationships and cardinality.
- Established preliminary normalization strategy.
- Created the Entity Relationship Diagram.
- Prepared the initial PostgreSQL schema.
- Defined basic integrity and publication constraints.

## 9. Database Deliverables

- docs/database/01-data-dictionary.md
- docs/diagrams/08-entity-relationship-diagram.puml
- docs/diagrams/08-entity-relationship-diagram.png
- database/migrations/001_initial_schema.sql

## 10. Implemented Migrations

| Migration | Purpose |
|---|---|
| 001 | Initial relational schema |
| 002 | Advanced constraints, indexes and timestamps |
| 003 | Provider subtype integrity |
| 004 | Verification history integrity |
| 005 | Publication integrity |
| 006 | Information report lifecycle |
| 007 | Verified information protection |
| 008 | Restricted application permissions |
| 009 | Additional safety hardening |

## 11. Database Access Architecture

### abhoy_owner

Non-login database and schema ownership role.

### abhoy_app

Restricted read access to approved public directory views:

- public.public_hospital_directory
- public.public_ambulance_directory
- public.public_hotline_directory

Direct protected-table access and application writes
are not granted.

### abhoy_demo_reader

Restricted read access to:

- demo.hospital_directory
- demo.ambulance_directory

The development reader cannot access protected user
data. The public application role cannot access the
demo schema.

Administrative writes require a separately designed
authenticated backend authorization mechanism.

## 12. Synthetic Dataset

| Component | Records |
|---|---:|
| Locations | 10 |
| Hospitals | 20 |
| Ambulance providers | 10 |
| Common provider records | 30 |
| Ambulance categories | 3 |
| Provider-category associations | 10 |

All provider records are synthetic, unpublished and
pending verification. Coordinates and capabilities
are for development simulation only.

No synthetic hotline records are persisted.

## 13. Validation Results

- 13 relational tables.
- 18 additional indexes.
- 16 custom functions.
- 22 custom triggers.
- Five directory views.
- Seven automated SQL test suites.
- 58 passing unique test cases.
- Successful backup and same-server restoration.
- All 58 tests passed on the restored database.

## 14. Outstanding Engineering Work

- Resolve possible transient verification-state manipulation
  under deferred verification constraints before granting
  administrative write access.
- Validate concurrent verification and shared-table changes.
- Define transaction isolation, lock ordering and retry policies.
- Implement authenticated administrator authorization.
- Define verification freshness and publication review policies.
- Complete deletion and audit policy validation.
- Refine ERD readability and formal normalization analysis.
- Verify database recovery on a fresh server.
- Validate production credentials, infrastructure and permissions.

The database must not support operational emergency
publication until these safety requirements and the
relevant application-level requirements are satisfied.
