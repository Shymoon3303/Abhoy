-- ABHOY Database Migration 008
-- Purpose: Restricted public directory access

BEGIN;

-- 1. Public hospital directory.

CREATE VIEW public_hospital_directory
WITH (security_barrier = TRUE)
AS
SELECT
    sp.provider_id,
    sp.name_bn,
    sp.name_en,
    sp.address,
    sp.public_phone,
    l.district,
    l.area,
    l.latitude,
    l.longitude,
    h.hospital_type,
    h.emergency_department,
    h.ambulance_service,
    sp.verification_status,
    sp.last_verified_at,
    sp.source_url
FROM service_providers sp
JOIN hospitals h
    ON h.provider_id = sp.provider_id
JOIN locations l
    ON l.location_id = sp.location_id
WHERE sp.provider_type = 'HOSPITAL'
  AND sp.verification_status = 'VERIFIED'
  AND sp.is_published = TRUE
  AND sp.is_demo = FALSE;


-- 2. Public ambulance directory.

CREATE VIEW public_ambulance_directory
WITH (security_barrier = TRUE)
AS
SELECT
    sp.provider_id,
    sp.name_bn,
    sp.name_en,
    sp.address,
    sp.public_phone,
    l.district,
    l.area,
    l.latitude,
    l.longitude,
    ap.service_area,
    ap.service_capabilities,
    sp.verification_status,
    sp.last_verified_at,
    sp.source_url
FROM service_providers sp
JOIN ambulance_providers ap
    ON ap.provider_id = sp.provider_id
JOIN locations l
    ON l.location_id = sp.location_id
WHERE sp.provider_type = 'AMBULANCE'
  AND sp.verification_status = 'VERIFIED'
  AND sp.is_published = TRUE
  AND sp.is_demo = FALSE;


-- 3. Public emergency hotline directory.

CREATE VIEW public_hotline_directory
WITH (security_barrier = TRUE)
AS
SELECT
    hotline_id,
    service_name_bn,
    service_name_en,
    phone_number,
    source_url,
    verification_status,
    last_verified_at
FROM emergency_hotlines
WHERE verification_status = 'VERIFIED'
  AND is_published = TRUE;


-- 4. Remove unnecessary direct privileges.

REVOKE ALL PRIVILEGES
ON ALL TABLES IN SCHEMA public
FROM PUBLIC, abhoy_app;

REVOKE ALL PRIVILEGES
ON ALL SEQUENCES IN SCHEMA public
FROM PUBLIC, abhoy_app;

REVOKE EXECUTE
ON ALL FUNCTIONS IN SCHEMA public
FROM PUBLIC, abhoy_app;


-- 5. Grant restricted public directory access.

GRANT SELECT ON
    public_hospital_directory,
    public_ambulance_directory,
    public_hotline_directory
TO abhoy_app;


-- 6. Secure privileges of future objects.

ALTER DEFAULT PRIVILEGES
FOR ROLE abhoy_owner
IN SCHEMA public
REVOKE ALL ON TABLES FROM PUBLIC;

ALTER DEFAULT PRIVILEGES
FOR ROLE abhoy_owner
REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;

COMMIT;
