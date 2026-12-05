-- ABHOY - Publication Integrity Test Suite
-- Tests: TC-DB-14 through TC-DB-20
-- Synthetic transaction-only data.

\set ON_ERROR_STOP on

BEGIN;

SET LOCAL ROLE abhoy_owner;

DO $$
DECLARE
    v_admin UUID;
    v_location UUID;
    v_provider UUID;
    v_non_demo_provider UUID;
    v_hotline UUID;
    v_message TEXT;
BEGIN

    -- Prepare synthetic test fixtures.

    INSERT INTO users (
        full_name, email, password_hash, role
    )
    VALUES (
        'Publication Test Administrator',
        gen_random_uuid()::TEXT || '@example.invalid',
        'NOT_A_REAL_PASSWORD_HASH',
        'ADMIN'
    )
    RETURNING user_id INTO v_admin;

    INSERT INTO locations (
        district, area, latitude, longitude
    )
    VALUES (
        'Dhaka', 'Publication Test Area',
        23.750000, 90.400000
    )
    RETURNING location_id INTO v_location;

    INSERT INTO service_providers (
        location_id, provider_type,
        name_en, is_demo
    )
    VALUES (
        v_location, 'HOSPITAL',
        'Synthetic Publication Hospital', TRUE
    )
    RETURNING provider_id INTO v_provider;

    INSERT INTO hospitals (provider_id)
    VALUES (v_provider);

    INSERT INTO emergency_hotlines (
        service_name_bn,
        service_name_en,
        phone_number,
        source_url
    )
    VALUES (
        'SYNTHETIC TEST ONLY',
        'Synthetic Publication Hotline',
        'NOT-DIALABLE',
        'https://example.invalid/hotline'
    )
    RETURNING hotline_id INTO v_hotline;

    SET CONSTRAINTS ALL IMMEDIATE;

    -- TC-DB-14: Direct verification without history.

    BEGIN

        UPDATE service_providers
        SET verification_status = 'VERIFIED'
        WHERE provider_id = v_provider;

        RAISE EXCEPTION
            'FAIL TC-DB-14: Direct verification accepted';

    EXCEPTION
        WHEN check_violation THEN

            GET STACKED DIAGNOSTICS
                v_message = MESSAGE_TEXT;

            IF v_message <>
                'Verification status does not match history'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-14: Direct verification rejected';

    END;

    -- TC-DB-15: Unverified publication.

    SET CONSTRAINTS ALL DEFERRED;

    INSERT INTO service_providers (
        location_id, provider_type,
        name_en, is_demo
    )
    VALUES (
        v_location, 'HOSPITAL',
        'Transaction Only Publication Fixture', FALSE
    )
    RETURNING provider_id INTO v_non_demo_provider;

    INSERT INTO hospitals (provider_id)
    VALUES (v_non_demo_provider);

    SET CONSTRAINTS ALL IMMEDIATE;

    BEGIN

        UPDATE service_providers
        SET is_published = TRUE WHERE provider_id = v_non_demo_provider;

        RAISE EXCEPTION
            'FAIL TC-DB-15: Unverified publication accepted';

    EXCEPTION
        WHEN check_violation THEN

            RAISE NOTICE
                'PASS TC-DB-15: Unverified publication rejected';

    END;

    -- TC-DB-16: Valid verification history.

    SET CONSTRAINTS ALL DEFERRED;

    INSERT INTO verification_records (
        provider_id, verified_by,
        source_url, status
    )
    VALUES (
        v_provider, v_admin,
        'https://example.invalid/evidence',
        'VERIFIED'
    );

    SET CONSTRAINTS ALL IMMEDIATE;

    IF NOT EXISTS (
        SELECT 1
        FROM service_providers
        WHERE provider_id = v_provider
          AND verification_status = 'VERIFIED'
          AND last_verified_at IS NOT NULL
          AND is_published = FALSE
    ) THEN
        RAISE EXCEPTION
            'FAIL TC-DB-16: Valid verification failed';
    END IF;

    RAISE NOTICE
        'PASS TC-DB-16: Valid verification accepted';

    -- TC-DB-17: Timestamp manipulation.

    BEGIN

        UPDATE service_providers
        SET last_verified_at =
            last_verified_at + INTERVAL '1 day'
        WHERE provider_id = v_provider;

        RAISE EXCEPTION
            'FAIL TC-DB-17: Timestamp manipulation accepted';

    EXCEPTION
        WHEN check_violation THEN

            GET STACKED DIAGNOSTICS
                v_message = MESSAGE_TEXT;

            IF v_message <>
                'Verification timestamp does not match history'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-17: Timestamp manipulation rejected';

    END;

    -- TC-DB-18: Evidence manipulation.

    BEGIN

        UPDATE service_providers
        SET source_url =
            'https://example.invalid/altered'
        WHERE provider_id = v_provider;

        RAISE EXCEPTION
            'FAIL TC-DB-18: Evidence manipulation accepted';

    EXCEPTION
        WHEN check_violation THEN

            GET STACKED DIAGNOSTICS
                v_message = MESSAGE_TEXT;

            IF v_message <>
                'Verification source does not match history'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-18: Evidence manipulation rejected';

    END;

    -- TC-DB-19: Verified demo publication.

    BEGIN

        UPDATE service_providers
        SET is_published = TRUE
        WHERE provider_id = v_provider;

        RAISE EXCEPTION
            'FAIL TC-DB-19: Demo publication accepted';

    EXCEPTION
        WHEN check_violation THEN

            RAISE NOTICE
                'PASS TC-DB-19: Demo publication rejected';

    END;

    -- TC-DB-20: Direct hotline verification.

    BEGIN

        UPDATE emergency_hotlines
        SET verification_status = 'VERIFIED'
        WHERE hotline_id = v_hotline;

        RAISE EXCEPTION
            'FAIL TC-DB-20: Direct hotline verification accepted';

    EXCEPTION
        WHEN check_violation THEN

            GET STACKED DIAGNOSTICS
                v_message = MESSAGE_TEXT;

            IF v_message <>
                'Verification status does not match history'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-20: Direct hotline verification rejected';

    END;

    RAISE NOTICE
        'SUCCESS: All 7 publication integrity tests passed';

END;
$$;

ROLLBACK;

SELECT COUNT(*) AS remaining_test_locations
FROM locations
WHERE area = 'Publication Test Area';


