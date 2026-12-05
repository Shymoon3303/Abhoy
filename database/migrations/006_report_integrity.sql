-- ABHOY Database Migration 006
-- Purpose: Information report lifecycle integrity

BEGIN;

ALTER TABLE information_reports
ADD CONSTRAINT chk_report_description
CHECK (
    CHAR_LENGTH(BTRIM(description))
    BETWEEN 1 AND 2000
);

ALTER TABLE information_reports
ADD CONSTRAINT chk_report_review_metadata
CHECK (
    (
        status = 'PENDING'
        AND reviewed_by IS NULL
        AND reviewed_at IS NULL
    )
    OR
    (
        status IN ('IN_REVIEW', 'RESOLVED', 'REJECTED')
        AND reviewed_by IS NOT NULL
        AND reviewed_at IS NOT NULL
    )
);

CREATE FUNCTION validate_information_report()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN

    -- New reports must enter the pending queue.

    IF TG_OP = 'INSERT' THEN

        IF NEW.status <> 'PENDING'
           OR NEW.reviewed_by IS NOT NULL
           OR NEW.reviewed_at IS NOT NULL
        THEN
            RAISE EXCEPTION
                'New reports must have pending status'
                USING ERRCODE = '23514';
        END IF;

        NEW.submitted_at := clock_timestamp();

        RETURN NEW;

    END IF;

    -- Preserve the original report details.

    IF NEW.report_id IS DISTINCT FROM OLD.report_id
       OR NEW.provider_id IS DISTINCT FROM OLD.provider_id
       OR NEW.hotline_id IS DISTINCT FROM OLD.hotline_id
       OR NEW.description IS DISTINCT FROM OLD.description
       OR NEW.submitted_at IS DISTINCT FROM OLD.submitted_at
    THEN
        RAISE EXCEPTION
            'Original report details cannot be modified'
            USING ERRCODE = '55000';
    END IF;

    -- Allow submitter anonymization, but not reassignment.

    IF NEW.submitted_by IS DISTINCT FROM OLD.submitted_by
       AND NEW.submitted_by IS NOT NULL
    THEN
        RAISE EXCEPTION
            'Report submitter cannot be reassigned'
            USING ERRCODE = '55000';
    END IF;

    -- Allow metadata-preserving updates, including
    -- foreign-key driven submitter anonymization.

    IF NEW.status IS NOT DISTINCT FROM OLD.status
       AND NEW.reviewed_by IS NOT DISTINCT FROM OLD.reviewed_by
       AND NEW.reviewed_at IS NOT DISTINCT FROM OLD.reviewed_at
    THEN
        RETURN NEW;
    END IF;

    -- Closed reports cannot be reviewed again.

    IF OLD.status IN ('RESOLVED', 'REJECTED') THEN
        RAISE EXCEPTION
            'Closed reports cannot be modified'
            USING ERRCODE = '55000';
    END IF;

    -- Enforce the report lifecycle.

    IF NOT (
        (
            OLD.status = 'PENDING'
            AND NEW.status = 'IN_REVIEW'
        )
        OR
        (
            OLD.status = 'IN_REVIEW'
            AND NEW.status IN ('RESOLVED', 'REJECTED')
        )
    ) THEN
        RAISE EXCEPTION
            'Invalid report status transition'
            USING ERRCODE = '23514';
    END IF;

    -- Only active administrators may review reports.

    PERFORM 1
    FROM users
    WHERE user_id = NEW.reviewed_by
      AND role = 'ADMIN'
      AND is_active = TRUE
    FOR SHARE;

    IF NOT FOUND THEN
        RAISE EXCEPTION
            'Report review requires an active administrator'
            USING ERRCODE = '42501';
    END IF;

    NEW.reviewed_at := clock_timestamp();

    RETURN NEW;

END;
$$;

CREATE TRIGGER trg_validate_information_report
BEFORE INSERT OR UPDATE
ON information_reports
FOR EACH ROW
EXECUTE FUNCTION validate_information_report();

COMMIT;
