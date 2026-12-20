import {
    describe,
    it,
    expect,
    beforeEach,
    afterEach,
    vi
} from 'vitest';

import request from 'supertest';
import app from '../src/app.js';

import {
    validateEnvironment
} from '../src/config/env.js';

const providerId =
    '00000000-0000-4000-8000-000000000001';

const destination = {
    provider_id: providerId,
    latitude: '23.78',
    longitude: '90.43'
};

const areaPoint = {
    latitude: '23.81',
    longitude: '90.365'
};

const coordinateRequest = {
    origin: {
        kind: 'coordinates',
        latitude: 23.81,
        longitude: 90.365
    },
    provider_type: 'hospital',
    provider_id: providerId
};

const areaRequest = {
    origin: {
        kind: 'area',
        district: 'Dhaka',
        area: 'Mirpur'
    },
    provider_type: 'hospital',
    provider_id: providerId,
    allow_external_demo_routing: true
};

const environment = {
    NODE_ENV: 'development',
    DATA_MODE: 'demo',
    DB_HOST: 'localhost',
    DB_NAME: 'abhoy_dev',
    DB_USER: 'abhoy_demo_reader',
    DB_PASSWORD: 'SYNTHETIC_TEST_PASSWORD'
};

function mockRoadResponse() {
    return {
        ok: true,

        json: async () => ({
            code: 'Ok',
            routes: [{
                distance: 10000,
                duration: 1800,
                geometry: {
                    type: 'LineString',
                    coordinates: [
                        [90.365, 23.81],
                        [90.43, 23.78]
                    ]
                }
            }]
        })
    };
}

describe('Abhoy Route Estimation API', () => {

    let query;
    let externalFetch;
    let clockOffset = 0;

    beforeEach(() => {
        clockOffset += 10000;

        const clock = Date.now() + clockOffset;

        vi.spyOn(Date, 'now')
            .mockReturnValue(clock);

        query = vi.fn().mockImplementation(async sql => {
            if (sql.includes('WITH filtered')) {
                return {
                    rows: [{
                        total: 1,
                        records: [areaPoint]
                    }]
                };
            }

            return {
                rows: [destination]
            };
        });

        externalFetch = vi.fn()
            .mockResolvedValue(mockRoadResponse());

        vi.stubGlobal('fetch', externalFetch);

        app.locals.database = { query };
        app.locals.dataMode = 'demo';
        app.locals.routingMode = 'disabled';
    });

    afterEach(() => {
        delete app.locals.database;
        delete app.locals.dataMode;
        delete app.locals.routingMode;

        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });

    it('TC-B89: defaults external routing to disabled', () => {
        const config = validateEnvironment(environment);

        expect(config.ROUTING_MODE).toBe('disabled');
    });

    it('TC-B90: rejects demo routing in public mode', () => {
        expect(() => validateEnvironment({
            ...environment,
            DATA_MODE: 'public',
            DB_USER: 'abhoy_app',
            ROUTING_MODE: 'osrm_demo'
        })).toThrow(/ROUTING_MODE/);
    });

    it('TC-B91: rejects production demo routing', () => {
        expect(() => validateEnvironment({
            ...environment,
            NODE_ENV: 'production',
            ROUTING_MODE: 'osrm_demo'
        })).toThrow(/ROUTING_MODE/);
    });

    it('TC-B92: never sends precise GPS to external demo routing', async () => {
        app.locals.routingMode = 'osrm_demo';

        const response = await request(app)
            .post('/api/routes/estimate')
            .send({
                ...coordinateRequest,
                allow_external_demo_routing: true
            });

        expect(response.status).toBe(200);

        expect(
            response.body.data.straight_line_distance_meters
        ).toBeGreaterThan(0);

        expect(response.body.data.road_route.reason)
            .toBe('PRECISE_GPS_NOT_SHARED');

        expect(externalFetch).not.toHaveBeenCalled();
    });

    it('TC-B93: calculates area distance with routing disabled', async () => {
        const response = await request(app)
            .post('/api/routes/estimate')
            .send(areaRequest);

        expect(response.status).toBe(200);

        expect(response.body.data.representative_area_point)
            .toBe(true);

        expect(response.body.data.road_route.reason)
            .toBe('ROUTING_DISABLED');

        expect(externalFetch).not.toHaveBeenCalled();
    });

    it('TC-B94: maps authorized demo road estimates', async () => {
        app.locals.routingMode = 'osrm_demo';

        const response = await request(app)
            .post('/api/routes/estimate')
            .send(areaRequest);

        expect(response.status).toBe(200);

        const road = response.body.data.road_route;

        expect(road.status).toBe('available');
        expect(road.distance_meters).toBe(10000);
        expect(road.duration_seconds).toBe(1800);
        expect(road.geometry.type).toBe('LineString');

        const url = externalFetch.mock.calls[0][0];

        expect(String(url))
            .toContain('https://router.project-osrm.org/route/');

        expect(response.body.data.live_traffic).toBe(false);
        expect(response.body.data.dispatch_tracking).toBe(false);
    });

    it('TC-B95: requires permission for demo external routing', async () => {
        app.locals.routingMode = 'osrm_demo';

        const response = await request(app)
            .post('/api/routes/estimate')
            .send({
                ...areaRequest,
                allow_external_demo_routing: false
            });

        expect(response.status).toBe(200);

        expect(response.body.data.road_route.reason)
            .toBe('EXTERNAL_ROUTING_NOT_AUTHORIZED');

        expect(externalFetch).not.toHaveBeenCalled();
    });

    it('TC-B96: rejects invalid coordinates before database access', async () => {
        const response = await request(app)
            .post('/api/routes/estimate')
            .send({
                ...coordinateRequest,
                origin: {
                    kind: 'coordinates',
                    latitude: 100,
                    longitude: 90
                }
            });

        expect(response.status).toBe(400);
        expect(query).not.toHaveBeenCalled();
    });

    it('TC-B97: rejects missing providers', async () => {
        query.mockResolvedValueOnce({
            rows: []
        });

        const response = await request(app)
            .post('/api/routes/estimate')
            .send(coordinateRequest);

        expect(response.status).toBe(404);
        expect(externalFetch).not.toHaveBeenCalled();
    });

    it('TC-B98: rejects unknown origin areas', async () => {
        query.mockResolvedValueOnce({
            rows: [destination]
        });

        query.mockResolvedValueOnce({
            rows: [{ total: 0, records: [] }]
        });

        query.mockResolvedValueOnce({
            rows: [{ total: 0, records: [] }]
        });

        const response = await request(app)
            .post('/api/routes/estimate')
            .send(areaRequest);

        expect(response.status).toBe(404);
        expect(externalFetch).not.toHaveBeenCalled();
    });

    it('TC-B99: never fabricates ETA after provider failure', async () => {
        app.locals.routingMode = 'osrm_demo';

        externalFetch.mockRejectedValueOnce(
            new Error('Synthetic network failure')
        );

        const response = await request(app)
            .post('/api/routes/estimate')
            .send(areaRequest);

        expect(response.status).toBe(200);

        const road = response.body.data.road_route;

        expect(road.status).toBe('unavailable');
        expect(road.distance_meters).toBeNull();
        expect(road.duration_seconds).toBeNull();
        expect(road.geometry).toBeNull();
    });

    it('TC-B100: rejects malformed external route data', async () => {
        app.locals.routingMode = 'osrm_demo';

        externalFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({
                code: 'Ok',
                routes: [{ distance: -10 }]
            })
        });

        const response = await request(app)
            .post('/api/routes/estimate')
            .send(areaRequest);

        expect(response.status).toBe(200);

        expect(response.body.data.road_route.reason)
            .toBe('INVALID_PROVIDER_RESPONSE');

        expect(response.body.data.road_route.duration_seconds)
            .toBeNull();
    });

    it('TC-B101: limits repeated external requests', async () => {
        app.locals.routingMode = 'osrm_demo';

        const first = await request(app)
            .post('/api/routes/estimate')
            .send(areaRequest);

        expect(first.body.data.road_route.status)
            .toBe('available');

        const second = await request(app)
            .post('/api/routes/estimate')
            .send(areaRequest);

        expect(second.body.data.road_route.reason)
            .toBe('RATE_LIMITED');

        expect(externalFetch).toHaveBeenCalledTimes(1);
    });

    it('TC-B102: prevents public mode from using demo routing', async () => {
        app.locals.dataMode = 'public';
        app.locals.routingMode = 'osrm_demo';

        const response = await request(app)
            .post('/api/routes/estimate')
            .send(areaRequest);

        expect(response.status).toBe(200);

        expect(response.body.data.road_route.status)
            .toBe('unavailable');

        expect(externalFetch).not.toHaveBeenCalled();
    });

});
