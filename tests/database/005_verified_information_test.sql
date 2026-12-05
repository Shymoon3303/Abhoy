-- ABHOY - Verified Information Protection Test Suite
-- Tests: TC-DB-31 through TC-DB-40
-- Synthetic data only. All changes are rolled back.

\set ON_ERROR_STOP on

BEGIN;

SET LOCAL ROLE abhoy_owner;

DO $$
DECLARE
    v_admin UUID;
    v_location UUID;
    v_hospital UUID;
    v_ambulance UUID;
    v_hotline UUID;
    v_type UUID;
    v_message TEXT;
BEGIN

    -- Prepare synthetic administrator.

    INSERT INTO users (
        full_name, email, password_hash, role
    )
    VALUES (
        'Protection Test Admin',
        gen_random_uuid()::TEXT || '@example.invalid',
        'NOT_A_REAL_PASSWORD_HASH',
        'ADMIN'
    )
    RETURNING user_id INTO v_admin;


    -- Prepare synthetic location.

    INSERT INTO locations (
        district, area, latitude, longitude
    )
    VALUES (
        'Dhaka', 'Protection Test Area',
        23.750000, 90.400000
    )
    RETURNING location_id INTO v_location;


    -- Prepare hospital.

    INSERT INTO service_providers (
        location_id, provider_type,
        name_en, address, is_demo
    )
    VALUES (
        v_location, 'HOSPITAL',
        'Synthetic Protection Hospital',
        'Synthetic Test Address',
        TRUE
    )
    RETURNING provider_id INTO v_hospital;

    INSERT INTO hospitals (
        provider_id, emergency_department
    )
    VALUES (v_hospital, TRUE);


    -- Prepare ambulance provider.

    INSERT INTO service_providers (
        location_id, provider_type,
        name_en, is_demo
    )
    VALUES (
        v_location, 'AMBULANCE',
        'Synthetic Protection Ambulance',
        TRUE
    )
    RETURNING provider_id INTO v_ambulance;

    INSERT INTO ambulance_providers (
        provider_id, service_capabilities
    )
    VALUES (
        v_ambulance,
        'Synthetic basic capability'
    );


    -- Prepare ambulance category.

    INSERT INTO ambulance_types (
        type_name, description
    )
    VALUES (
        'Synthetic Test Type ' || gen_random_uuid()::TEXT,
        'Synthetic test category'
    )
    RETURNING type_id INTO v_type;

    INSERT INTO provider_ambulance_types (
        provider_id, type_id
    )
    VALUES (v_ambulance, v_type);


    -- Prepare synthetic hotline.

    INSERT INTO emergency_hotlines (
        service_name_bn,
        service_name_en,
        phone_number,
        source_url
    )
    VALUES (
        'SYNTHETIC TEST ONLY',
        'Synthetic Protection Hotline',
        'NOT-DIALABLE',
        'https://example.invalid/hotline'
    )
    RETURNING hotline_id INTO v_hotline;


    -- Verify all synthetic service records.

    INSERT INTO verification_records (
        provider_id, verified_by,
        source_url, status
    )
    VALUES
    (
        v_hospital, v_admin,
        'https://example.invalid/hospital',
        'VERIFIED'
    ),
    (
        v_ambulance, v_admin,
        'https://example.invalid/ambulance',
        'VERIFIED'
    );

    INSERT INTO hotline_verification_records (
        hotline_id, verified_by,
        source_url, status
    )
    VALUES (
        v_hotline, v_admin,
        'https://example.invalid/hotline',
        'VERIFIED'
    );

    SET CONSTRAINTS ALL IMMEDIATE;


    -- TC-DB-31: Phone modification.

    BEGIN

        UPDATE service_providers
        SET public_phone = 'NOT-DIALABLE'
        WHERE provider_id = v_hospital;

        RAISE EXCEPTION
            'FAIL TC-DB-31: Phone modification accepted';

    EXCEPTION
        WHEN check_violation THEN

            GET STACKED DIAGNOSTICS
                v_message = MESSAGE_TEXT;

            IF v_message <>
                'Verified provider requires reverification before modification'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-31: Provider phone protected';

    END;


    -- TC-DB-32: Address modification.

    BEGIN

        UPDATE service_providers
        SET address = 'Modified Synthetic Address'
        WHERE provider_id = v_hospital;

        RAISE EXCEPTION
            'FAIL TC-DB-32: Address modification accepted';

    EXCEPTION
        WHEN check_violation THEN

            GET STACKED DIAGNOSTICS
                v_message = MESSAGE_TEXT;

            IF v_message <>
                'Verified provider requires reverification before modification'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-32: Provider address protected';

    END;


    -- TC-DB-33: Provider name modification.

    BEGIN

        UPDATE service_providers
        SET name_en = 'Modified Synthetic Hospital'
        WHERE provider_id = v_hospital;

        RAISE EXCEPTION
            'FAIL TC-DB-33: Name modification accepted';

    EXCEPTION
        WHEN check_violation THEN

            GET STACKED DIAGNOSTICS
                v_message = MESSAGE_TEXT;

            IF v_message <>
                'Verified provider requires reverification before modification'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-33: Provider name protected';

    END;


    -- TC-DB-34: Location modification.

    BEGIN

        UPDATE locations
        SET latitude = 23.760000
        WHERE location_id = v_location;

        RAISE EXCEPTION
            'FAIL TC-DB-34: Location modification accepted';

    EXCEPTION
        WHEN check_violation THEN

            GET STACKED DIAGNOSTICS
                v_message = MESSAGE_TEXT;

            IF v_message <>
                'Location belongs to a verified provider'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-34: Verified location protected';

    END;


    -- TC-DB-35: Hospital capability modification.

    BEGIN

        UPDATE hospitals
        SET emergency_department = FALSE
        WHERE provider_id = v_hospital;

        RAISE EXCEPTION
            'FAIL TC-DB-35: Hospital modification accepted';

    EXCEPTION
        WHEN check_violation THEN

            GET STACKED DIAGNOSTICS
                v_message = MESSAGE_TEXT;

            IF v_message <>
                'Verified provider subtype requires reverification'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-35: Hospital capability protected';

    END;


    -- TC-DB-36: Ambulance capability modification.

    BEGIN

        UPDATE ambulance_providers
        SET service_capabilities =
            'Modified synthetic capability'
        WHERE provider_id = v_ambulance;

        RAISE EXCEPTION
            'FAIL TC-DB-36: Ambulance modification accepted';

    EXCEPTION
        WHEN check_violation THEN

            GET STACKED DIAGNOSTICS
                v_message = MESSAGE_TEXT;

            IF v_message <>
                'Verified provider subtype requires reverification'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-36: Ambulance capability protected';

    END;


    -- TC-DB-37: Hotline phone modification.

    BEGIN

        UPDATE emergency_hotlines
        SET phone_number = 'INVALID-TEST-PHONE'
        WHERE hotline_id = v_hotline;

        RAISE EXCEPTION
            'FAIL TC-DB-37: Hotline modification accepted';

    EXCEPTION
        WHEN check_violation THEN

            GET STACKED DIAGNOSTICS
                v_message = MESSAGE_TEXT;

            IF v_message <>
                'Verified hotline requires reverification before modification'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-37: Hotline phone protected';

    END;


    -- TC-DB-38: Authorized reverification workflow.

    SET CONSTRAINTS ALL DEFERRED;

    INSERT INTO verification_records (
        provider_id, verified_by,
        source_url, status
    )
    VALUES (
        v_hospital, v_admin,
        'https://example.invalid/hospital',
        'NEEDS_REVERIFICATION'
    );

    UPDATE service_providers
    SET address = 'Updated Synthetic Address'
    WHERE provider_id = v_hospital;

    SET CONSTRAINTS ALL IMMEDIATE;

    IF NOT EXISTS (
        SELECT 1
        FROM service_providers
        WHERE provider_id = v_hospital
          AND address = 'Updated Synthetic Address'
          AND verification_status = 'NEEDS_REVERIFICATION'
          AND is_published = FALSE
    ) THEN
        RAISE EXCEPTION
            'FAIL TC-DB-38: Safe modification failed';
    END IF;

    RAISE NOTICE
        'PASS TC-DB-38: Modification after invalidation accepted';


    -- TC-DB-39: Reverification of updated information.

    SET CONSTRAINTS ALL DEFERRED;

    INSERT INTO verification_records (
        provider_id, verified_by,
        source_url, status
    )
    VALUES (
        v_hospital, v_admin,
        'https://example.invalid/new-evidence',
        'VERIFIED'
    );

    SET CONSTRAINTS ALL IMMEDIATE;

    IF NOT EXISTS (
        SELECT 1
        FROM service_providers
        WHERE provider_id = v_hospital
          AND verification_status = 'VERIFIED'
          AND address = 'Updated Synthetic Address'
          AND source_url =
              'https://example.invalid/new-evidence'
          AND is_published = FALSE
    ) THEN
        RAISE EXCEPTION
            'FAIL TC-DB-39: Reverification failed';
    END IF;

    RAISE NOTICE
        'PASS TC-DB-39: Modified information reverified';


    -- TC-DB-40: Ambulance category association.

    BEGIN

        DELETE FROM provider_ambulance_types
        WHERE provider_id = v_ambulance
          AND type_id = v_type;

        RAISE EXCEPTION
            'FAIL TC-DB-40: Category removal accepted';

    EXCEPTION
        WHEN check_violation THEN

            GET STACKED DIAGNOSTICS
                v_message = MESSAGE_TEXT;

            IF v_message <>
                'Verified provider subtype requires reverification'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-40: Ambulance category association protected';

    END;

    RAISE NOTICE
        'SUCCESS: All 10 verified information protection tests passed';

END;
$$;

ROLLBACK;

SELECT COUNT(*) AS remaining_test_locations
FROM locations
WHERE area = 'Protection Test Area';

