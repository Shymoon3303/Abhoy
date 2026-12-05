-- ABHOY Development-Only Directory Access
-- Never execute this script in production.

\set ON_ERROR_STOP on

BEGIN;

DO $$
BEGIN
    IF current_database() <> 'abhoy_dev' THEN
        RAISE EXCEPTION
            'Development access is restricted to abhoy_dev';
    END IF;
END;
$$;

CREATE ROLE abhoy_demo_reader
    LOGIN
    NOSUPERUSER
    NOCREATEDB
    NOCREATEROLE
    NOREPLICATION
    NOBYPASSRLS;

SET LOCAL ROLE abhoy_owner;

GRANT CONNECT ON DATABASE abhoy_dev
TO abhoy_demo_reader;

CREATE SCHEMA demo AUTHORIZATION abhoy_owner;

REVOKE ALL ON SCHEMA demo FROM PUBLIC;
REVOKE ALL ON SCHEMA demo FROM abhoy_app;

GRANT USAGE ON SCHEMA demo
TO abhoy_demo_reader;


-- Development-only hospital directory.

CREATE VIEW demo.hospital_directory
WITH (security_barrier = TRUE)
AS
SELECT
    sp.provider_id,
    sp.name_bn,
    sp.name_en,
    sp.address,
    l.district,
    l.area,
    l.latitude,
    l.longitude,
    h.hospital_type,
    h.emergency_department,
    h.ambulance_service,
    sp.verification_status,
    sp.is_demo,
    FALSE AS calling_enabled
FROM public.service_providers sp
JOIN public.hospitals h
    ON h.provider_id = sp.provider_id
JOIN public.locations l
    ON l.location_id = sp.location_id
WHERE sp.is_demo = TRUE
  AND sp.is_published = FALSE
  AND sp.provider_type = 'HOSPITAL';


-- Development-only ambulance directory.

CREATE VIEW demo.ambulance_directory
WITH (security_barrier = TRUE)
AS
SELECT
    sp.provider_id,
    sp.name_bn,
    sp.name_en,
    sp.address,
    l.district,
    l.area,
    l.latitude,
    l.longitude,
    ap.service_area,
    ap.service_capabilities,
    sp.verification_status,
    sp.is_demo,
    FALSE AS calling_enabled
FROM public.service_providers sp
JOIN public.ambulance_providers ap
    ON ap.provider_id = sp.provider_id
JOIN public.locations l
    ON l.location_id = sp.location_id
WHERE sp.is_demo = TRUE
  AND sp.is_published = FALSE
  AND sp.provider_type = 'AMBULANCE';


-- Grant read-only access.

REVOKE ALL ON ALL TABLES IN SCHEMA demo
FROM PUBLIC, abhoy_app;

GRANT SELECT ON
    demo.hospital_directory,
    demo.ambulance_directory
TO abhoy_demo_reader;

COMMIT;
