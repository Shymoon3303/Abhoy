import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';

describe('Abhoy Backend Foundation', () => {

    it('TC-B01: returns a successful root response', async () => {
        const response = await request(app).get('/');

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.name).toBe('Abhoy API');
        expect(response.body.data.version).toBe('0.1.0');
    });

    it('TC-B02: includes security headers', async () => {
        const response = await request(app).get('/');

        expect(response.headers['x-content-type-options'])
            .toBe('nosniff');

        expect(response.headers['x-frame-options'])
            .toBe('SAMEORIGIN');

        expect(response.headers['content-security-policy'])
            .toBeDefined();

        expect(response.headers['x-powered-by'])
            .toBeUndefined();
    });

    it('TC-B03: handles unknown endpoints', async () => {
        const response = await request(app)
            .get('/api/unknown');

        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe('NOT_FOUND');
    });

    it('TC-B04: allows the approved frontend origin', async () => {
        const response = await request(app)
            .get('/')
            .set('Origin', 'http://localhost:5173');

        expect(response.headers['access-control-allow-origin'])
            .toBe('http://localhost:5173');
    });

    it('TC-B05: omits CORS permission for unapproved origins', async () => {
        const response = await request(app)
            .get('/')
            .set('Origin', 'https://example.com');

        expect(response.headers['access-control-allow-origin'])
            .toBeUndefined();
    });

    it('TC-B06: returns rate limit headers', async () => {
        const response = await request(app).get('/');

        expect(response.headers['ratelimit-limit'])
            .toBe('120');

        expect(response.headers['ratelimit-remaining'])
            .toBeDefined();
    });

    it('TC-B07: rejects malformed JSON', async () => {
        const response = await request(app)
            .post('/api/unknown')
            .set('Content-Type', 'application/json')
            .send('{"invalid":');

        expect(response.status).toBe(400);
        expect(response.body.error.code)
            .toBe('INVALID_REQUEST');
    });

    it('TC-B08: rejects oversized request bodies', async () => {
        const response = await request(app)
            .post('/api/unknown')
            .send({ payload: 'a'.repeat(20000) });

        expect(response.status).toBe(413);
        expect(response.body.error.code)
            .toBe('PAYLOAD_TOO_LARGE');
    });

});
