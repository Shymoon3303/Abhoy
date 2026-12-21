-- ABHOY - General Database and Dataset Test Suite
-- Tests: TC-DB-49 through TC-DB-58
-- All temporary test changes are rolled back.

\set ON_ERROR_STOP on

BEGIN;

SET LOCAL ROLE abhoy_owner;

-- Default: strict pristine seed assertions; opt in for the existing mutable local demo.
\if :{?mutable_demo}
\else
\set mutable_demo false
\endif
\if :mutable_demo
SELECT set_config('abhoy.mutable_demo', 'true', true);
\else
SELECT set_config('abhoy.mutable_demo', 'false', true);
\endif

DO $$
DECLARE
    v_user UUID;
    v_email TEXT;
    v_constraint TEXT;
    v_old_time TIMESTAMPTZ;
    v_new_time TIMESTAMPTZ;
    v_bangla TEXT;
    v_stored_text TEXT;
BEGIN

    v_email :=
        gen_random_uuid()::TEXT ||
        '@example.invalid';


    -- Prepare temporary user.

    INSERT INTO users (
        full_name,
        email,
        password_hash,
        updated_at
    )
    VALUES (
        'General Test User',
        v_email,
        'NOT_A_REAL_PASSWORD_HASH',
        CURRENT_TIMESTAMP - INTERVAL '1 day'
    )
    RETURNING user_id, updated_at
    INTO v_user, v_old_time;


    -- TC-DB-49: Case-insensitive email uniqueness.

    BEGIN

        INSERT INTO users (
            full_name,
            email,
            password_hash
        )
        VALUES (
            'Duplicate Email Test',
            UPPER(v_email),
            'NOT_A_REAL_PASSWORD_HASH'
        );

        RAISE EXCEPTION
            'FAIL TC-DB-49: Duplicate email accepted';

    EXCEPTION
        WHEN unique_violation THEN

            GET STACKED DIAGNOSTICS
                v_constraint = CONSTRAINT_NAME;

            IF v_constraint IS DISTINCT FROM
                'uq_users_email_lower'
            THEN
                RAISE;
            END IF;

            RAISE NOTICE
                'PASS TC-DB-49: Case-insensitive uniqueness';

    END;


    -- TC-DB-50: Invalid latitude.

    BEGIN

        INSERT INTO locations (
            district, area, latitude, longitude
        )
        VALUES (
            'Dhaka', 'General Test Area',
            95.000000, 90.400000
        );

        RAISE EXCEPTION
            'FAIL TC-DB-50: Invalid latitude accepted';

    EXCEPTION
        WHEN check_violation THEN

            RAISE NOTICE
                'PASS TC-DB-50: Invalid latitude rejected';

    END;


    -- TC-DB-51: Invalid longitude.

    BEGIN

        INSERT INTO locations (
            district, area, latitude, longitude
        )
        VALUES (
            'Dhaka', 'General Test Area',
            23.750000, 190.000000
        );

        RAISE EXCEPTION
            'FAIL TC-DB-51: Invalid longitude accepted';

    EXCEPTION
        WHEN check_violation THEN

            RAISE NOTICE
                'PASS TC-DB-51: Invalid longitude rejected';

    END;


    -- TC-DB-52: Foreign key integrity.

    BEGIN

        INSERT INTO emergency_contacts (
            user_id,
            contact_name,
            phone_number
        )
        VALUES (
            gen_random_uuid(),
            'Synthetic Contact',
            'NOT-DIALABLE'
        );

        RAISE EXCEPTION
            'FAIL TC-DB-52: Invalid foreign key accepted';

    EXCEPTION
        WHEN foreign_key_violation THEN

            RAISE NOTICE
                'PASS TC-DB-52: Invalid foreign key rejected';

    END;


    -- TC-DB-53: Invalid user role.

    BEGIN

        UPDATE users
        SET role = 'INVALID_ROLE'
        WHERE user_id = v_user;

        RAISE EXCEPTION
            'FAIL TC-DB-53: Invalid role accepted';

    EXCEPTION
        WHEN check_violation THEN

            RAISE NOTICE
                'PASS TC-DB-53: Invalid user role rejected';

    END;


    -- TC-DB-54: Automatic timestamp update.

    UPDATE users
    SET full_name = 'Updated General Test User'
    WHERE user_id = v_user
    RETURNING updated_at INTO v_new_time;

    IF v_new_time <= v_old_time THEN

        RAISE EXCEPTION
            'FAIL TC-DB-54: Timestamp was not updated';

    END IF;

    RAISE NOTICE
        'PASS TC-DB-54: Automatic timestamp update';


    -- TC-DB-55: Bangla Unicode round-trip.
    -- Unicode escapes avoid console encoding dependency.

    v_bangla := U&'\0985\09AD\09DF';

    UPDATE users
    SET full_name = v_bangla
    WHERE user_id = v_user;

    SELECT full_name
    INTO v_stored_text
    FROM users
    WHERE user_id = v_user;

    IF v_stored_text IS DISTINCT FROM v_bangla
       OR CHAR_LENGTH(v_stored_text) <> 3
       OR OCTET_LENGTH(v_stored_text) <> 9
       OR current_setting('server_encoding') <> 'UTF8'
    THEN

        RAISE EXCEPTION
            'FAIL TC-DB-55: Unicode validation failed';

    END IF;

    RAISE NOTICE
        'PASS TC-DB-55: Bangla Unicode storage verified';


    -- TC-DB-56: Check the original seed identities even if admin-added rows exist.
    IF current_setting('abhoy.mutable_demo', true) = 'true' THEN
        IF (SELECT COUNT(*) FROM locations) <> 10
           OR (SELECT COUNT(*) FROM ambulance_types) <> 3
           OR (SELECT COUNT(*) FROM provider_ambulance_types) <> 10
           OR (SELECT COUNT(*) FROM service_providers WHERE provider_type='HOSPITAL') <> (SELECT COUNT(*) FROM hospitals)
           OR (SELECT COUNT(*) FROM service_providers WHERE provider_type='AMBULANCE') <> (SELECT COUNT(*) FROM ambulance_providers)
           OR (SELECT COUNT(*) FROM service_providers) <>
               ((SELECT COUNT(*) FROM hospitals) + (SELECT COUNT(*) FROM ambulance_providers))
        THEN RAISE EXCEPTION 'FAIL TC-DB-56: Mutable dataset structural counts inconsistent'; END IF;

        IF EXISTS (
          WITH areas(area) AS (
            VALUES ('Dhanmondi'),('Mirpur'),('Uttara'),('Gulshan'),('Banani'),
                   ('Rampura'),('Badda'),('Mohammadpur'),('Motijheel'),('Tejgaon')
          ), expected AS (
            SELECT area, 'HOSPITAL' AS kind,
                   'ABHOY DEMO Hospital - ' || area || ' ' || LPAD(n::text,2,'0') AS name
            FROM areas CROSS JOIN generate_series(1,2) AS n
            UNION ALL
            SELECT area, 'AMBULANCE', 'ABHOY DEMO Ambulance - ' || area FROM areas
          )
          SELECT 1 FROM expected e WHERE (
            SELECT COUNT(*) FROM service_providers p
            JOIN locations l USING(location_id)
            WHERE p.provider_type=e.kind AND p.name_en=e.name AND l.area=e.area AND l.district='Dhaka'
              AND p.name_bn IS NOT NULL AND p.name_bn ~ U&'[\0980-\09FF]'
              AND p.name_en ~ '^[ -~]+$'
              AND ((e.kind='HOSPITAL' AND EXISTS(SELECT 1 FROM hospitals h WHERE h.provider_id=p.provider_id))
                OR (e.kind='AMBULANCE' AND EXISTS(SELECT 1 FROM provider_ambulance_types a WHERE a.provider_id=p.provider_id)))
          ) <> 1
        ) THEN RAISE EXCEPTION 'FAIL TC-DB-56: Missing, duplicate or incomplete original seed record'; END IF;
        RAISE NOTICE 'PASS TC-DB-56: Original 30 bilingual seed identities retained; mutable demo supported';
    ELSE
    -- TC-DB-56: Synthetic dataset completeness.

    IF (SELECT COUNT(*) FROM locations) <> 10
       OR (SELECT COUNT(*) FROM service_providers) <> 30
       OR (SELECT COUNT(*) FROM hospitals) <> 20
       OR (SELECT COUNT(*) FROM ambulance_providers) <> 10
       OR (SELECT COUNT(*) FROM ambulance_types) <> 3
       OR (SELECT COUNT(*) FROM provider_ambulance_types) <> 10
    THEN

        RAISE EXCEPTION
            'FAIL TC-DB-56: Unexpected dataset counts';

    END IF;

    IF (
        SELECT COUNT(*)
        FROM service_providers
        WHERE name_bn IS NOT NULL
          AND name_bn ~ U&'[\0980-\09FF]'
          AND name_en ~ '^[ -~]+$'
    ) <> 30 THEN

        RAISE EXCEPTION
            'FAIL TC-DB-56: Incomplete bilingual data';

    END IF;

    RAISE NOTICE
        'PASS TC-DB-56: Complete bilingual dataset';


    END IF;

    -- TC-DB-57: Synthetic dataset safety.

    IF EXISTS (
        SELECT 1
        FROM service_providers
        WHERE is_demo = FALSE
           OR is_published = TRUE
           OR public_phone IS NOT NULL
           OR (current_setting('abhoy.mutable_demo', true) IS DISTINCT FROM 'true'
               AND verification_status <> 'PENDING_VERIFICATION')
           OR name_en NOT LIKE 'ABHOY DEMO%'
    ) THEN

        RAISE EXCEPTION
            'FAIL TC-DB-57: Unsafe demo record found';

    END IF;

    IF EXISTS (
        SELECT 1 FROM emergency_hotlines
    ) THEN

        RAISE EXCEPTION
            'FAIL TC-DB-57: Unexpected hotline record';

    END IF;

    RAISE NOTICE
        'PASS TC-DB-57: Synthetic dataset safety verified';

END;
$$;


-- TC-DB-58: Public application isolation.

RESET ROLE;

SET LOCAL ROLE abhoy_app;

DO $$
BEGIN

    IF EXISTS (
        SELECT 1 FROM public_hospital_directory
    )
    OR EXISTS (
        SELECT 1 FROM public_ambulance_directory
    )
    OR EXISTS (
        SELECT 1 FROM public_hotline_directory
    )
    OR has_schema_privilege(
        current_user, 'demo', 'USAGE'
    )
    THEN

        RAISE EXCEPTION
            'FAIL TC-DB-58: Demo data isolation failed';

    END IF;

    RAISE NOTICE
        'PASS TC-DB-58: Public directory isolation verified';

    RAISE NOTICE
        'SUCCESS: All 10 general database tests passed';

END;
$$;

ROLLBACK;

SELECT COUNT(*) AS remaining_demo_providers
FROM service_providers
WHERE is_demo = TRUE;
