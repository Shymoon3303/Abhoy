import {
    findAmbulances,
    findAmbulanceById
} from '../repositories/ambulance.repository.js';

function nullableNumber(value) {
    if (value === null || value === undefined) {
        return null;
    }

    const number = Number(value);

    if (!Number.isFinite(number)) {
        throw new Error('Invalid numeric directory value.');
    }

    return number;
}

function mapAmbulance(record, dataMode) {
    const isDemo = dataMode === 'demo';

    return {
        id: String(record.provider_id),
        name_bn: record.name_bn ?? null,
        name_en: record.name_en,
        address: record.address ?? null,
        district: record.district,
        area: record.area,

        latitude: nullableNumber(record.latitude),
        longitude: nullableNumber(record.longitude),

        service_area: record.service_area ?? null,
        service_capabilities: record.service_capabilities ?? null,

        public_phone: isDemo
            ? null
            : record.public_phone ?? null,

        verification_status: record.verification_status,

        last_verified_at:
            isDemo || record.last_verified_at == null
                ? null
                : new Date(record.last_verified_at).toISOString(),

        source_url: isDemo
            ? null
            : record.source_url ?? null,

        is_demo: isDemo,
        calling_enabled: false
    };
}

export async function getAmbulanceList(pool, dataMode, filters) {
    const result = await findAmbulances(
        pool,
        dataMode,
        filters
    );

    return {
        data: result.records.map(
            record => mapAmbulance(record, dataMode)
        ),

        meta: {
            data_mode: dataMode,

            pagination: {
                page: filters.page,
                limit: filters.limit,
                total: result.total,
                total_pages: Math.ceil(
                    result.total / filters.limit
                )
            }
        }
    };
}

export async function getAmbulanceDetails(pool, dataMode, id) {
    const record = await findAmbulanceById(
        pool,
        dataMode,
        id
    );

    if (!record) {
        return null;
    }

    return {
        data: mapAmbulance(record, dataMode),
        meta: {
            data_mode: dataMode
        }
    };
}
