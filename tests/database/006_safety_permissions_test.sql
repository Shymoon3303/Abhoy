-- ABHOY - Safety and Permission Test Suite
-- Tests: TC-DB-41 through TC-DB-48

\set ON_ERROR_STOP on

BEGIN;

SET LOCAL ROLE abhoy_owner;

DO $$
DECLARE
    v_admin UUID;
    v_location UUID;
    v_demo UUID;
    v_real UUID;
    v_type UUID;
    v_message TEXT;
BEGIN

    -- Prepare synthetic fixtures.

    INSERT INTO users (
        full_name, email, password_hash, role
    )
    VALUES (
        'Safety Test Admin',
        gen_random_uuid()::TEXT || '@example.invalid',
        'NOT_A_REAL_PASSWORD_HASH',
        'ADMIN'
    )
    RETURNING user_id INTO v_admin;

    INSERT INTO locations (
        district, area, latitude, longitude
    )
    VALUES (
        'Dhaka', 'Safety Test Area',
        23.750000, 90.400000
    )
    RETURNING location_id INTO v_location;

    INSERT INTO service_providers (
        location_id, provider_type, name_en, is_demo
    )
    VALUES (
        v_location, 'AMBULANCE',
        'Synthetic Safety Ambulance', TRUE
    )
    RETURNING provider_id INTO v_demo;

    INSERT INTO ambulance_providers (provider_id)
    VALUES (v_demo);

    INSERT INTO service_providers (
        location_id, provider_type, name_en, is_demo
    )
    VALUES (
        v_location, 'HOSPITAL',
        'Transaction Only Safety Fixture', FALSE
    )
    RETURNING provider_id INTO v_real;

    INSERT INTO hospitals (provider_id)
    VALUES (v_real);

    INSERT INTO ambulance_types (
        type_name, description
    )
    VALUES (
        'Safety Test Type ' || gen_random_uuid()::TEXT,
        'Synthetic category'
    )
    RETURNING type_id INTO v_type;

    INSERT INTO provider_ambulance_types (
        provider_id, type_id
    )
    VALUES (v_demo, v_type);

    INSERT INTO verification_records (
        provider_id, verified_by,
        source_url, status
    )
    VALUES (
        v_demo, v_admin,
        'https://example.invalid/evidence',
        'VERIFIED'
    );

    SET CONSTRAINTS ALL IMMEDIATE;


    -- TC-DB-41: Demo-to-real conversion.

    BEGIN

        UPDATE service_providers
        SET is_demo = FALSE
        WHERE provider_id = v_demo;

        RAISE EXCEPTION
            'FAIL TC-DB-41: Demo conversion accepted';

    EXCEPTION
        WHEN check_violation THEN

            GET STACKED DIAGNOSTICS
                v_message = MESSAGE_TEXT;

            IF v_message <>
                'Provider demo identity cannot be changed'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-41: Demo-to-real conversion rejected';

    END;


    -- TC-DB-42: Real-to-demo conversion.

    BEGIN

        UPDATE service_providers
        SET is_demo = TRUE
        WHERE provider_id = v_real;

        RAISE EXCEPTION
            'FAIL TC-DB-42: Real conversion accepted';

    EXCEPTION
        WHEN check_violation THEN

            GET STACKED DIAGNOSTICS
                v_message = MESSAGE_TEXT;

            IF v_message <>
                'Provider demo identity cannot be changed'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-42: Real-to-demo conversion rejected';

    END;


    -- TC-DB-43: Verified category protection.

    BEGIN

        UPDATE ambulance_types
        SET description = 'Modified category'
        WHERE type_id = v_type;

        RAISE EXCEPTION
            'FAIL TC-DB-43: Category modification accepted';

    EXCEPTION
        WHEN check_violation THEN

            GET STACKED DIAGNOSTICS
                v_message = MESSAGE_TEXT;

            IF v_message <>
                'Category is used by a verified ambulance provider'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-43: Verified category protected';

    END;

END;
$$;


-- Test application role directly.

RESET ROLE;
SET LOCAL ROLE abhoy_app;

DO $$
DECLARE
    v_count BIGINT;
BEGIN

    -- TC-DB-44: Public directory access.

    SELECT COUNT(*) INTO v_count
    FROM public_hospital_directory;

    SELECT COUNT(*) INTO v_count
    FROM public_ambulance_directory;

    SELECT COUNT(*) INTO v_count
    FROM public_hotline_directory;

    IF EXISTS (
        SELECT 1
        FROM public_ambulance_directory
        WHERE name_en = 'Synthetic Safety Ambulance'
    ) THEN
        RAISE EXCEPTION
            'FAIL TC-DB-44: Demo record exposed';
    END IF;

    RAISE NOTICE
        'PASS TC-DB-44: Public directory access allowed';


    -- TC-DB-45: Protected table access.

    IF EXISTS (
        SELECT 1
        FROM pg_catalog.pg_tables
        WHERE schemaname = 'public'
          AND has_any_column_privilege(
              current_user,
              format('%I.%I', schemaname, tablename),
              'SELECT'
          )
    ) THEN
        RAISE EXCEPTION
            'FAIL TC-DB-45: Direct table access granted';
    END IF;

    RAISE NOTICE
        'PASS TC-DB-45: Protected table access denied';


    -- TC-DB-46: Unauthorized write privileges.

    IF EXISTS (
        SELECT 1
        FROM pg_catalog.pg_tables
        WHERE schemaname = 'public'
          AND (
              has_any_column_privilege(
                  current_user,
                  format('%I.%I', schemaname, tablename),
                  'INSERT, UPDATE, REFERENCES'
              )
              OR has_table_privilege(
                  current_user,
                  format('%I.%I', schemaname, tablename),
                  'DELETE, TRUNCATE, TRIGGER'
              )
          )
    ) THEN
        RAISE EXCEPTION
            'FAIL TC-DB-46: Unauthorized privileges granted';
    END IF;

    RAISE NOTICE
        'PASS TC-DB-46: Unauthorized write privileges denied';


    -- TC-DB-47: Schema modification.

    IF has_schema_privilege(
        current_user, 'public', 'CREATE'
    )
    OR has_database_privilege(
        current_user, current_database(), 'CREATE'
    )
    OR pg_has_role(
        current_user, 'abhoy_owner', 'MEMBER'
    )
    THEN
        RAISE EXCEPTION
            'FAIL TC-DB-47: Excessive schema privileges';
    END IF;

    RAISE NOTICE
        'PASS TC-DB-47: Schema modification denied';


    -- TC-DB-48: Internal function privileges.

    IF EXISTS (
        SELECT 1
        FROM pg_proc p
        JOIN pg_namespace n
          ON n.oid = p.pronamespace
        WHERE n.nspname = 'public'
          AND has_function_privilege(
              current_user, p.oid, 'EXECUTE'
          )
    ) THEN
        RAISE EXCEPTION
            'FAIL TC-DB-48: Internal function access granted';
    END IF;

    RAISE NOTICE
        'PASS TC-DB-48: Internal function access denied';

    RAISE NOTICE
        'SUCCESS: All 8 safety and permission tests passed';

END;
$$;

ROLLBACK;

SELECT COUNT(*) AS remaining_test_locations
FROM locations
WHERE area = 'Safety Test Area';

