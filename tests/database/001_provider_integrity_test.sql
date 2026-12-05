-- ABHOY - Provider Integrity Test Suite
-- Tests: TC-DB-01 through TC-DB-05
-- All records are synthetic and rolled back.

\set ON_ERROR_STOP on

BEGIN;

SET LOCAL ROLE abhoy_owner;

DO $$
DECLARE
    v_location UUID;
    v_provider UUID;
    v_constraint_message TEXT;
BEGIN

    INSERT INTO locations (
        district, area, latitude, longitude
    )
    VALUES (
        'Dhaka', 'Automated Test Area',
        23.750000, 90.400000
    )
    RETURNING location_id INTO v_location;

    -- TC-DB-01: Valid hospital

    BEGIN

        SET CONSTRAINTS ALL DEFERRED;

        INSERT INTO service_providers (
            location_id, provider_type,
            name_en, is_demo
        )
        VALUES (
            v_location, 'HOSPITAL',
            'Test Hospital', TRUE
        )
        RETURNING provider_id INTO v_provider;

        INSERT INTO hospitals (provider_id)
        VALUES (v_provider);

        SET CONSTRAINTS ALL IMMEDIATE;

        RAISE NOTICE
            'PASS TC-DB-01: Valid hospital accepted';

    END;

    -- TC-DB-02: Valid ambulance

    BEGIN

        SET CONSTRAINTS ALL DEFERRED;

        INSERT INTO service_providers (
            location_id, provider_type,
            name_en, is_demo
        )
        VALUES (
            v_location, 'AMBULANCE',
            'Test Ambulance', TRUE
        )
        RETURNING provider_id INTO v_provider;

        INSERT INTO ambulance_providers (
            provider_id
        )
        VALUES (v_provider);

        SET CONSTRAINTS ALL IMMEDIATE;

        RAISE NOTICE
            'PASS TC-DB-02: Valid ambulance accepted';

    END;

    -- TC-DB-03: Incorrect subtype

    BEGIN

        SET CONSTRAINTS ALL DEFERRED;

        INSERT INTO service_providers (
            location_id, provider_type,
            name_en, is_demo
        )
        VALUES (
            v_location, 'HOSPITAL',
            'Invalid Subtype Test', TRUE
        )
        RETURNING provider_id INTO v_provider;

        INSERT INTO ambulance_providers (
            provider_id
        )
        VALUES (v_provider);

        SET CONSTRAINTS ALL IMMEDIATE;

        RAISE EXCEPTION
            'FAIL TC-DB-03: Incorrect subtype accepted';

    EXCEPTION
        WHEN check_violation THEN

            GET STACKED DIAGNOSTICS
                v_constraint_message = MESSAGE_TEXT;

            IF v_constraint_message NOT LIKE
                'Invalid subtype for provider %'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-03: Incorrect subtype rejected';

    END;

    -- TC-DB-04: Missing subtype

    BEGIN

        SET CONSTRAINTS ALL DEFERRED;

        INSERT INTO service_providers (
            location_id, provider_type,
            name_en, is_demo
        )
        VALUES (
            v_location, 'HOSPITAL',
            'Missing Subtype Test', TRUE
        );

        SET CONSTRAINTS ALL IMMEDIATE;

        RAISE EXCEPTION
            'FAIL TC-DB-04: Missing subtype accepted';

    EXCEPTION
        WHEN check_violation THEN

            GET STACKED DIAGNOSTICS
                v_constraint_message = MESSAGE_TEXT;

            IF v_constraint_message NOT LIKE
                'Invalid subtype for provider %'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-04: Missing subtype rejected';

    END;

    -- TC-DB-05: Both subtypes

    BEGIN

        SET CONSTRAINTS ALL DEFERRED;

        INSERT INTO service_providers (
            location_id, provider_type,
            name_en, is_demo
        )
        VALUES (
            v_location, 'HOSPITAL',
            'Multiple Subtype Test', TRUE
        )
        RETURNING provider_id INTO v_provider;

        INSERT INTO hospitals (provider_id)
        VALUES (v_provider);

        INSERT INTO ambulance_providers (
            provider_id
        )
        VALUES (v_provider);

        SET CONSTRAINTS ALL IMMEDIATE;

        RAISE EXCEPTION
            'FAIL TC-DB-05: Multiple subtypes accepted';

    EXCEPTION
        WHEN check_violation THEN

            GET STACKED DIAGNOSTICS
                v_constraint_message = MESSAGE_TEXT;

            IF v_constraint_message NOT LIKE
                'Invalid subtype for provider %'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-05: Multiple subtypes rejected';

    END;

    RAISE NOTICE
        'SUCCESS: All 5 provider integrity tests passed';

END;
$$;

ROLLBACK;

-- Confirm cleanup.

SELECT COUNT(*) AS remaining_test_locations
FROM locations
WHERE area = 'Automated Test Area';

