-- ABHOY - Verification Integrity Test Suite
-- Tests: TC-DB-06 through TC-DB-13
-- Synthetic data only. All changes are rolled back.

\set ON_ERROR_STOP on

BEGIN;

SET LOCAL ROLE abhoy_owner;

DO $$
DECLARE
    v_admin UUID;
    v_user UUID;
    v_inactive_admin UUID;
    v_location UUID;
    v_provider UUID;
    v_hotline UUID;
    v_verification UUID;
    v_message TEXT;
BEGIN

    -- Prepare synthetic users.

    INSERT INTO users (
        full_name, email, password_hash, role
    )
    VALUES (
        'Test Administrator',
        gen_random_uuid()::TEXT || '@example.invalid',
        'NOT_A_REAL_PASSWORD_HASH',
        'ADMIN'
    )
    RETURNING user_id INTO v_admin;

    INSERT INTO users (
        full_name, email, password_hash, role
    )
    VALUES (
        'Test Regular User',
        gen_random_uuid()::TEXT || '@example.invalid',
        'NOT_A_REAL_PASSWORD_HASH',
        'USER'
    )
    RETURNING user_id INTO v_user;

    INSERT INTO users (
        full_name, email, password_hash,
        role, is_active
    )
    VALUES (
        'Test Inactive Administrator',
        gen_random_uuid()::TEXT || '@example.invalid',
        'NOT_A_REAL_PASSWORD_HASH',
        'ADMIN', FALSE
    )
    RETURNING user_id INTO v_inactive_admin;

    -- Prepare synthetic provider.

    INSERT INTO locations (
        district, area, latitude, longitude
    )
    VALUES (
        'Dhaka', 'Verification Test Area',
        23.750000, 90.400000
    )
    RETURNING location_id INTO v_location;

    INSERT INTO service_providers (
        location_id, provider_type,
        name_en, is_demo
    )
    VALUES (
        v_location, 'HOSPITAL',
        'Synthetic Verification Hospital',
        FALSE
    )
    RETURNING provider_id INTO v_provider;

    INSERT INTO hospitals (provider_id)
    VALUES (v_provider);

    SET CONSTRAINTS ALL IMMEDIATE;

    -- TC-DB-06: Active administrator.

    INSERT INTO verification_records (
        provider_id, verified_by,
        source_url, status
    )
    VALUES (
        v_provider, v_admin,
        'https://example.invalid/evidence',
        'VERIFIED'
    )
    RETURNING verification_id INTO v_verification;

    RAISE NOTICE
        'PASS TC-DB-06: Active admin accepted';

    -- TC-DB-07: Regular user rejected.

    BEGIN

        INSERT INTO verification_records (
            provider_id, verified_by,
            source_url, status
        )
        VALUES (
            v_provider, v_user,
            'https://example.invalid/evidence',
            'VERIFIED'
        );

        RAISE EXCEPTION
            'FAIL TC-DB-07: Regular user accepted';

    EXCEPTION
        WHEN insufficient_privilege THEN

            GET STACKED DIAGNOSTICS
                v_message = MESSAGE_TEXT;

            IF v_message <>
                'Verification requires an active administrator'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-07: Regular user rejected';

    END;

    -- TC-DB-08: Inactive administrator rejected.

    BEGIN

        INSERT INTO verification_records (
            provider_id, verified_by,
            source_url, status
        )
        VALUES (
            v_provider, v_inactive_admin,
            'https://example.invalid/evidence',
            'VERIFIED'
        );

        RAISE EXCEPTION
            'FAIL TC-DB-08: Inactive admin accepted';

    EXCEPTION
        WHEN insufficient_privilege THEN

            GET STACKED DIAGNOSTICS
                v_message = MESSAGE_TEXT;

            IF v_message <>
                'Verification requires an active administrator'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-08: Inactive admin rejected';

    END;

    -- TC-DB-09: Missing evidence rejected.

    BEGIN

        INSERT INTO verification_records (
            provider_id, verified_by,
            source_url, status
        )
        VALUES (
            v_provider, v_admin,
            '   ', 'VERIFIED'
        );

        RAISE EXCEPTION
            'FAIL TC-DB-09: Missing evidence accepted';

    EXCEPTION
        WHEN check_violation THEN

            GET STACKED DIAGNOSTICS
                v_message = MESSAGE_TEXT;

            IF v_message <>
                'Verified records require an evidence source'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-09: Missing evidence rejected';

    END;

    -- TC-DB-10: Provider synchronization.

    IF NOT EXISTS (
        SELECT 1
        FROM service_providers sp
        JOIN verification_records vr
          ON sp.provider_id = vr.provider_id
        WHERE sp.provider_id = v_provider
          AND vr.verification_id = v_verification
          AND sp.verification_status = 'VERIFIED'
          AND sp.last_verified_at = vr.verified_at
          AND sp.source_url = vr.source_url
          AND sp.is_published = FALSE
          AND sp.is_demo = FALSE
    ) THEN
        RAISE EXCEPTION
            'FAIL TC-DB-10: Provider synchronization failed';
    END IF;

    RAISE NOTICE
        'PASS TC-DB-10: Provider status synchronized';

    -- TC-DB-11: Automatic unpublishing.
    -- Non-demo fixture for transaction-only publication simulation.

    UPDATE service_providers
    SET
        is_published = TRUE
    WHERE provider_id = v_provider;

    INSERT INTO verification_records (
        provider_id, verified_by,
        source_url, status
    )
    VALUES (
        v_provider, v_admin,
        'https://example.invalid/evidence',
        'NEEDS_REVERIFICATION'
    );

    IF NOT EXISTS (
        SELECT 1
        FROM service_providers sp
        JOIN verification_records vr
          ON sp.provider_id = vr.provider_id
        WHERE sp.provider_id = v_provider
          AND vr.verification_id = v_verification
          AND sp.verification_status = 'NEEDS_REVERIFICATION'
          AND sp.last_verified_at = vr.verified_at
          AND sp.is_published = FALSE
    ) THEN
        RAISE EXCEPTION
            'FAIL TC-DB-11: Automatic unpublishing failed';
    END IF;



    RAISE NOTICE
        'PASS TC-DB-11: Provider automatically unpublished';

    -- TC-DB-12: History update and delete protection.

    BEGIN

        UPDATE verification_records
        SET verification_notes = 'Unauthorized change'
        WHERE verification_id = v_verification;

        RAISE EXCEPTION
            'FAIL TC-DB-12: History update accepted';

    EXCEPTION
        WHEN SQLSTATE '55000' THEN

            GET STACKED DIAGNOSTICS
                v_message = MESSAGE_TEXT;

            IF v_message <>
                'Verification history is append-only'
            THEN
                RAISE;
            END IF;

    END;

    BEGIN

        DELETE FROM verification_records
        WHERE verification_id = v_verification;

        RAISE EXCEPTION
            'FAIL TC-DB-12: History deletion accepted';

    EXCEPTION
        WHEN SQLSTATE '55000' THEN

            GET STACKED DIAGNOSTICS
                v_message = MESSAGE_TEXT;

            IF v_message <>
                'Verification history is append-only'
            THEN
                RAISE;
            END IF;

    END;

    RAISE NOTICE
        'PASS TC-DB-12: History update and delete rejected';

    -- TC-DB-13: Hotline synchronization.

    INSERT INTO emergency_hotlines (
        service_name_bn,
        service_name_en,
        phone_number,
        source_url
    )
    VALUES (
        'SYNTHETIC TEST ONLY',
        'Synthetic Test Hotline',
        'NOT-DIALABLE',
        'https://example.invalid/hotline'
    )
    RETURNING hotline_id INTO v_hotline;

    INSERT INTO hotline_verification_records (
        hotline_id, verified_by,
        source_url, status
    )
    VALUES (
        v_hotline, v_admin,
        'https://example.invalid/hotline-evidence',
        'VERIFIED'
    );

    IF NOT EXISTS (
        SELECT 1
        FROM emergency_hotlines h
        JOIN hotline_verification_records hv
          ON h.hotline_id = hv.hotline_id
        WHERE h.hotline_id = v_hotline
          AND h.verification_status = 'VERIFIED'
          AND h.last_verified_at = hv.verified_at
          AND h.source_url = hv.source_url
          AND h.is_published = FALSE
    ) THEN
        RAISE EXCEPTION
            'FAIL TC-DB-13: Hotline synchronization failed';
    END IF;

    RAISE NOTICE
        'PASS TC-DB-13: Hotline status synchronized';

    SET CONSTRAINTS ALL IMMEDIATE;

    RAISE NOTICE
        'SUCCESS: All 8 verification integrity tests passed';

END;
$$;

ROLLBACK;

SELECT COUNT(*) AS remaining_test_locations
FROM locations
WHERE area = 'Verification Test Area';



