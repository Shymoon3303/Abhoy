import { z } from 'zod';

const coordinateOrigin = z.object({
    kind: z.literal('coordinates'),
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180)
}).strict();

const areaOrigin = z.object({
    kind: z.literal('area'),
    district: z.string().trim().min(1).max(100),
    area: z.string().trim().min(1).max(100)
}).strict();

export const routeRequestSchema = z.object({

    origin: z.discriminatedUnion('kind', [
        coordinateOrigin,
        areaOrigin
    ]),

    provider_type: z.enum([
        'hospital',
        'ambulance'
    ]),

    provider_id: z.string().uuid(),

    allow_external_demo_routing:
        z.boolean().default(false)

}).strict();
