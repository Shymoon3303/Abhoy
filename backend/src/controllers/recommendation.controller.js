import { z } from 'zod';
import { areaPoints } from '../utils/area-points.js';
import { getRecommendations, getAmbulanceRecommendations } from '../services/recommendation.service.js';

const querySchema = z.object({ area: z.string().refine(a => areaPoints.has(a)) }).strict();

const fail = (res, status, code, message) =>
    res.status(status).json({ success: false, error: { code, message } });

const handler = load => async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const query = querySchema.safeParse(req.query);
    if (!query.success) return fail(res, 400, 'INVALID_REQUEST', 'Unsupported area.');

    const { database, dataMode } = req.app.locals;
    if (!database || !['demo', 'public'].includes(dataMode)) {
        return fail(res, 503, 'SERVICE_UNAVAILABLE', 'The service is temporarily unavailable.');
    }
    try {
        const data = await load(database, dataMode, areaPoints.get(query.data.area), query.data.area);
        return res.json({ success: true, data, meta: { data_mode: dataMode, distance_type: 'straight_line' } });
    } catch {
        return fail(res, 500, 'INTERNAL_ERROR', 'An unexpected server error occurred.');
    }
};

export const recommendHospitals = handler(getRecommendations);
export const recommendAmbulances = handler(getAmbulanceRecommendations);
