-- ABHOY Database Migration 003
-- Purpose: Enforce provider subtype integrity

BEGIN;

CREATE FUNCTION assert_provider_subtype(p_id UUID)
RETURNS VOID
LANGUAGE plpgsql
AS $$
DECLARE
    v_type VARCHAR(20);
    v_hospital BOOLEAN;
    v_ambulance BOOLEAN;
BEGIN
    SELECT provider_type
    INTO v_type
    FROM service_providers
    WHERE provider_id = p_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN;
    END IF;

    SELECT EXISTS (
        SELECT 1 FROM hospitals
        WHERE provider_id = p_id
    ) INTO v_hospital;

    SELECT EXISTS (
        SELECT 1 FROM ambulance_providers
        WHERE provider_id = p_id
    ) INTO v_ambulance;

    IF NOT (
        (v_type = 'HOSPITAL'
         AND v_hospital AND NOT v_ambulance)
        OR
        (v_type = 'AMBULANCE'
         AND v_ambulance AND NOT v_hospital)
    ) THEN
        RAISE EXCEPTION
            'Invalid subtype for provider %', p_id
            USING ERRCODE = '23514';
    END IF;
END;
$$;

CREATE FUNCTION check_provider_subtype()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF TG_OP <> 'DELETE' THEN
        PERFORM assert_provider_subtype(NEW.provider_id);
    END IF;

    IF TG_OP = 'DELETE' THEN
        PERFORM assert_provider_subtype(OLD.provider_id);
    ELSIF TG_OP = 'UPDATE' THEN
        IF OLD.provider_id IS DISTINCT FROM NEW.provider_id THEN
            PERFORM assert_provider_subtype(OLD.provider_id);
        END IF;
    END IF;

    RETURN NULL;
END;
$$;

CREATE CONSTRAINT TRIGGER trg_provider_subtype_integrity
AFTER INSERT OR UPDATE OR DELETE
ON service_providers
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW
EXECUTE FUNCTION check_provider_subtype();

CREATE CONSTRAINT TRIGGER trg_hospital_subtype_integrity
AFTER INSERT OR UPDATE OR DELETE
ON hospitals
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW
EXECUTE FUNCTION check_provider_subtype();

CREATE CONSTRAINT TRIGGER trg_ambulance_subtype_integrity
AFTER INSERT OR UPDATE OR DELETE
ON ambulance_providers
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW
EXECUTE FUNCTION check_provider_subtype();

-- Validate existing provider records.

DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN SELECT provider_id FROM service_providers
    LOOP
        PERFORM assert_provider_subtype(r.provider_id);
    END LOOP;
END;
$$;

COMMIT;
