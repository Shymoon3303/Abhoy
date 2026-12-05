-- ABHOY Development Seed Dataset
-- Version: 1.0
-- Synthetic development records only.
-- Never use this dataset as real emergency information.

\set ON_ERROR_STOP on

BEGIN;

SET LOCAL ROLE abhoy_owner;

DO $$
DECLARE
    r RECORD;
    v_location UUID;
    v_provider UUID;
    v_type UUID;
    v_i INTEGER;
    v_suffix_bn TEXT;
    v_area_index INTEGER := 0;
BEGIN

    -- Development database safety guard.

    IF current_database() <> 'abhoy_dev' THEN
        RAISE EXCEPTION
            'Synthetic seeds may only run in abhoy_dev';
    END IF;

    -- Prevent duplicate seed execution.

    IF EXISTS (
        SELECT 1
        FROM service_providers
        WHERE name_en LIKE 'ABHOY DEMO%'
    ) THEN
        RAISE EXCEPTION
            'Abhoy demo dataset already exists';
    END IF;


    -- Synthetic ambulance categories.

    INSERT INTO ambulance_types (
        type_name, description
    )
    VALUES
    (
        'DEMO - Basic Transport',
        'Synthetic basic transport category'
    ),
    (
        'DEMO - Advanced Support',
        'Synthetic advanced support category'
    ),
    (
        'DEMO - Critical Care Transport',
        'Synthetic critical care transport category'
    );


    -- Ten sample development locations.

    FOR r IN
        SELECT *
        FROM (
            VALUES
            ('Dhanmondi', 'ধানমন্ডি', 23.746000, 90.376000),
            ('Mirpur', 'মিরপুর', 23.810000, 90.365000),
            ('Uttara', 'উত্তরা', 23.870000, 90.400000),
            ('Gulshan', 'গুলশান', 23.792000, 90.415000),
            ('Banani', 'বনানী', 23.794000, 90.405000),
            ('Rampura', 'রামপুরা', 23.763000, 90.425000),
            ('Badda', 'বাড্ডা', 23.780000, 90.430000),
            ('Mohammadpur', 'মোহাম্মদপুর', 23.758000, 90.358000),
            ('Motijheel', 'মতিঝিল', 23.733000, 90.418000),
            ('Tejgaon', 'তেজগাঁও', 23.763000, 90.395000)
        ) AS areas (
            area_en, area_bn,
            latitude, longitude
        )
    LOOP

        v_area_index := v_area_index + 1;

        INSERT INTO locations (
            district,
            area,
            latitude,
            longitude
        )
        VALUES (
            'Dhaka',
            r.area_en,
            r.latitude,
            r.longitude
        )
        RETURNING location_id INTO v_location;


        -- Two synthetic hospitals per area.

        FOR v_i IN 1..2
        LOOP

            v_suffix_bn := CASE
                WHEN v_i = 1 THEN '০১'
                ELSE '০২'
            END;

            INSERT INTO service_providers (
                location_id,
                provider_type,
                name_bn,
                name_en,
                address,
                public_phone,
                source_url,
                verification_status,
                is_demo,
                is_published
            )
            VALUES (
                v_location,
                'HOSPITAL',
                'ডেমো হাসপাতাল - ' ||
                    r.area_bn || ' ' || v_suffix_bn,
                'ABHOY DEMO Hospital - ' ||
                    r.area_en || ' ' ||
                    LPAD(v_i::TEXT, 2, '0'),
                'Synthetic address, ' ||
                    r.area_en || ', Dhaka',
                NULL,
                NULL,
                'PENDING_VERIFICATION',
                TRUE,
                FALSE
            )
            RETURNING provider_id INTO v_provider;

            INSERT INTO hospitals (
                provider_id,
                facility_code,
                hospital_type,
                emergency_department,
                ambulance_service
            )
            VALUES (
                v_provider,
                'DEMO-HOS-' ||
                    LPAD(v_area_index::TEXT, 2, '0') ||
                    '-' || v_i::TEXT,
                CASE
                    WHEN v_i = 1 THEN 'Private'
                    ELSE 'Public'
                END,
                CASE
                    WHEN v_i = 1 THEN TRUE
                    ELSE NULL
                END,
                CASE
                    WHEN v_i = 1 THEN TRUE
                    ELSE FALSE
                END
            );

        END LOOP;


        -- One synthetic ambulance provider per area.

        INSERT INTO service_providers (
            location_id,
            provider_type,
            name_bn,
            name_en,
            address,
            public_phone,
            source_url,
            verification_status,
            is_demo,
            is_published
        )
        VALUES (
            v_location,
            'AMBULANCE',
            'ডেমো অ্যাম্বুলেন্স - ' || r.area_bn,
            'ABHOY DEMO Ambulance - ' || r.area_en,
            'Synthetic service location, ' ||
                r.area_en || ', Dhaka',
            NULL,
            NULL,
            'PENDING_VERIFICATION',
            TRUE,
            FALSE
        )
        RETURNING provider_id INTO v_provider;

        INSERT INTO ambulance_providers (
            provider_id,
            service_area,
            service_capabilities
        )
        VALUES (
            v_provider,
            r.area_en || ', Dhaka',
            'Synthetic development capabilities only'
        );


        -- Distribute synthetic ambulance categories.

        SELECT type_id
        INTO v_type
        FROM ambulance_types
        WHERE type_name = CASE
            WHEN v_area_index % 3 = 0
                THEN 'DEMO - Critical Care Transport'
            WHEN v_area_index % 3 = 1
                THEN 'DEMO - Basic Transport'
            ELSE 'DEMO - Advanced Support'
        END;

        INSERT INTO provider_ambulance_types (
            provider_id, type_id
        )
        VALUES (v_provider, v_type);

    END LOOP;


    -- Validate generated dataset.

    IF (
        SELECT COUNT(*)
        FROM service_providers
        WHERE is_demo = TRUE
          AND name_en LIKE 'ABHOY DEMO%'
          AND provider_type = 'HOSPITAL'
    ) <> 20 THEN
        RAISE EXCEPTION
            'Expected exactly 20 demo hospitals';
    END IF;

    IF (
        SELECT COUNT(*)
        FROM service_providers
        WHERE is_demo = TRUE
          AND name_en LIKE 'ABHOY DEMO%'
          AND provider_type = 'AMBULANCE'
    ) <> 10 THEN
        RAISE EXCEPTION
            'Expected exactly 10 demo ambulance providers';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM service_providers
        WHERE name_en LIKE 'ABHOY DEMO%'
          AND (
              is_demo = FALSE
              OR is_published = TRUE
              OR public_phone IS NOT NULL
          )
    ) THEN
        RAISE EXCEPTION
            'Unsafe synthetic provider detected';
    END IF;

    RAISE NOTICE
        'SUCCESS: 30 synthetic providers generated';

END;
$$;

SET CONSTRAINTS ALL IMMEDIATE;

COMMIT;