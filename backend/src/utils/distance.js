const EARTH_RADIUS_METERS = 6371000;

function toRadians(degrees) {
    return degrees * Math.PI / 180;
}

function validateCoordinates(point) {
    if (
        !point ||
        !Number.isFinite(point.latitude) ||
        !Number.isFinite(point.longitude) ||
        Math.abs(point.latitude) > 90 ||
        Math.abs(point.longitude) > 180
    ) {
        throw new Error('Invalid geographic coordinates.');
    }
}

export function calculateStraightLineDistance(origin, destination) {
    validateCoordinates(origin);
    validateCoordinates(destination);

    const lat1 = toRadians(origin.latitude);
    const lat2 = toRadians(destination.latitude);

    const deltaLat = lat2 - lat1;

    const deltaLon = toRadians(
        destination.longitude - origin.longitude
    );

    const a =
        Math.sin(deltaLat / 2) ** 2 +
        Math.cos(lat1) *
        Math.cos(lat2) *
        Math.sin(deltaLon / 2) ** 2;

    const safeA = Math.max(0, Math.min(1, a));

    const c = 2 * Math.atan2(
        Math.sqrt(safeA),
        Math.sqrt(1 - safeA)
    );

    return EARTH_RADIUS_METERS * c;
}
