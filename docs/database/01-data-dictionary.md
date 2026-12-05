# ABHOY - Database Data Dictionary

Date: December 5, 2026
Database: PostgreSQL
Version: 1.0 Draft
Status: Proposed schema

## 1. users

Purpose: User accounts and role-based administrative access

| Attribute | Data Type | Constraint |
|---|---|---|
| user_id | UUID | PK |
| full_name | VARCHAR(100) | NOT NULL |
| email | VARCHAR(254) | UNIQUE |
| password_hash | TEXT | NOT NULL |
| role | VARCHAR(20) | CHECK |
| preferred_language | VARCHAR(5) | DEFAULT bn |
| theme | VARCHAR(10) | DEFAULT light |
| is_active | BOOLEAN | DEFAULT true |
| created_at | TIMESTAMPTZ | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |

## 2. emergency_contacts

Purpose: Registered users' saved contacts

| Attribute | Data Type | Constraint |
|---|---|---|
| contact_id | UUID | PK |
| user_id | UUID | FK |
| contact_name | VARCHAR(100) | NOT NULL |
| phone_number | VARCHAR(30) | NOT NULL |
| relationship | VARCHAR(50) | Optional |
| created_at | TIMESTAMPTZ | NOT NULL |

## 3. locations

Purpose: Public provider locations

| Attribute | Data Type | Constraint |
|---|---|---|
| location_id | UUID | PK |
| district | VARCHAR(100) | NOT NULL |
| area | VARCHAR(100) | NOT NULL |
| latitude | DECIMAL(9,6) | CHECK |
| longitude | DECIMAL(9,6) | CHECK |

## 4. service_providers

Purpose: Shared hospital and ambulance information

| Attribute | Data Type | Constraint |
|---|---|---|
| provider_id | UUID | PK |
| location_id | UUID | FK |
| provider_type | VARCHAR(20) | CHECK |
| name_bn | VARCHAR(200) | Optional |
| name_en | VARCHAR(200) | NOT NULL |
| address | TEXT | Optional |
| public_phone | VARCHAR(30) | Optional |
| source_url | TEXT | Optional |
| verification_status | VARCHAR(30) | CHECK |
| last_verified_at | TIMESTAMPTZ | Optional |
| is_demo | BOOLEAN | DEFAULT true |
| is_published | BOOLEAN | DEFAULT false |
| created_at | TIMESTAMPTZ | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |

## 5. hospitals

Purpose: Hospital-specific attributes

| Attribute | Data Type | Constraint |
|---|---|---|
| provider_id | UUID | PK, FK |
| facility_code | VARCHAR(50) | UNIQUE |
| hospital_type | VARCHAR(50) | Optional |
| emergency_department | BOOLEAN | Nullable |
| ambulance_service | BOOLEAN | Nullable |

## 6. ambulance_providers

Purpose: Ambulance provider details

| Attribute | Data Type | Constraint |
|---|---|---|
| provider_id | UUID | PK, FK |
| service_area | TEXT | Optional |
| service_capabilities | TEXT | Optional |

## 7. ambulance_types

Purpose: Ambulance vehicle categories

| Attribute | Data Type | Constraint |
|---|---|---|
| type_id | UUID | PK |
| type_name | VARCHAR(100) | UNIQUE |
| description | TEXT | Optional |

## 8. provider_ambulance_types

Purpose: Many-to-many junction table

| Attribute | Data Type | Constraint |
|---|---|---|
| provider_id | UUID | PK, FK |
| type_id | UUID | PK, FK |

## 9. emergency_hotlines

Purpose: Official emergency hotline directory

| Attribute | Data Type | Constraint |
|---|---|---|
| hotline_id | UUID | PK |
| service_name_bn | VARCHAR(150) | NOT NULL |
| service_name_en | VARCHAR(150) | NOT NULL |
| phone_number | VARCHAR(30) | NOT NULL |
| source_url | TEXT | NOT NULL |
| verification_status | VARCHAR(30) | CHECK |
| last_verified_at | TIMESTAMPTZ | Optional |
| is_published | BOOLEAN | DEFAULT false |

## 10. verification_records

Purpose: Hospital and ambulance verification history

| Attribute | Data Type | Constraint |
|---|---|---|
| verification_id | UUID | PK |
| provider_id | UUID | FK |
| verified_by | UUID | FK |
| source_url | TEXT | Optional |
| verification_notes | TEXT | Optional |
| status | VARCHAR(30) | CHECK |
| verified_at | TIMESTAMPTZ | NOT NULL |

## 11. hotline_verification_records

Purpose: Emergency hotline verification history

| Attribute | Data Type | Constraint |
|---|---|---|
| verification_id | UUID | PK |
| hotline_id | UUID | FK |
| verified_by | UUID | FK |
| source_url | TEXT | NOT NULL |
| verification_notes | TEXT | Optional |
| status | VARCHAR(30) | CHECK |
| verified_at | TIMESTAMPTZ | NOT NULL |

## 12. information_reports

Purpose: Incorrect directory information reports

| Attribute | Data Type | Constraint |
|---|---|---|
| report_id | UUID | PK |
| provider_id | UUID | FK, Nullable |
| hotline_id | UUID | FK, Nullable |
| submitted_by | UUID | FK, Nullable |
| description | TEXT | NOT NULL |
| status | VARCHAR(20) | CHECK |
| submitted_at | TIMESTAMPTZ | NOT NULL |
| reviewed_by | UUID | FK, Nullable |
| reviewed_at | TIMESTAMPTZ | Optional |

## 13. audit_logs

Purpose: Administrative activity tracking

| Attribute | Data Type | Constraint |
|---|---|---|
| log_id | UUID | PK |
| actor_id | UUID | FK |
| action | VARCHAR(100) | NOT NULL |
| entity_type | VARCHAR(50) | NOT NULL |
| entity_id | UUID | NOT NULL |
| created_at | TIMESTAMPTZ | NOT NULL |

## Database Integrity Rules

- All primary keys must be unique and non-null.
- UUID identifiers must be generated securely.
- Foreign keys must maintain referential integrity.
- User roles are USER or ADMIN.
- Provider types are HOSPITAL or AMBULANCE.
- Verification statuses are VERIFIED, PENDING_VERIFICATION, or NEEDS_REVERIFICATION.
- Report statuses are PENDING, IN_REVIEW, RESOLVED, or REJECTED.
- Each provider must have the matching subtype record.
- Provider subtype consistency must be enforced during transactions.
- Latitude must be between -90 and 90.
- Longitude must be between -180 and 180.
- Reports must reference exactly one provider or hotline.
- Unknown service capabilities must remain nullable.
- User passwords must be securely hashed.
- Private user locations must not be persisted by default.
- Synthetic records must remain separate from operational data.
- Demo records must not initiate real emergency calls.
- Published data requires administrative approval.
- Verification records must retain source and review timestamps.
- Deletion policies must preserve necessary audit history.
- Required fields must be enforced with NOT NULL constraints.
- Administrative authorization must be checked server-side.

## Pending Work

- Finalize foreign key targets and deletion policies.
- Verify normalization.
- Create ER diagram.
- Implement PostgreSQL schema and migrations.
- Test database constraints.

This document represents a proposed database design.
No database tables have been implemented or tested yet.
