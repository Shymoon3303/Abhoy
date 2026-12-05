-- ABHOY Database Migration 009
-- Purpose: Demo isolation and ambulance category protection

BEGIN;

-- 1. Prevent changes to provider demo identity.

CREATE FUNCTION protect_provider_demo_identity()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN

    IF NEW.is_demo IS DISTINCT FROM OLD.is_demo THEN

        RAISE EXCEPTION
            'Provider demo identity cannot be changed'
            USING ERRCODE = '23514';

    END IF;

    RETURN NEW;

END;
$$;

CREATE TRIGGER trg_protect_provider_demo_identity
BEFORE UPDATE OF is_demo
ON service_providers
FOR EACH ROW
EXECUTE FUNCTION protect_provider_demo_identity();


-- 2. Protect ambulance category definitions
-- referenced by verified providers.

CREATE FUNCTION protect_verified_ambulance_category()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN

    IF TG_OP = 'UPDATE' THEN

        IF NEW IS NOT DISTINCT FROM OLD THEN
            RETURN NEW;
        END IF;

    END IF;

    IF EXISTS (
        SELECT 1
        FROM provider_ambulance_types pat
        JOIN service_providers sp
          ON sp.provider_id = pat.provider_id
        WHERE pat.type_id = OLD.type_id
          AND sp.verification_status = 'VERIFIED'
    ) THEN

        RAISE EXCEPTION
            'Category is used by a verified ambulance provider'
            USING ERRCODE = '23514';

    END IF;

    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    END IF;

    RETURN NEW;

END;
$$;

CREATE TRIGGER trg_protect_verified_ambulance_category
BEFORE UPDATE OR DELETE
ON ambulance_types
FOR EACH ROW
EXECUTE FUNCTION protect_verified_ambulance_category();


-- 3. Restrict direct execution of new functions.

REVOKE EXECUTE ON FUNCTION
    protect_provider_demo_identity()
FROM PUBLIC, abhoy_app;

REVOKE EXECUTE ON FUNCTION
    protect_verified_ambulance_category()
FROM PUBLIC, abhoy_app;

COMMIT;
