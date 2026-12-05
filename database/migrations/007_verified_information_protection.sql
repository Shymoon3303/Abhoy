-- ABHOY Database Migration 007
-- Purpose: Protect verified service information

BEGIN;

-- 1. Protect verified provider information.

CREATE FUNCTION protect_verified_provider()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN

    IF OLD.verification_status = 'VERIFIED'
       AND (
           NEW.name_bn IS DISTINCT FROM OLD.name_bn
           OR NEW.name_en IS DISTINCT FROM OLD.name_en
           OR NEW.public_phone IS DISTINCT FROM OLD.public_phone
           OR NEW.address IS DISTINCT FROM OLD.address
           OR NEW.location_id IS DISTINCT FROM OLD.location_id
           OR NEW.provider_type IS DISTINCT FROM OLD.provider_type
       )
    THEN
        RAISE EXCEPTION
            'Verified provider requires reverification before modification'
            USING ERRCODE = '23514';
    END IF;

    RETURN NEW;

END;
$$;

CREATE TRIGGER trg_protect_verified_provider
BEFORE UPDATE ON service_providers
FOR EACH ROW
EXECUTE FUNCTION protect_verified_provider();


-- 2. Protect verified hotline information.

CREATE FUNCTION protect_verified_hotline()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN

    IF OLD.verification_status = 'VERIFIED'
       AND (
           NEW.service_name_bn IS DISTINCT FROM OLD.service_name_bn
           OR NEW.service_name_en IS DISTINCT FROM OLD.service_name_en
           OR NEW.phone_number IS DISTINCT FROM OLD.phone_number
       )
    THEN
        RAISE EXCEPTION
            'Verified hotline requires reverification before modification'
            USING ERRCODE = '23514';
    END IF;

    RETURN NEW;

END;
$$;

CREATE TRIGGER trg_protect_verified_hotline
BEFORE UPDATE ON emergency_hotlines
FOR EACH ROW
EXECUTE FUNCTION protect_verified_hotline();


-- 3. Protect location information associated
-- with verified providers.

CREATE FUNCTION protect_verified_location()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN

    IF NEW.district IS DISTINCT FROM OLD.district
       OR NEW.area IS DISTINCT FROM OLD.area
       OR NEW.latitude IS DISTINCT FROM OLD.latitude
       OR NEW.longitude IS DISTINCT FROM OLD.longitude
    THEN

        IF EXISTS (
            SELECT 1
            FROM service_providers
            WHERE location_id = OLD.location_id
              AND verification_status = 'VERIFIED'
        ) THEN
            RAISE EXCEPTION
                'Location belongs to a verified provider'
                USING ERRCODE = '23514';
        END IF;

    END IF;

    RETURN NEW;

END;
$$;

CREATE TRIGGER trg_protect_verified_location
BEFORE UPDATE ON locations
FOR EACH ROW
EXECUTE FUNCTION protect_verified_location();


-- 4. Protect hospital and ambulance subtype details.

CREATE FUNCTION protect_verified_subtype()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
DECLARE
    v_provider_id UUID;
BEGIN

    IF TG_OP = 'UPDATE' THEN

        IF NEW IS NOT DISTINCT FROM OLD THEN
            RETURN NEW;
        END IF;

    END IF;

    IF TG_OP = 'INSERT' THEN
        v_provider_id := NEW.provider_id;
    ELSE
        v_provider_id := OLD.provider_id;
    END IF;

    IF EXISTS (
        SELECT 1
        FROM service_providers
        WHERE provider_id = v_provider_id
          AND verification_status = 'VERIFIED'
    ) THEN
        RAISE EXCEPTION
            'Verified provider subtype requires reverification'
            USING ERRCODE = '23514';
    END IF;

    IF TG_OP = 'UPDATE' THEN

        IF NEW.provider_id IS DISTINCT FROM OLD.provider_id
           AND EXISTS (
               SELECT 1
               FROM service_providers
               WHERE provider_id = NEW.provider_id
                 AND verification_status = 'VERIFIED'
           )
        THEN
            RAISE EXCEPTION
                'Verified provider subtype requires reverification'
                USING ERRCODE = '23514';
        END IF;

    END IF;

    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    END IF;

    RETURN NEW;

END;
$$;

CREATE TRIGGER trg_protect_verified_hospital
BEFORE INSERT OR UPDATE OR DELETE ON hospitals
FOR EACH ROW
EXECUTE FUNCTION protect_verified_subtype();

CREATE TRIGGER trg_protect_verified_ambulance
BEFORE INSERT OR UPDATE OR DELETE ON ambulance_providers
FOR EACH ROW
EXECUTE FUNCTION protect_verified_subtype();

CREATE TRIGGER trg_protect_verified_ambulance_types
BEFORE INSERT OR UPDATE OR DELETE ON provider_ambulance_types
FOR EACH ROW
EXECUTE FUNCTION protect_verified_subtype();


COMMIT;
