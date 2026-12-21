import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';

describe('Abhoy Rate Limit Enforcement', () => {
    it('TC-B09: rejects requests exceeding the rate limit', async () => {
        for (let i = 0; i < 120; i++) {
            const response = await request(app).get('/');
            expect(response.status).toBe(200);
        }

        const blocked = await request(app).get('/');

        expect(blocked.status).toBe(429);
        expect(blocked.body.success).toBe(false);
        expect(blocked.body.error.code)
            .toBe('RATE_LIMITED');
        expect(blocked.headers['retry-after'])
            .toBeDefined();
    }, 15000);
});
