import 'dotenv/config';
import { z } from 'zod';

const portSchema = z.coerce.number()
    .int()
    .min(1)
    .max(65535);

const envSchema = z.object({
    NODE_ENV: z.enum([
        'development',
        'test',
        'production'
    ]).default('development'),

    PORT: portSchema.default(5000),

    DATA_MODE: z.enum([
        'public',
        'demo'
    ]).default('public'),

    ROUTING_MODE: z.enum([
        'disabled',
        'osrm_demo'
    ]).default('disabled'),

    DB_HOST: z.string().trim().min(1),

    DB_PORT: portSchema.default(5432),

    DB_NAME: z.string().trim().min(1),

    DB_USER: z.enum([
        'abhoy_app',
        'abhoy_demo_reader'
    ]),

    DB_PASSWORD: z.string().min(1),

    DB_POOL_MAX: z.coerce.number()
        .int()
        .min(1)
        .max(10)
        .default(5),

    DB_CONNECTION_TIMEOUT_MS: z.coerce.number()
        .int()
        .min(1000)
        .max(30000)
        .default(5000),

    DB_IDLE_TIMEOUT_MS: z.coerce.number()
        .int()
        .min(1000)
        .max(120000)
        .default(30000)
}).superRefine((config, ctx) => {

    if (
        config.ROUTING_MODE === 'osrm_demo' &&
        (
            config.NODE_ENV === 'production' ||
            config.DATA_MODE !== 'demo'
        )
    ) {
        ctx.addIssue({
            code: 'custom',
            path: ['ROUTING_MODE'],
            message: 'Demo routing requires non-production demo mode.'
        });
    }

    const expectedUser = config.DATA_MODE === 'demo'
        ? 'abhoy_demo_reader'
        : 'abhoy_app';

    if (config.DB_USER !== expectedUser) {
        ctx.addIssue({
            code: 'custom',
            path: ['DB_USER'],
            message: 'Database role does not match data mode.'
        });
    }

    if (config.DATA_MODE === 'demo') {

        if (config.NODE_ENV === 'production') {
            ctx.addIssue({
                code: 'custom',
                path: ['DATA_MODE'],
                message: 'Demo mode is forbidden in production.'
            });
        }

        if (config.DB_NAME !== 'abhoy_dev') {
            ctx.addIssue({
                code: 'custom',
                path: ['DB_NAME'],
                message: 'Demo mode requires abhoy_dev.'
            });
        }

        if (!['localhost', '127.0.0.1', '::1']
            .includes(config.DB_HOST)) {
            ctx.addIssue({
                code: 'custom',
                path: ['DB_HOST'],
                message: 'Demo database must be local.'
            });
        }
    }
});

export function validateEnvironment(input) {
    const result = envSchema.safeParse(input);

    if (!result.success) {
        const fields = [...new Set(
            result.error.issues.map(
                issue => issue.path.join('.')
            )
        )];

        throw new Error(
            `Invalid environment configuration: ${fields.join(', ')}`
        );
    }

    return Object.freeze(result.data);
}

export function loadEnvironment() {
    return validateEnvironment(process.env);
}
