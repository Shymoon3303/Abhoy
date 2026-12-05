-- ABHOY - Information Report Integrity Test Suite
-- Tests: TC-DB-21 through TC-DB-30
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
    v_report UUID;
    v_message TEXT;
    v_constraint TEXT;
BEGIN

    -- Prepare synthetic users.

    INSERT INTO users (
        full_name, email, password_hash, role
    )
    VALUES (
        'Report Test Admin',
        gen_random_uuid()::TEXT || '@example.invalid',
        'NOT_A_REAL_PASSWORD_HASH',
        'ADMIN'
    )
    RETURNING user_id INTO v_admin;

    INSERT INTO users (
        full_name, email, password_hash, role
    )
    VALUES (
        'Report Test User',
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
        'Report Test Inactive Admin',
        gen_random_uuid()::TEXT || '@example.invalid',
        'NOT_A_REAL_PASSWORD_HASH',
        'ADMIN', FALSE
    )
    RETURNING user_id INTO v_inactive_admin;


    -- Prepare synthetic service records.

    INSERT INTO locations (
        district, area, latitude, longitude
    )
    VALUES (
        'Dhaka', 'Report Test Area',
        23.750000, 90.400000
    )
    RETURNING location_id INTO v_location;

    INSERT INTO service_providers (
        location_id, provider_type,
        name_en, is_demo
    )
    VALUES (
        v_location, 'HOSPITAL',
        'Synthetic Report Test Hospital', TRUE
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
        'Synthetic Report Test Hotline',
        'NOT-DIALABLE',
        'https://example.invalid/hotline'
    )
    RETURNING hotline_id INTO v_hotline;

    SET CONSTRAINTS ALL IMMEDIATE;


    -- TC-DB-21: Valid guest report.

    INSERT INTO information_reports (
        provider_id, description
    )
    VALUES (
        v_provider,
        'Synthetic incorrect information report'
    )
    RETURNING report_id INTO v_report;

    IF NOT EXISTS (
        SELECT 1
        FROM information_reports
        WHERE report_id = v_report
          AND status = 'PENDING'
          AND submitted_by IS NULL
          AND reviewed_by IS NULL
          AND reviewed_at IS NULL
    ) THEN
        RAISE EXCEPTION
            'FAIL TC-DB-21: Invalid guest report state';
    END IF;

    RAISE NOTICE
        'PASS TC-DB-21: Guest report accepted';


    -- TC-DB-22: Empty description.

    BEGIN

        INSERT INTO information_reports (
            provider_id, description
        )
        VALUES (v_provider, '   ');

        RAISE EXCEPTION
            'FAIL TC-DB-22: Empty description accepted';

    EXCEPTION
        WHEN check_violation THEN

            GET STACKED DIAGNOSTICS
                v_constraint = CONSTRAINT_NAME;

            IF v_constraint IS DISTINCT FROM
                'chk_report_description'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-22: Empty description rejected';

    END;


    -- TC-DB-23: Both report targets.

    BEGIN

        INSERT INTO information_reports (
            provider_id, hotline_id, description
        )
        VALUES (
            v_provider, v_hotline,
            'Invalid multiple target report'
        );

        RAISE EXCEPTION
            'FAIL TC-DB-23: Multiple targets accepted';

    EXCEPTION
        WHEN check_violation THEN

            GET STACKED DIAGNOSTICS
                v_constraint = CONSTRAINT_NAME;

            IF v_constraint IS DISTINCT FROM
                'valid_report_target'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-23: Multiple targets rejected';

    END;


    -- TC-DB-24: Invalid initial status.

    BEGIN

        INSERT INTO information_reports (
            provider_id, description,
            status, reviewed_by, reviewed_at
        )
        VALUES (
            v_provider, 'Invalid initial status',
            'RESOLVED', v_admin, NOW()
        );

        RAISE EXCEPTION
            'FAIL TC-DB-24: Invalid status accepted';

    EXCEPTION
        WHEN check_violation THEN

            GET STACKED DIAGNOSTICS
                v_message = MESSAGE_TEXT;

            IF v_message <>
                'New reports must have pending status'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-24: Invalid initial status rejected';

    END;


    -- TC-DB-25: Regular user review.

    BEGIN

        UPDATE information_reports
        SET
            status = 'IN_REVIEW',
            reviewed_by = v_user
        WHERE report_id = v_report;

        RAISE EXCEPTION
            'FAIL TC-DB-25: Regular user review accepted';

    EXCEPTION
        WHEN insufficient_privilege THEN

            GET STACKED DIAGNOSTICS
                v_message = MESSAGE_TEXT;

            IF v_message <>
                'Report review requires an active administrator'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-25: Regular user review rejected';

    END;


    -- TC-DB-26: Inactive admin review.

    BEGIN

        UPDATE information_reports
        SET
            status = 'IN_REVIEW',
            reviewed_by = v_inactive_admin
        WHERE report_id = v_report;

        RAISE EXCEPTION
            'FAIL TC-DB-26: Inactive admin review accepted';

    EXCEPTION
        WHEN insufficient_privilege THEN

            GET STACKED DIAGNOSTICS
                v_message = MESSAGE_TEXT;

            IF v_message <>
                'Report review requires an active administrator'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-26: Inactive admin review rejected';

    END;


    -- TC-DB-27: Invalid status transition.

    BEGIN

        UPDATE information_reports
        SET
            status = 'RESOLVED',
            reviewed_by = v_admin
        WHERE report_id = v_report;

        RAISE EXCEPTION
            'FAIL TC-DB-27: Invalid transition accepted';

    EXCEPTION
        WHEN check_violation THEN

            GET STACKED DIAGNOSTICS
                v_message = MESSAGE_TEXT;

            IF v_message <>
                'Invalid report status transition'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-27: Invalid transition rejected';

    END;


    -- TC-DB-28: Valid administrative review.

    UPDATE information_reports
    SET
        status = 'IN_REVIEW',
        reviewed_by = v_admin
    WHERE report_id = v_report;

    IF NOT EXISTS (
        SELECT 1
        FROM information_reports
        WHERE report_id = v_report
          AND status = 'IN_REVIEW'
          AND reviewed_by = v_admin
          AND reviewed_at IS NOT NULL
    ) THEN
        RAISE EXCEPTION
            'FAIL TC-DB-28: Review failed';
    END IF;

    RAISE NOTICE
        'PASS TC-DB-28: Valid admin review accepted';


    -- TC-DB-29: Resolve report.

    UPDATE information_reports
    SET
        status = 'RESOLVED',
        reviewed_by = v_admin
    WHERE report_id = v_report;

    IF NOT EXISTS (
        SELECT 1
        FROM information_reports
        WHERE report_id = v_report
          AND status = 'RESOLVED'
          AND reviewed_by = v_admin
          AND reviewed_at IS NOT NULL
    ) THEN
        RAISE EXCEPTION
            'FAIL TC-DB-29: Resolution failed';
    END IF;

    RAISE NOTICE
        'PASS TC-DB-29: Report resolution accepted';


    -- TC-DB-30: Closed report protection.

    BEGIN

        UPDATE information_reports
        SET status = 'IN_REVIEW'
        WHERE report_id = v_report;

        RAISE EXCEPTION
            'FAIL TC-DB-30: Closed report reopened';

    EXCEPTION
        WHEN SQLSTATE '55000' THEN

            GET STACKED DIAGNOSTICS
                v_message = MESSAGE_TEXT;

            IF v_message <>
                'Closed reports cannot be modified'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-30: Closed report protected';

    END;

    RAISE NOTICE
        'SUCCESS: All 10 report integrity tests passed';

END;
$$;

ROLLBACK;

SELECT COUNT(*) AS remaining_test_locations
FROM locations
WHERE area = 'Report Test Area';

