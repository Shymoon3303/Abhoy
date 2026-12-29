import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { rankHospitals, rankAmbulances } from '../src/services/recommendation.service.js';

const origin = { latitude: 23.8, longitude: 90.4 };
const h = (id, lat, emergency) => ({ provider_id: id, name_en: id, latitude: lat, longitude: 90.4, emergency_department: emergency });

describe('hospital recommendation', () => {
    it('ranks emergency first, then distance, and drops non-emergency', () => {
        const ids = rankHospitals([h('unknown', 23.8, null), h('far', 23.84, true), h('near', 23.81, true), h('no', 23.8, false)], origin).map(x => x.id);
        expect(ids).toEqual(['near', 'far', 'unknown']);
    });
    it('rejects unsupported areas', async () => {
        expect((await request(app).get('/api/hospitals/recommendations?area=Nowhere')).status).toBe(400);
    });
});

describe('ambulance recommendation', () => {
    it('prefers area coverage and shorter distance', () => {
        const a = (id, lat, area) => ({ provider_id: id, name_en: id, latitude: lat, longitude: 90.4, service_area: area });
        const ids = rankAmbulances([a('far', 23.85, ''), a('near', 23.81, ''), a('covers', 23.82, 'Mirpur')], origin, 'Mirpur').map(x => x.id);
        expect(ids).toEqual(['covers', 'near', 'far']);
    });
});
