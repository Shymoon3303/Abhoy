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

const ambulanceId =
    '00000000-0000-4000-8000-000000000001';

const ambulance = {
    provider_id: ambulanceId,
    name_bn: 'ডেমো অ্যাম্বুলেন্স',
    name_en: 'Synthetic Test Ambulance',
    address: 'Synthetic address',
    district: 'Dhaka',
    area: 'Mirpur',
    latitude: '23.780000',
    longitude: '90.430000',
    service_area: 'Mirpur',
    service_capabilities: null,
    public_phone: 'NOT-DIALABLE',
    verification_status: 'PENDING_VERIFICATION',
    last_verified_at: '2026-12-20T00:00:00Z',
    source_url: 'https://example.invalid',
    is_demo: true,
    calling_enabled: false
};

describe('Abhoy Ambulance Directory API', () => {

    let query;

    beforeEach(() => {
        query = vi.fn().mockResolvedValue({
            rows: [{
                total: 1,
                records: [ambulance]
            }]
        });

        app.locals.database = { query };
        app.locals.dataMode = 'demo';
    });

    afterEach(() => {
        delete app.locals.database;
        delete app.locals.dataMode;
        vi.restoreAllMocks();
    });

    it('TC-B56: maps ambulance list response correctly', async () => {
        const response = await request(app)
            .get('/api/ambulances');

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);

        const record = response.body.data[0];

        expect(record.id).toBe(ambulanceId);
        expect(record.name_bn).toBe('ডেমো অ্যাম্বুলেন্স');
        expect(record.latitude).toBe(23.78);
        expect(record.longitude).toBe(90.43);
        expect(record.service_capabilities).toBeNull();
        expect(record.service_area).toBe('Mirpur');

        expect(response.body.meta.pagination).toEqual({
            page: 1,
            limit: 20,
            total: 1,
            total_pages: 1
        });
    });

    it('TC-B57: enforces demo safety fields', async () => {
        const response = await request(app)
            .get('/api/ambulances');

        const record = response.body.data[0];

        expect(record.is_demo).toBe(true);
        expect(record.calling_enabled).toBe(false);
        expect(record.public_phone).toBeNull();
        expect(record.source_url).toBeNull();
        expect(record.last_verified_at).toBeNull();

        expect(response.headers['cache-control'])
            .toBe('no-store');
    });

    it('TC-B58: uses public view and maps public fields', async () => {
        app.locals.dataMode = 'public';

        query.mockResolvedValueOnce({
            rows: [{
                total: 1,
                records: [{
                    ...ambulance,
                    is_demo: false,
                    verification_status: 'VERIFIED'
                }]
            }]
        });

        const response = await request(app)
            .get('/api/ambulances');

        expect(response.status).toBe(200);
        expect(response.body.meta.data_mode).toBe('public');

        const record = response.body.data[0];

        expect(record.is_demo).toBe(false);
        expect(record.calling_enabled).toBe(false);
        expect(record.public_phone).toBe('NOT-DIALABLE');
        expect(record.last_verified_at)
            .toBe('2026-12-20T00:00:00.000Z');

        const sql = query.mock.calls[0][0];

        expect(sql).toContain('public.public_ambulance_directory');
        expect(sql).not.toContain('demo.ambulance_directory');
    });

    it('TC-B59: returns an empty directory successfully', async () => {
        query.mockResolvedValueOnce({
            rows: [{
                total: 0,
                records: []
            }]
        });

        const response = await request(app)
            .get('/api/ambulances');

        expect(response.status).toBe(200);
        expect(response.body.data).toEqual([]);
        expect(response.body.meta.pagination.total).toBe(0);
        expect(response.body.meta.pagination.total_pages).toBe(0);
    });

    it('TC-B60: handles pages beyond the result set', async () => {
        query.mockResolvedValueOnce({
            rows: [{
                total: 20,
                records: []
            }]
        });

        const response = await request(app)
            .get('/api/ambulances?page=10&limit=5');

        expect(response.status).toBe(200);
        expect(response.body.data).toEqual([]);

        expect(response.body.meta.pagination).toEqual({
            page: 10,
            limit: 5,
            total: 20,
            total_pages: 4
        });

        expect(query.mock.calls[0][1]).toEqual([5, 45]);
    });

    it('TC-B61: parameterizes filters and allowlists sorting', async () => {
        const search = "literal%'_";

        const response = await request(app)
            .get('/api/ambulances')
            .query({
                q: search,
                district: ' Dhaka ',
                area: 'mirpur',
                page: '2',
                limit: '5',
                sort: 'name_desc'
            });

        expect(response.status).toBe(200);

        const [sql, values] = query.mock.calls[0];

        expect(sql).toContain('demo.ambulance_directory');
        expect(sql).toContain('strpos(');
        expect(sql).toContain('name_en DESC');
        expect(sql).toContain('provider_id ASC');
        expect(sql).not.toContain(search);

        expect(values).toEqual([
            search,
            'Dhaka',
            'mirpur',
            5,
            5
        ]);
    });

    it('TC-B62: retrieves valid ambulance details', async () => {
        query.mockResolvedValueOnce({
            rows: [ambulance]
        });

        const response = await request(app)
            .get(`/api/ambulances/${ambulanceId}`);

        expect(response.status).toBe(200);
        expect(response.body.data.id).toBe(ambulanceId);
        expect(response.body.data.calling_enabled).toBe(false);

        expect(query.mock.calls[0][1]).toEqual([ambulanceId]);
    });

    it('TC-B63: returns 404 for a missing ambulance', async () => {
        query.mockResolvedValueOnce({
            rows: []
        });

        const response = await request(app)
            .get(`/api/ambulances/${ambulanceId}`);

        expect(response.status).toBe(404);
        expect(response.body.error.code).toBe('NOT_FOUND');
    });

    it('TC-B64: rejects invalid list requests before SQL execution', async () => {
        const invalidRequests = [
            '?limit=101',
            '?page=0',
            '?mode=public',
            '?area=Mirpur&area=Badda',
            '?sort=random',
            '?q='
        ];

        for (const suffix of invalidRequests) {
            const response = await request(app)
                .get(`/api/ambulances${suffix}`);

            expect(response.status).toBe(400);
            expect(response.body.error.code)
                .toBe('INVALID_REQUEST');
        }

        expect(query).not.toHaveBeenCalled();
    });

    it('TC-B65: rejects invalid ambulance detail requests', async () => {
        const invalidId = await request(app)
            .get('/api/ambulances/invalid-id');

        expect(invalidId.status).toBe(400);

        const invalidQuery = await request(app)
            .get(`/api/ambulances/${ambulanceId}?page=1`);

        expect(invalidQuery.status).toBe(400);

        expect(query).not.toHaveBeenCalled();
    });

    it('TC-B66: returns controlled 503 during database failure', async () => {
        query.mockRejectedValueOnce(
            Object.assign(
                new Error('SYNTHETIC_PRIVATE_CONNECTION_INFO'),
                { code: 'ECONNREFUSED' }
            )
        );

        const response = await request(app)
            .get('/api/ambulances');

        expect(response.status).toBe(503);
        expect(response.body.error.code)
            .toBe('SERVICE_UNAVAILABLE');

        expect(response.text)
            .not.toContain('SYNTHETIC_PRIVATE_CONNECTION_INFO');
    });

    it('TC-B67: protects unexpected internal error details', async () => {
        query.mockRejectedValueOnce(
            Object.assign(
                new Error('SYNTHETIC_PRIVATE_SQL_ERROR'),
                { code: '42601' }
            )
        );

        const response = await request(app)
            .get('/api/ambulances');

        expect(response.status).toBe(500);
        expect(response.body.error.code)
            .toBe('INTERNAL_ERROR');

        expect(response.text)
            .not.toContain('SYNTHETIC_PRIVATE_SQL_ERROR');
    });

    it('TC-B68: handles missing database configuration', async () => {
        delete app.locals.database;

        const response = await request(app)
            .get('/api/ambulances');

        expect(response.status).toBe(503);
        expect(response.body.error.code)
            .toBe('SERVICE_UNAVAILABLE');
    });

    it('TC-B69: recovers after simulated database failure', async () => {
        query.mockRejectedValueOnce(
            Object.assign(
                new Error('Temporary outage'),
                { code: '57P01' }
            )
        );

        const failed = await request(app)
            .get('/api/ambulances');

        expect(failed.status).toBe(503);

        const recovered = await request(app)
            .get('/api/ambulances');

        expect(recovered.status).toBe(200);
        expect(recovered.body.data.length).toBe(1);
    });

});
