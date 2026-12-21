import { z } from 'zod';

const optionalTextFilter = z.string()
    .trim()
    .min(1)
    .max(100)
    .optional();

function positiveIntegerParameter(maximum, defaultValue) {
    return z.string()
        .regex(/^[0-9]+$/)
        .transform(Number)
        .pipe(
            z.number()
                .int()
                .min(1)
                .max(maximum)
        )
        .default(defaultValue);
}

export const directoryListQuerySchema = z.object({

    q: optionalTextFilter,

    district: optionalTextFilter,

    area: optionalTextFilter,

    page: positiveIntegerParameter(10000, 1),

    limit: positiveIntegerParameter(100, 20),

    sort: z.enum([
        'name_asc',
        'name_desc'
    ]).default('name_asc')

}).strict();

export const directoryIdSchema = z.string().uuid();

export const directoryDetailQuerySchema = z.object({}).strict();
