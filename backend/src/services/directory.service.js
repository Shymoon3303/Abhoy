import {
    findHotlines,
    findSupportedLocations
} from '../repositories/directory.repository.js';

export async function getHotlines(pool, dataMode) {
    const records = await findHotlines(pool, dataMode);

    return {
        data: records.map(record => ({
            id: String(record.hotline_id),
            name_bn: record.service_name_bn,
            name_en: record.service_name_en,
            phone_number: record.phone_number,
            verification_status: record.verification_status,

            last_verified_at:
                record.last_verified_at == null
                    ? null
                    : new Date(record.last_verified_at).toISOString(),

            source_url: record.source_url,
            is_demo: false,
            calling_enabled: false
        })),

        meta: {
            data_mode: dataMode
        }
    };
}

export async function getSupportedLocations(pool, dataMode) {
    const records = await findSupportedLocations(
        pool,
        dataMode
    );

    return {
        data: records.map(record => ({
            district: record.district,
            area: record.area
        })),

        meta: {
            data_mode: dataMode
        }
    };
}
