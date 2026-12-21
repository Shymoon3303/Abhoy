function getHospitalSource(dataMode) {
    if (dataMode === 'demo') {
        return {
            view: 'demo.hospital_directory',
            extraColumns: `
                NULL::text AS public_phone,
                NULL::timestamptz AS last_verified_at,
                NULL::text AS source_url,
                TRUE AS is_demo,
                FALSE AS calling_enabled
            `
        };
    }

    if (dataMode === 'public') {
        return {
            view: 'public.public_hospital_directory',
            extraColumns: `
                public_phone,
                last_verified_at,
                source_url,
                FALSE AS is_demo,
                FALSE AS calling_enabled
            `
        };
    }

    throw new Error('Invalid directory data mode.');
}

const hospitalColumns = `
    provider_id,
    name_bn,
    name_en,
    address,
    district,
    area,
    latitude,
    longitude,
    hospital_type,
    emergency_department,
    ambulance_service,
    verification_status
`;

function buildHospitalFilters(filters) {
    const conditions = [];
    const values = [];

    if (filters.q !== undefined) {
        values.push(filters.q);

        const position = values.length;

        conditions.push(`
            (
                strpos(
                    lower(COALESCE(name_bn, '')),
                    lower($${position}::text)
                ) > 0

                OR

                strpos(
                    lower(COALESCE(name_en, '')),
                    lower($${position}::text)
                ) > 0
            )
        `);
    }

    if (filters.district !== undefined) {
        values.push(filters.district);

        conditions.push(
            `lower(district) = lower($${values.length}::text)`
        );
    }

    if (filters.area !== undefined) {
        values.push(filters.area);

        conditions.push(
            `lower(area) = lower($${values.length}::text)`
        );
    }

    return {
        whereClause: conditions.length
            ? `WHERE ${conditions.join(' AND ')}`
            : '',
        values
    };
}

function getSortDirection(sort) {
    if (sort === 'name_asc') {
        return 'ASC';
    }

    if (sort === 'name_desc') {
        return 'DESC';
    }

    throw new Error('Invalid directory sort option.');
}

export async function findHospitals(pool, dataMode, filters) {
    const source = getHospitalSource(dataMode);

    const { whereClause, values } =
        buildHospitalFilters(filters);

    const direction = getSortDirection(filters.sort);

    const offset = (filters.page - 1) * filters.limit;

    values.push(filters.limit);
    const limitPosition = values.length;

    values.push(offset);
    const offsetPosition = values.length;

    const sql = `
        WITH filtered AS (
            SELECT
                ${hospitalColumns},
                ${source.extraColumns}
            FROM ${source.view}
            ${whereClause}
        ),

        page_rows AS (
            SELECT *
            FROM filtered
            ORDER BY
                name_en ${direction},
                provider_id ASC
            LIMIT $${limitPosition}
            OFFSET $${offsetPosition}
        )

        SELECT
            (
                SELECT COUNT(*)::int
                FROM filtered
            ) AS total,

            COALESCE(
                (
                    SELECT jsonb_agg(
                        p ORDER BY
                            p.name_en ${direction},
                            p.provider_id ASC
                    )
                    FROM page_rows p
                ),
                '[]'::jsonb
            ) AS records
    `;

    const result = await pool.query(sql, values);

    return {
        records: result.rows[0].records,
        total: result.rows[0].total
    };
}

export async function findHospitalById(pool, dataMode, id) {
    const source = getHospitalSource(dataMode);

    const sql = `
        SELECT
            ${hospitalColumns},
            ${source.extraColumns}
        FROM ${source.view}
        WHERE provider_id = $1::uuid
    `;

    const result = await pool.query(sql, [id]);

    return result.rows[0] ?? null;
}
