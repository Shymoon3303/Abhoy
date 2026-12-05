-- ABHOY Database Migration 005
-- Purpose: Verification state and publication integrity

BEGIN;

-- Validate the current state against verification history.

CREATE FUNCTION assert_verification_state(
    p_id UUID,
    p_kind TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
DECLARE
    v_status TEXT;
    v_last_verified TIMESTAMPTZ;
    v_source TEXT;
    v_published BOOLEAN;
    v_history_status TEXT;
    v_history_verified TIMESTAMPTZ;
    v_history_source TEXT;
BEGIN

    IF p_kind = 'PROVIDER' THEN

        SELECT
            verification_status,
            last_verified_at,
            source_url,
            is_published
        INTO
            v_status,
            v_last_verified,
            v_source,
            v_published
        FROM service_providers
        WHERE provider_id = p_id;

        IF NOT FOUND THEN
            RETURN;
        END IF;

        SELECT status
        INTO v_history_status
        FROM verification_records
        WHERE provider_id = p_id
        ORDER BY verified_at DESC, verification_id DESC
        LIMIT 1;

        SELECT MAX(verified_at)
        INTO v_history_verified
        FROM verification_records
        WHERE provider_id = p_id
          AND status = 'VERIFIED';

        SELECT BTRIM(source_url)
        INTO v_history_source
        FROM verification_records
        WHERE provider_id = p_id
          AND NULLIF(BTRIM(source_url), '') IS NOT NULL
        ORDER BY verified_at DESC, verification_id DESC
        LIMIT 1;

    ELSIF p_kind = 'HOTLINE' THEN

        SELECT
            verification_status,
            last_verified_at,
            source_url,
            is_published
        INTO
            v_status,
            v_last_verified,
            v_source,
            v_published
        FROM emergency_hotlines
        WHERE hotline_id = p_id;

        IF NOT FOUND THEN
            RETURN;
        END IF;

        SELECT status
        INTO v_history_status
        FROM hotline_verification_records
        WHERE hotline_id = p_id
        ORDER BY verified_at DESC, verification_id DESC
        LIMIT 1;

        SELECT MAX(verified_at)
        INTO v_history_verified
        FROM hotline_verification_records
        WHERE hotline_id = p_id
          AND status = 'VERIFIED';

        SELECT BTRIM(source_url)
        INTO v_history_source
        FROM hotline_verification_records
        WHERE hotline_id = p_id
          AND NULLIF(BTRIM(source_url), '') IS NOT NULL
        ORDER BY verified_at DESC, verification_id DESC
        LIMIT 1;

    ELSE

        RAISE EXCEPTION 'Unknown verification target';

    END IF;

    -- Current status must match the latest history.

    IF v_status IS DISTINCT FROM COALESCE(
        v_history_status,
        'PENDING_VERIFICATION'
    ) THEN
        RAISE EXCEPTION
            'Verification status does not match history'
            USING ERRCODE = '23514';
    END IF;

    -- Last verified date must match successful history.

    IF v_last_verified IS DISTINCT FROM
        v_history_verified
    THEN
        RAISE EXCEPTION
            'Verification timestamp does not match history'
            USING ERRCODE = '23514';
    END IF;

    -- Evidence must remain consistent with history.

    IF v_history_source IS NOT NULL
       AND v_source IS DISTINCT FROM v_history_source
    THEN
        RAISE EXCEPTION
            'Verification source does not match history'
            USING ERRCODE = '23514';
    END IF;

    -- Publication requires successful verification.

    IF v_published AND (
        v_status <> 'VERIFIED'
        OR v_history_verified IS NULL
        OR v_history_source IS NULL
    ) THEN
        RAISE EXCEPTION
            'Publication requires valid verification history'
            USING ERRCODE = '23514';
    END IF;

END;
$$;


-- Shared deferred validation trigger.

CREATE FUNCTION check_verification_state()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN

    IF TG_TABLE_NAME = 'service_providers' THEN

        PERFORM assert_verification_state(
            NEW.provider_id,
            'PROVIDER'
        );

    ELSIF TG_TABLE_NAME = 'emergency_hotlines' THEN

        PERFORM assert_verification_state(
            NEW.hotline_id,
            'HOTLINE'
        );

    END IF;

    RETURN NULL;
END;
$$;


-- Protect provider verification state.

CREATE CONSTRAINT TRIGGER trg_provider_verification_state
AFTER INSERT OR UPDATE
ON service_providers
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW
EXECUTE FUNCTION check_verification_state();


-- Protect hotline verification state.

CREATE CONSTRAINT TRIGGER trg_hotline_verification_state
AFTER INSERT OR UPDATE
ON emergency_hotlines
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW
EXECUTE FUNCTION check_verification_state();


-- Validate existing records.

DO $$
DECLARE
    r RECORD;
BEGIN

    FOR r IN
        SELECT provider_id FROM service_providers
    LOOP
        PERFORM assert_verification_state(
            r.provider_id, 'PROVIDER'
        );
    END LOOP;

    FOR r IN
        SELECT hotline_id FROM emergency_hotlines
    LOOP
        PERFORM assert_verification_state(
            r.hotline_id, 'HOTLINE'
        );
    END LOOP;

END;
$$;

COMMIT;
