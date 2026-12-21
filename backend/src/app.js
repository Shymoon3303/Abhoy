import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import { getDatabaseHealth } from './controllers/health.controller.js';
import hospitalRouter from './routes/hospital.routes.js';
import ambulanceRouter from './routes/ambulance.routes.js';
import directoryRouter from './routes/directory.routes.js';
import { routeEstimate } from './controllers/route.controller.js';

const app = express();

app.disable('x-powered-by');

app.use(helmet());

app.use(
    cors({
        origin: [
            'http://localhost:5173',
            'http://127.0.0.1:5173'
        ],
        methods: ['GET', 'POST'],
        credentials: false
    })
);

app.use(express.json({ limit: '16kb' }));

app.use(
    rateLimit({
        windowMs: 60 * 1000,
        limit: 120,
        standardHeaders: true,
        legacyHeaders: false,
        message: {
            success: false,
            error: {
                code: 'RATE_LIMITED',
                message: 'Too many requests. Please try again later.'
            }
        }
    })
);

// The opt-in demo admin router is never mounted unless local startup explicitly enables it.
app.use('/api/admin', (req, res, next) => {
    if (!app.locals.adminRouter) return next();
    return app.locals.adminRouter(req, res, next);
});

app.get('/api/health', getDatabaseHealth);

app.use('/api/hospitals', hospitalRouter);
app.use('/api/ambulances', ambulanceRouter);

app.use('/api', directoryRouter);

app.post('/api/routes/estimate', routeEstimate);

app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        data: {
            name: 'Abhoy API',
            version: '0.1.0',
            status: 'development'
        }
    });
});

app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: {
            code: 'NOT_FOUND',
            message: 'The requested endpoint was not found.'
        }
    });
});

app.use((err, req, res, next) => {
    const invalidJson = err.type === 'entity.parse.failed';
    const tooLarge = err.type === 'entity.too.large';

    const status = invalidJson ? 400 : tooLarge ? 413 : 500;

    res.status(status).json({
        success: false,
        error: {
            code: invalidJson
                ? 'INVALID_REQUEST'
                : tooLarge
                    ? 'PAYLOAD_TOO_LARGE'
                    : 'INTERNAL_ERROR',
            message: invalidJson
                ? 'Invalid JSON request.'
                : tooLarge
                    ? 'Request body is too large.'
                    : 'An unexpected server error occurred.'
        }
    });
});

export default app;
