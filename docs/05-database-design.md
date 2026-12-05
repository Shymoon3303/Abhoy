# ABHOY - Database Design

Document Version: 0.1 Draft
Date: December 5, 2026
Database Engine: PostgreSQL
Status: Initial database planning

## 1. Objective

Design a normalized, secure, maintainable,
and extensible relational database for Abhoy.

## 2. Proposed Database Tables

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
11. information_reports
12. audit_logs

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
- Administrators may generate multiple audit records.

## 5. Privacy Boundaries

Precise user GPS coordinates will not be
persisted by default.

Offline public information will be maintained
in browser cache rather than personal data tables.

Medical histories will not be collected
in Version 1.0.

## 6. Pending Design Tasks

- Finalize entities and attributes.
- Define primary and foreign keys.
- Define data types and constraints.
- Finalize hotline verification relationships.
- Finalize information reporting relationships.
- Validate database normalization.
- Create Entity Relationship Diagram.
- Prepare PostgreSQL schema and migrations.
- Prepare synthetic test data.
- Test database integrity.

## 7. Current Status

Initial database planning completed.

Database installation, schema implementation,
and database testing are pending.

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

## 10. Pending Implementation

- PostgreSQL installation and configuration.
- Database creation and migration execution.
- Provider subtype consistency enforcement.
- Database indexing.
- Automatic timestamp triggers.
- Case-insensitive email uniqueness.
- Verification history synchronization.
- Synthetic dataset generation.
- Database integrity and security testing.

The initial SQL migration has been prepared but
has not been executed or tested.

