import {
    findHospitals,
    findHospitalById
} from '../repositories/hospital.repository.js';

import {
    findAmbulances,
    findAmbulanceById
} from '../repositories/ambulance.repository.js';

import {
    calculateStraightLineDistance
} from '../utils/distance.js';

import {
    getDemoRoadRoute
} from './osrm.service.js';

function readCoordinates(record) {
    if (
        !record ||
        record.latitude == null ||
        record.longitude == null
    ) {
        return null;
    }

    const latitude = Number(record.latitude);
    const longitude = Number(record.longitude);

    if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        Math.abs(latitude) > 90 ||
        Math.abs(longitude) > 180
    ) {
        return null;
    }

    return { latitude, longitude };
}

async function resolveAreaOrigin(pool, dataMode, origin) {
    const filters = {
        district: origin.district,
        area: origin.area,
        page: 1,
        limit: 100,
        sort: 'name_asc'
    };

    const hospitals = await findHospitals(
        pool,
        dataMode,
        filters
    );

    for (const record of hospitals.records) {
        const coordinates = readCoordinates(record);

        if (coordinates) {
            return coordinates;
        }
    }

    const ambulances = await findAmbulances(
        pool,
        dataMode,
        filters
    );

    for (const record of ambulances.records) {
        const coordinates = readCoordinates(record);

        if (coordinates) {
            return coordinates;
        }
    }

    return null;
}

export async function estimateRoute(
    pool,
    dataMode,
    routingMode,
    input
) {
    const provider = input.provider_type === 'hospital'
        ? await findHospitalById(
            pool,
            dataMode,
            input.provider_id
        )
        : await findAmbulanceById(
            pool,
            dataMode,
            input.provider_id
        );

    const destination = readCoordinates(provider);

    if (!destination) {
        return null;
    }

    const origin = input.origin.kind === 'coordinates'
        ? {
            latitude: input.origin.latitude,
            longitude: input.origin.longitude
        }
        : await resolveAreaOrigin(
            pool,
            dataMode,
            input.origin
        );

    if (!origin) {
        return null;
    }

    const straightLineDistance =
        calculateStraightLineDistance(
            origin,
            destination
        );

    let road = {
        status: 'unavailable',
        reason: 'ROUTING_DISABLED',
        distance_meters: null,
        duration_seconds: null,
        geometry: null
    };

    if (input.origin.kind === 'coordinates') {
        road.reason = 'PRECISE_GPS_NOT_SHARED';

    } else if (
        dataMode === 'demo' &&
        routingMode === 'osrm_demo'
    ) {
        if (input.allow_external_demo_routing) {
            road = await getDemoRoadRoute(
                origin,
                destination
            );
        } else {
            road.reason = 'EXTERNAL_ROUTING_NOT_AUTHORIZED';
        }
    }

    return {
        data: {
            provider_id: input.provider_id,
            provider_type: input.provider_type,

            origin_kind: input.origin.kind,
            representative_area_point:
                input.origin.kind === 'area',

            straight_line_distance_meters:
                Math.round(straightLineDistance),

            road_route: road,

            eta_type: 'estimated_road_travel_time',

            live_traffic: false,
            dispatch_tracking: false
        },

        meta: {
            data_mode: dataMode,
            routing_mode: routingMode
        }
    };
}
