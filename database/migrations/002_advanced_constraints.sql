-- ABHOY Database Migration
-- Migration: 002
-- Purpose: Email uniqueness, timestamps and indexes

BEGIN;

-- ==========================================
-- 1. Case-insensitive email uniqueness
-- ==========================================

CREATE UNIQUE INDEX uq_users_email_lower
ON users (LOWER(email));

-- ==========================================
-- 2. Automatic updated_at timestamp
-- ==========================================

CREATE FUNCTION set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_service_providers_updated_at
BEFORE UPDATE ON service_providers
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

-- ==========================================
-- 3. Database indexes
-- ==========================================

CREATE INDEX idx_emergency_contacts_user
ON emergency_contacts(user_id);

CREATE INDEX idx_locations_district_area
ON locations(district, area);

CREATE INDEX idx_service_providers_location
ON service_providers(location_id);

CREATE INDEX idx_service_providers_type_status
ON service_providers(provider_type, verification_status);

CREATE INDEX idx_service_providers_public_directory
ON service_providers(provider_type, location_id)
WHERE is_published = TRUE AND is_demo = FALSE;

CREATE INDEX idx_provider_ambulance_types_type
ON provider_ambulance_types(type_id);

CREATE INDEX idx_verification_records_provider
ON verification_records(provider_id, verified_at DESC);

CREATE INDEX idx_verification_records_verifier
ON verification_records(verified_by);

CREATE INDEX idx_hotline_verification_records_hotline
ON hotline_verification_records(hotline_id, verified_at DESC);

CREATE INDEX idx_hotline_verification_records_verifier
ON hotline_verification_records(verified_by);

CREATE INDEX idx_information_reports_provider
ON information_reports(provider_id);

CREATE INDEX idx_information_reports_hotline
ON information_reports(hotline_id);

CREATE INDEX idx_information_reports_submitter
ON information_reports(submitted_by);

CREATE INDEX idx_information_reports_reviewer
ON information_reports(reviewed_by);

CREATE INDEX idx_information_reports_status
ON information_reports(status, submitted_at DESC);

CREATE INDEX idx_audit_logs_actor
ON audit_logs(actor_id, created_at DESC);

CREATE INDEX idx_audit_logs_entity
ON audit_logs(entity_type, entity_id);

COMMIT;
