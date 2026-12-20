import {
    routeRequestSchema
} from '../validators/route.validator.js';

import {
    estimateRoute
} from '../services/route.service.js';

function sendError(res, status, code, message) {
    return res.status(status).json({
        success: false,
        error: { code, message }
    });
}

export async function routeEstimate(req, res) {
    res.set('Cache-Control', 'no-store');

    const validation = routeRequestSchema.safeParse(req.body);

    if (
        !validation.success ||
        Object.keys(req.query).length > 0
    ) {
        return sendError(
            res,
            400,
            'INVALID_REQUEST',
            'Invalid route estimation request.'
        );
    }

    const pool = req.app.locals.database;
    const dataMode = req.app.locals.dataMode;
    const routingMode =
        req.app.locals.routingMode ?? 'disabled';

    if (
        !pool ||
        typeof pool.query !== 'function' ||
        !['demo', 'public'].includes(dataMode)
    ) {
        return sendError(
            res,
            503,
            'SERVICE_UNAVAILABLE',
            'The service is temporarily unavailable.'
        );
    }

    try {
        const result = await estimateRoute(
            pool,
            dataMode,
            routingMode,
            validation.data
        );

        if (!result) {
            return sendError(
                res,
                404,
                'NOT_FOUND',
                'The selected provider or origin location is unavailable.'
            );
        }

        return res.status(200).json({
            success: true,
            ...result
        });

    } catch (error) {
        const code = String(error?.code ?? '');

        if (
            code.startsWith('08') ||
            [
                '57P01', '57P02', '57P03',
                '53300', '57014',
                'ECONNREFUSED', 'ECONNRESET',
                'ETIMEDOUT', 'EPIPE',
                'EHOSTUNREACH', 'ENETUNREACH',
                'ENOTFOUND', 'EAI_AGAIN'
            ].includes(code) ||
            [
                'Query read timeout',
                'timeout exceeded when trying to connect',
                'Connection terminated unexpectedly',
                'Connection terminated due to connection timeout'
            ].includes(error?.message)
        ) {
            return sendError(
                res,
                503,
                'SERVICE_UNAVAILABLE',
                'The service is temporarily unavailable.'
            );
        }

        return sendError(
            res,
            500,
            'INTERNAL_ERROR',
            'An unexpected server error occurred.'
        );
    }
}
