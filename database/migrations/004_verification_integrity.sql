-- ABHOY Database Migration 004
-- Purpose: Verification history integrity and synchronization

BEGIN;

-- 1. Validate verification requests.

CREATE FUNCTION validate_verification_record()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
DECLARE
    v_previous_time TIMESTAMPTZ;
BEGIN
    -- Only active administrators may verify records.

    PERFORM 1
    FROM users
    WHERE user_id = NEW.verified_by
      AND role = 'ADMIN'
      AND is_active = TRUE
    FOR SHARE;

    IF NOT FOUND THEN
        RAISE EXCEPTION
            'Verification requires an active administrator'
            USING ERRCODE = '42501';
    END IF;

    -- Verified records require an evidence source.

    IF NEW.status = 'VERIFIED'
       AND NULLIF(BTRIM(NEW.source_url), '') IS NULL
    THEN
        RAISE EXCEPTION
            'Verified records require an evidence source'
            USING ERRCODE = '23514';
    END IF;

    -- Serialize verification changes for the same target.

    IF TG_TABLE_NAME = 'verification_records' THEN

        PERFORM 1
        FROM service_providers
        WHERE provider_id = NEW.provider_id
        FOR NO KEY UPDATE;

        SELECT MAX(verified_at)
        INTO v_previous_time
        FROM verification_records
        WHERE provider_id = NEW.provider_id;

    ELSE

        PERFORM 1
        FROM emergency_hotlines
        WHERE hotline_id = NEW.hotline_id
        FOR NO KEY UPDATE;

        SELECT MAX(verified_at)
        INTO v_previous_time
        FROM hotline_verification_records
        WHERE hotline_id = NEW.hotline_id;

    END IF;

    -- Use a server-generated verification timestamp.

    NEW.verified_at := GREATEST(
        clock_timestamp(),
        v_previous_time + INTERVAL '1 microsecond'
    );

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_validate_provider_verification
BEFORE INSERT ON verification_records
FOR EACH ROW
EXECUTE FUNCTION validate_verification_record();

CREATE TRIGGER trg_validate_hotline_verification
BEFORE INSERT ON hotline_verification_records
FOR EACH ROW
EXECUTE FUNCTION validate_verification_record();


-- 2. Synchronize provider verification status.

CREATE FUNCTION sync_provider_verification()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN

    UPDATE service_providers
    SET
        verification_status = NEW.status,

        last_verified_at = CASE
            WHEN NEW.status = 'VERIFIED'
            THEN NEW.verified_at
            ELSE last_verified_at
        END,

        source_url = COALESCE(
            NULLIF(BTRIM(NEW.source_url), ''),
            source_url
        ),

        is_published = FALSE

    WHERE provider_id = NEW.provider_id;

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_sync_provider_verification
AFTER INSERT ON verification_records
FOR EACH ROW
EXECUTE FUNCTION sync_provider_verification();


-- 3. Synchronize hotline verification status.

CREATE FUNCTION sync_hotline_verification()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN

    UPDATE emergency_hotlines
    SET
        verification_status = NEW.status,

        last_verified_at = CASE
            WHEN NEW.status = 'VERIFIED'
            THEN NEW.verified_at
            ELSE last_verified_at
        END,

        source_url = COALESCE(
            NULLIF(BTRIM(NEW.source_url), ''),
            source_url
        ),

        is_published = FALSE

    WHERE hotline_id = NEW.hotline_id;

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_sync_hotline_verification
AFTER INSERT ON hotline_verification_records
FOR EACH ROW
EXECUTE FUNCTION sync_hotline_verification();


-- 4. Protect historical verification records.

CREATE FUNCTION prevent_verification_history_changes()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    RAISE EXCEPTION
        'Verification history is append-only'
        USING ERRCODE = '55000';
END;
$$;

CREATE TRIGGER trg_protect_provider_history
BEFORE UPDATE OR DELETE ON verification_records
FOR EACH ROW
EXECUTE FUNCTION prevent_verification_history_changes();

CREATE TRIGGER trg_protect_hotline_history
BEFORE UPDATE OR DELETE ON hotline_verification_records
FOR EACH ROW
EXECUTE FUNCTION prevent_verification_history_changes();


COMMIT;
