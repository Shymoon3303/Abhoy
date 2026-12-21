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

describe('Abhoy Hotline and Locations APIs', () => {

    let query;

    beforeEach(() => {
        query = vi.fn().mockResolvedValue({
            rows: []
        });

        app.locals.database = { query };
        app.locals.dataMode = 'demo';
    });

    afterEach(() => {
        delete app.locals.database;
        delete app.locals.dataMode;
        vi.restoreAllMocks();
    });

    it('TC-B70: returns no synthetic hotlines in demo mode', async () => {
        const response = await request(app)
            .get('/api/hotlines');

        expect(response.status).toBe(200);

        expect(response.body).toEqual({
            success: true,
            data: [],
            meta: {
                data_mode: 'demo'
            }
        });

        expect(query).not.toHaveBeenCalled();
    });

    it('TC-B71: returns empty public hotline directory', async () => {
        app.locals.dataMode = 'public';

        const response = await request(app)
            .get('/api/hotlines');

        expect(response.status).toBe(200);
        expect(response.body.data).toEqual([]);
        expect(response.body.meta.data_mode).toBe('public');

        expect(query.mock.calls[0][0])
            .toContain('public.public_hotline_directory');
    });

    it('TC-B72: maps public hotline fixture safely', async () => {
        app.locals.dataMode = 'public';

        query.mockResolvedValueOnce({
            rows: [{
                hotline_id:
                    '00000000-0000-4000-8000-000000000001',
                service_name_bn: 'পরীক্ষামূলক সেবা',
                service_name_en: 'Synthetic fixture',
                phone_number: 'NOT-DIALABLE',
                verification_status: 'VERIFIED',
                last_verified_at: '2026-12-20T00:00:00Z',
                source_url: 'https://example.invalid'
            }]
        });

        const response = await request(app)
            .get('/api/hotlines');

        expect(response.status).toBe(200);

        const record = response.body.data[0];

        expect(record.name_bn).toBe('পরীক্ষামূলক সেবা');
        expect(record.name_en).toBe('Synthetic fixture');
        expect(record.phone_number).toBe('NOT-DIALABLE');
        expect(record.is_demo).toBe(false);
        expect(record.calling_enabled).toBe(false);
        expect(record.last_verified_at)
            .toBe('2026-12-20T00:00:00.000Z');
    });

    it('TC-B73: returns demo-supported locations', async () => {
        query.mockResolvedValueOnce({
            rows: [
                { district: 'Dhaka', area: 'Badda' },
                { district: 'Dhaka', area: 'Mirpur' }
            ]
        });

        const response = await request(app)
            .get('/api/locations');

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(2);
        expect(response.body.meta.data_mode).toBe('demo');

        const sql = query.mock.calls[0][0];

        expect(sql).toContain('demo.hospital_directory');
        expect(sql).toContain('demo.ambulance_directory');
        expect(sql).toContain('UNION');
    });

    it('TC-B74: uses only public location views', async () => {
        app.locals.dataMode = 'public';

        const response = await request(app)
            .get('/api/locations');

        expect(response.status).toBe(200);
        expect(response.body.meta.data_mode).toBe('public');

        const sql = query.mock.calls[0][0];

        expect(sql).toContain('public.public_hospital_directory');
        expect(sql).toContain('public.public_ambulance_directory');
        expect(sql).not.toContain('demo.hospital_directory');
    });

    it('TC-B75: returns empty supported locations', async () => {
        const response = await request(app)
            .get('/api/locations');

        expect(response.status).toBe(200);
        expect(response.body.data).toEqual([]);
    });

    it('TC-B76: rejects unsupported hotline and location queries', async () => {
        for (const endpoint of ['hotlines', 'locations']) {
            const response = await request(app)
                .get(`/api/${endpoint}?mode=public`);

            expect(response.status).toBe(400);
            expect(response.body.error.code)
                .toBe('INVALID_REQUEST');
        }

        expect(query).not.toHaveBeenCalled();
    });

    it('TC-B77: protects against missing database configuration', async () => {
        delete app.locals.database;

        const response = await request(app)
            .get('/api/locations');

        expect(response.status).toBe(503);
        expect(response.body.error.code)
            .toBe('SERVICE_UNAVAILABLE');
    });

    it('TC-B78: handles public hotline database failure', async () => {
        app.locals.dataMode = 'public';

        query.mockRejectedValueOnce(
            Object.assign(
                new Error('SYNTHETIC_PRIVATE_DATABASE_ERROR'),
                { code: 'ECONNREFUSED' }
            )
        );

        const response = await request(app)
            .get('/api/hotlines');

        expect(response.status).toBe(503);
        expect(response.text)
            .not.toContain('SYNTHETIC_PRIVATE_DATABASE_ERROR');
    });

    it('TC-B79: handles locations database failure', async () => {
        query.mockRejectedValueOnce(
            Object.assign(
                new Error('Temporary outage'),
                { code: '57P01' }
            )
        );

        const response = await request(app)
            .get('/api/locations');

        expect(response.status).toBe(503);
        expect(response.body.error.code)
            .toBe('SERVICE_UNAVAILABLE');
    });

    it('TC-B80: protects unexpected internal errors', async () => {
        query.mockRejectedValueOnce(
            Object.assign(
                new Error('SYNTHETIC_PRIVATE_SQL_ERROR'),
                { code: '42601' }
            )
        );

        const response = await request(app)
            .get('/api/locations');

        expect(response.status).toBe(500);
        expect(response.body.error.code)
            .toBe('INTERNAL_ERROR');

        expect(response.text)
            .not.toContain('SYNTHETIC_PRIVATE_SQL_ERROR');
    });

    it('TC-B81: prevents unintended caching', async () => {
        for (const endpoint of ['hotlines', 'locations']) {
            const response = await request(app)
                .get(`/api/${endpoint}`);

            expect(response.status).toBe(200);

            expect(response.headers['cache-control'])
                .toBe('no-store');
        }
    });

});
