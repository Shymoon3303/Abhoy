const OSRM_ENDPOINT =
    'https://router.project-osrm.org/route/v1/driving/';

let inFlight = false;
let lastStartedAt = 0;

function unavailable(reason) {
    return {
        status: 'unavailable',
        reason,
        distance_meters: null,
        duration_seconds: null,
        geometry: null
    };
}

function validCoordinatePair(pair) {
    return Array.isArray(pair) &&
        pair.length === 2 &&
        Number.isFinite(pair[0]) &&
        Number.isFinite(pair[1]) &&
        Math.abs(pair[0]) <= 180 &&
        Math.abs(pair[1]) <= 90;
}

export async function getDemoRoadRoute(origin, destination) {
    if (
        inFlight ||
        Date.now() - lastStartedAt < 1100
    ) {
        return unavailable('RATE_LIMITED');
    }

    inFlight = true;
    lastStartedAt = Date.now();

    try {
        const coordinates =
            `${origin.longitude},${origin.latitude};` +
            `${destination.longitude},${destination.latitude}`;

        const url = new URL(
            OSRM_ENDPOINT + coordinates
        );

        url.searchParams.set('overview', 'simplified');
        url.searchParams.set('geometries', 'geojson');
        url.searchParams.set('steps', 'false');
        url.searchParams.set('alternatives', 'false');
        url.searchParams.set('generate_hints', 'false');

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                Accept: 'application/json',
                'User-Agent':
                    'Abhoy-Academic-Prototype/0.1 (https://github.com/Shymoon3303/Abhoy)'
            },
            redirect: 'error',
            signal: AbortSignal.timeout(6000)
        });

        const body = await response.json();

        if (body.code === 'NoRoute') {
            return unavailable('NO_ROUTE');
        }

        if (!response.ok || body.code !== 'Ok') {
            return unavailable('PROVIDER_UNAVAILABLE');
        }

        const route = body.routes?.[0];

        if (
            !route ||
            !Number.isFinite(route.distance) ||
            !Number.isFinite(route.duration) ||
            route.distance < 0 ||
            route.duration < 0 ||
            route.geometry?.type !== 'LineString' ||
            !Array.isArray(route.geometry.coordinates) ||
            route.geometry.coordinates.length < 2 ||
            route.geometry.coordinates.length > 10000 ||
            !route.geometry.coordinates.every(validCoordinatePair)
        ) {
            return unavailable('INVALID_PROVIDER_RESPONSE');
        }

        return {
            status: 'available',
            reason: null,
            distance_meters: Math.round(route.distance),
            duration_seconds: Math.round(route.duration),
            geometry: {
                type: 'LineString',
                coordinates: route.geometry.coordinates
            }
        };

    } catch {
        return unavailable('PROVIDER_UNAVAILABLE');

    } finally {
        inFlight = false;
    }
}
