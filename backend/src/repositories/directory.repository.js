export async function findHotlines(pool, dataMode) {
    if (dataMode === 'demo') {
        return [];
    }

    if (dataMode !== 'public') {
        throw new Error('Invalid directory data mode.');
    }

    const result = await pool.query(`
        SELECT
            hotline_id,
            service_name_bn,
            service_name_en,
            phone_number,
            source_url,
            verification_status,
            last_verified_at
        FROM public.public_hotline_directory
        ORDER BY service_name_en ASC, hotline_id ASC
    `);

    return result.rows;
}

export async function findSupportedLocations(pool, dataMode) {
    let hospitalView;
    let ambulanceView;

    if (dataMode === 'demo') {
        hospitalView = 'demo.hospital_directory';
        ambulanceView = 'demo.ambulance_directory';

    } else if (dataMode === 'public') {
        hospitalView = 'public.public_hospital_directory';
        ambulanceView = 'public.public_ambulance_directory';

    } else {
        throw new Error('Invalid directory data mode.');
    }

    const result = await pool.query(`
        SELECT district, area
        FROM (
            SELECT district, area
            FROM ${hospitalView}

            UNION

            SELECT district, area
            FROM ${ambulanceView}
        ) AS supported_locations

        WHERE district IS NOT NULL
          AND area IS NOT NULL

        ORDER BY district ASC, area ASC
    `);

    return result.rows;
}
