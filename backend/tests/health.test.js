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

describe('Abhoy Database Health API', () => {

    let query;

    beforeEach(() => {
        query = vi.fn().mockResolvedValue({
            rows: [{ result: 1 }]
        });

        app.locals.database = { query };
        app.locals.dataMode = 'demo';
    });

    afterEach(() => {
        delete app.locals.database;
        delete app.locals.dataMode;

        vi.restoreAllMocks();
    });

    it('TC-B23: returns healthy demo database status', async () => {
        const response = await request(app)
            .get('/api/health');

        expect(response.status).toBe(200);

        expect(response.body).toEqual({
            success: true,
            data: {
                status: 'ok',
                database: 'connected'
            },
            meta: {
                data_mode: 'demo'
            }
        });

        expect(query).toHaveBeenCalledWith('SELECT 1');

        expect(response.headers['cache-control'])
            .toBe('no-store');
    });

    it('TC-B24: returns healthy public database status', async () => {
        app.locals.dataMode = 'public';

        const response = await request(app)
            .get('/api/health');

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.meta.data_mode).toBe('public');
    });

    it('TC-B25: rejects unsupported query parameters', async () => {
        const response = await request(app)
            .get('/api/health?mode=public');

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);

        expect(response.body.error.code)
            .toBe('INVALID_REQUEST');

        expect(query).not.toHaveBeenCalled();
    });

    it('TC-B26: handles missing database pool', async () => {
        delete app.locals.database;

        const response = await request(app)
            .get('/api/health');

        expect(response.status).toBe(503);
        expect(response.body.success).toBe(false);

        expect(response.body.error.code)
            .toBe('SERVICE_UNAVAILABLE');
    });

    it('TC-B27: rejects invalid data mode', async () => {
        app.locals.dataMode = 'invalid';

        const response = await request(app)
            .get('/api/health');

        expect(response.status).toBe(503);

        expect(response.body.error.code)
            .toBe('SERVICE_UNAVAILABLE');

        expect(query).not.toHaveBeenCalled();
    });

    it('TC-B28: protects internal database error details', async () => {
        query.mockRejectedValueOnce(
            new Error('SYNTHETIC_PRIVATE_DATABASE_DETAILS')
        );

        const response = await request(app)
            .get('/api/health');

        expect(response.status).toBe(503);

        expect(response.body).toEqual({
            success: false,
            error: {
                code: 'SERVICE_UNAVAILABLE',
                message: 'The service is temporarily unavailable.'
            }
        });

        expect(response.text)
            .not.toContain('SYNTHETIC_PRIVATE_DATABASE_DETAILS');

        expect(response.headers['cache-control'])
            .toBe('no-store');
    });

    it('TC-B29: recovers after a simulated database failure', async () => {
        query.mockRejectedValueOnce(
            new Error('Temporary connection failure')
        );

        const failedResponse = await request(app)
            .get('/api/health');

        expect(failedResponse.status).toBe(503);

        const recoveredResponse = await request(app)
            .get('/api/health');

        expect(recoveredResponse.status).toBe(200);
        expect(recoveredResponse.body.success).toBe(true);

        expect(recoveredResponse.body.data.database)
            .toBe('connected');
    });

});
