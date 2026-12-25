// Explainable rule-based ranking. No AI, no live availability.
import { findHospitals } from '../repositories/hospital.repository.js';
import { calculateStraightLineDistance } from '../utils/distance.js';

const MAX_KM = 10;

export function rankHospitals(records, origin, limit = 3) {
    return records
        .filter(r => r.latitude != null && r.longitude != null && r.emergency_department !== false)
        .map(r => {
            const km = calculateStraightLineDistance(origin, {
                latitude: Number(r.latitude),
                longitude: Number(r.longitude)
            }) / 1000;
            const emergency = r.emergency_department === true;
            const score = (emergency ? 50 : 0)
                + 40 * Math.max(0, 1 - km / MAX_KM)
                + (r.ambulance_service === true ? 10 : 0);
            return {
                id: String(r.provider_id),
                name_en: r.name_en,
                name_bn: r.name_bn ?? null,
                area: r.area,
                distance_km: Math.round(km * 10) / 10,
                emergency_department: r.emergency_department ?? null,
                ambulance_service: r.ambulance_service ?? null,
                score: Math.round(score)
            };
        })
        .sort((a, b) => b.score - a.score || a.distance_km - b.distance_km || a.name_en.localeCompare(b.name_en))
        .slice(0, limit);
}

export async function getRecommendations(pool, dataMode, origin) {
    const { records } = await findHospitals(pool, dataMode, {
        district: 'Dhaka', page: 1, limit: 100, sort: 'name_asc'
    });
    return rankHospitals(records, origin);
}
