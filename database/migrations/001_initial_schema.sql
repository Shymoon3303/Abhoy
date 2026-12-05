-- ABHOY Database Schema
-- Version: 0.1
-- Database: PostgreSQL
-- Status: Initial migration, not yet tested

BEGIN;

CREATE TABLE users (
    user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(254) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'USER'
        CHECK (role IN ('USER', 'ADMIN')),
    preferred_language VARCHAR(5) NOT NULL DEFAULT 'bn'
        CHECK (preferred_language IN ('bn', 'en')),
    theme VARCHAR(10) NOT NULL DEFAULT 'light'
        CHECK (theme IN ('light', 'dark')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE emergency_contacts (
    contact_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(user_id)
        ON DELETE CASCADE,
    contact_name VARCHAR(100) NOT NULL,
    phone_number VARCHAR(30) NOT NULL,
    relationship VARCHAR(50),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE locations (
    location_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    district VARCHAR(100) NOT NULL,
    area VARCHAR(100) NOT NULL,
    latitude DECIMAL(9,6) NOT NULL
        CHECK (latitude BETWEEN -90 AND 90),
    longitude DECIMAL(9,6) NOT NULL
        CHECK (longitude BETWEEN -180 AND 180)
);

CREATE TABLE service_providers (
    provider_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    location_id UUID NOT NULL REFERENCES locations(location_id)
        ON DELETE RESTRICT,
    provider_type VARCHAR(20) NOT NULL
        CHECK (provider_type IN ('HOSPITAL', 'AMBULANCE')),
    name_bn VARCHAR(200),
    name_en VARCHAR(200) NOT NULL,
    address TEXT,
    public_phone VARCHAR(30),
    source_url TEXT,
    verification_status VARCHAR(30) NOT NULL
        DEFAULT 'PENDING_VERIFICATION'
        CHECK (verification_status IN (
            'VERIFIED',
            'PENDING_VERIFICATION',
            'NEEDS_REVERIFICATION'
        )),
    last_verified_at TIMESTAMPTZ,
    is_demo BOOLEAN NOT NULL DEFAULT TRUE,
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (
        NOT is_published OR
        (
            NOT is_demo
            AND verification_status = 'VERIFIED'
            AND last_verified_at IS NOT NULL
            AND source_url IS NOT NULL
        )
    )
);

CREATE TABLE hospitals (
    provider_id UUID PRIMARY KEY
        REFERENCES service_providers(provider_id)
        ON DELETE CASCADE,
    facility_code VARCHAR(50) UNIQUE,
    hospital_type VARCHAR(50),
    emergency_department BOOLEAN,
    ambulance_service BOOLEAN
);

CREATE TABLE ambulance_providers (
    provider_id UUID PRIMARY KEY
        REFERENCES service_providers(provider_id)
        ON DELETE CASCADE,
    service_area TEXT,
    service_capabilities TEXT
);

CREATE TABLE ambulance_types (
    type_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type_name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT
);

CREATE TABLE provider_ambulance_types (
    provider_id UUID NOT NULL
        REFERENCES ambulance_providers(provider_id)
        ON DELETE CASCADE,
    type_id UUID NOT NULL
        REFERENCES ambulance_types(type_id)
        ON DELETE RESTRICT,
    PRIMARY KEY (provider_id, type_id)
);

CREATE TABLE emergency_hotlines (
    hotline_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_name_bn VARCHAR(150) NOT NULL,
    service_name_en VARCHAR(150) NOT NULL,
    phone_number VARCHAR(30) NOT NULL,
    source_url TEXT NOT NULL,
    verification_status VARCHAR(30) NOT NULL
        DEFAULT 'PENDING_VERIFICATION'
        CHECK (verification_status IN (
            'VERIFIED',
            'PENDING_VERIFICATION',
            'NEEDS_REVERIFICATION'
        )),
    last_verified_at TIMESTAMPTZ,
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    CHECK (
        NOT is_published OR
        (
            verification_status = 'VERIFIED'
            AND last_verified_at IS NOT NULL
        )
    )
);

CREATE TABLE verification_records (
    verification_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider_id UUID NOT NULL
        REFERENCES service_providers(provider_id)
        ON DELETE RESTRICT,
    verified_by UUID NOT NULL REFERENCES users(user_id)
        ON DELETE RESTRICT,
    source_url TEXT,
    verification_notes TEXT,
    status VARCHAR(30) NOT NULL
        CHECK (status IN (
            'VERIFIED',
            'PENDING_VERIFICATION',
            'NEEDS_REVERIFICATION'
        )),
    verified_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE hotline_verification_records (
    verification_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hotline_id UUID NOT NULL
        REFERENCES emergency_hotlines(hotline_id)
        ON DELETE RESTRICT,
    verified_by UUID NOT NULL REFERENCES users(user_id)
        ON DELETE RESTRICT,
    source_url TEXT NOT NULL,
    verification_notes TEXT,
    status VARCHAR(30) NOT NULL
        CHECK (status IN (
            'VERIFIED',
            'PENDING_VERIFICATION',
            'NEEDS_REVERIFICATION'
        )),
    verified_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE information_reports (
    report_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider_id UUID REFERENCES service_providers(provider_id)
        ON DELETE RESTRICT,
    hotline_id UUID REFERENCES emergency_hotlines(hotline_id)
        ON DELETE RESTRICT,
    submitted_by UUID REFERENCES users(user_id)
        ON DELETE SET NULL,
    description TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
        CHECK (status IN (
            'PENDING',
            'IN_REVIEW',
            'RESOLVED',
            'REJECTED'
        )),
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reviewed_by UUID REFERENCES users(user_id)
        ON DELETE RESTRICT,
    reviewed_at TIMESTAMPTZ,

    CONSTRAINT valid_report_target CHECK (
        (provider_id IS NOT NULL AND hotline_id IS NULL)
        OR
        (provider_id IS NULL AND hotline_id IS NOT NULL)
    )
);

CREATE TABLE audit_logs (
    log_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id UUID NOT NULL REFERENCES users(user_id)
        ON DELETE RESTRICT,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMIT;
