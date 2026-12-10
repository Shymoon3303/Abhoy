import { describe, it, expect } from 'vitest';
import { validateEnvironment } from '../src/config/env.js';

const validDemo = {
    NODE_ENV: 'development',
    PORT: '5000',
    DATA_MODE: 'demo',
    DB_HOST: 'localhost',
    DB_PORT: '5432',
    DB_NAME: 'abhoy_dev',
    DB_USER: 'abhoy_demo_reader',
    DB_PASSWORD: 'test-only-password',
    DB_POOL_MAX: '5',
    DB_CONNECTION_TIMEOUT_MS: '5000',
    DB_IDLE_TIMEOUT_MS: '30000'
};

describe('Abhoy Environment Validation', () => {

    it('TC-B10: accepts valid demo configuration', () => {
        const config = validateEnvironment(validDemo);

        expect(config.DATA_MODE).toBe('demo');
        expect(config.DB_USER).toBe('abhoy_demo_reader');
        expect(config.PORT).toBe(5000);
        expect(config.DB_POOL_MAX).toBe(5);
        expect(Object.isFrozen(config)).toBe(true);
    });

    it('TC-B11: accepts valid public configuration', () => {
        const config = validateEnvironment({
            ...validDemo,
            DATA_MODE: 'public',
            DB_USER: 'abhoy_app'
        });

        expect(config.DATA_MODE).toBe('public');
        expect(config.DB_USER).toBe('abhoy_app');
    });

    it('TC-B12: defaults to public data mode', () => {
        const input = {
            ...validDemo,
            DB_USER: 'abhoy_app'
        };

        delete input.DATA_MODE;

        const config = validateEnvironment(input);

        expect(config.DATA_MODE).toBe('public');
    });

    it('TC-B13: rejects invalid data mode', () => {
        expect(() => validateEnvironment({
            ...validDemo,
            DATA_MODE: 'unknown'
        })).toThrow('DATA_MODE');
    });

    it('TC-B14: rejects PostgreSQL superuser', () => {
        expect(() => validateEnvironment({
            ...validDemo,
            DB_USER: 'postgres'
        })).toThrow('DB_USER');
    });

    it('TC-B15: rejects mismatched database role', () => {
        expect(() => validateEnvironment({
            ...validDemo,
            DB_USER: 'abhoy_app'
        })).toThrow('DB_USER');
    });

    it('TC-B16: rejects empty database password', () => {
        expect(() => validateEnvironment({
            ...validDemo,
            DB_PASSWORD: ''
        })).toThrow('DB_PASSWORD');
    });

    it('TC-B17: rejects invalid server port', () => {
        expect(() => validateEnvironment({
            ...validDemo,
            PORT: '70000'
        })).toThrow('PORT');
    });

    it('TC-B18: rejects demo mode in production', () => {
        expect(() => validateEnvironment({
            ...validDemo,
            NODE_ENV: 'production'
        })).toThrow('DATA_MODE');
    });

    it('TC-B19: rejects incorrect demo database', () => {
        expect(() => validateEnvironment({
            ...validDemo,
            DB_NAME: 'another_database'
        })).toThrow('DB_NAME');
    });

    it('TC-B20: rejects remote demo database', () => {
        expect(() => validateEnvironment({
            ...validDemo,
            DB_HOST: '192.0.2.10'
        })).toThrow('DB_HOST');
    });

    it('TC-B21: rejects excessive connection pool', () => {
        expect(() => validateEnvironment({
            ...validDemo,
            DB_POOL_MAX: '100'
        })).toThrow('DB_POOL_MAX');
    });

    it('TC-B22: does not expose passwords in errors', () => {
        const password = 'sensitive-test-password';

        let error;

        try {
            validateEnvironment({
                ...validDemo,
                DB_PASSWORD: password,
                PORT: 'invalid'
            });
        } catch (caught) {
            error = caught;
        }

        expect(error).toBeInstanceOf(Error);
        expect(error.message).toContain('PORT');
        expect(error.message).not.toContain(password);
        expect(error.stack).not.toContain(password);
    });

});
