import {
    directoryListQuerySchema,
    directoryIdSchema,
    directoryDetailQuerySchema
} from '../validators/directory.validator.js';

import {
    getAmbulanceList,
    getAmbulanceDetails
} from '../services/ambulance.service.js';

function sendError(res, status, code, message) {
    return res.status(status).json({
        success: false,
        error: { code, message }
    });
}

function getDatabaseContext(req) {
    const pool = req.app.locals.database;
    const dataMode = req.app.locals.dataMode;

    if (
        !pool ||
        typeof pool.query !== 'function' ||
        !['demo', 'public'].includes(dataMode)
    ) {
        return null;
    }

    return { pool, dataMode };
}

function serviceUnavailable(res) {
    return sendError(
        res,
        503,
        'SERVICE_UNAVAILABLE',
        'The service is temporarily unavailable.'
    );
}

function handleDatabaseError(res, error) {
    const code = String(error?.code ?? '');

    const unavailableCodes = new Set([
        '57P01',
        '57P02',
        '57P03',
        '53300',
        '57014',
        'ECONNREFUSED',
        'ECONNRESET',
        'ETIMEDOUT',
        'EPIPE',
        'EHOSTUNREACH',
        'ENETUNREACH',
        'ENOTFOUND',
        'EAI_AGAIN'
    ]);

    const unavailableMessages = new Set([
        'Query read timeout',
        'timeout exceeded when trying to connect',
        'Connection terminated unexpectedly',
        'Connection terminated due to connection timeout'
    ]);

    if (
        code.startsWith('08') ||
        unavailableCodes.has(code) ||
        unavailableMessages.has(error?.message)
    ) {
        return serviceUnavailable(res);
    }

    return sendError(
        res,
        500,
        'INTERNAL_ERROR',
        'An unexpected server error occurred.'
    );
}

export async function listAmbulances(req, res) {
    res.set('Cache-Control', 'no-store');

    const validation =
        directoryListQuerySchema.safeParse(req.query);

    if (!validation.success) {
        return sendError(
            res,
            400,
            'INVALID_REQUEST',
            'Invalid query parameter.'
        );
    }

    const context = getDatabaseContext(req);

    if (!context) {
        return serviceUnavailable(res);
    }

    try {
        const result = await getAmbulanceList(
            context.pool,
            context.dataMode,
            validation.data
        );

        return res.status(200).json({
            success: true,
            ...result
        });

    } catch (error) {
        return handleDatabaseError(res, error);
    }
}

export async function ambulanceDetails(req, res) {
    res.set('Cache-Control', 'no-store');

    const idValidation =
        directoryIdSchema.safeParse(req.params.id);

    const queryValidation =
        directoryDetailQuerySchema.safeParse(req.query);

    if (!idValidation.success || !queryValidation.success) {
        return sendError(
            res,
            400,
            'INVALID_REQUEST',
            'Invalid ambulance identifier or query parameter.'
        );
    }

    const context = getDatabaseContext(req);

    if (!context) {
        return serviceUnavailable(res);
    }

    try {
        const result = await getAmbulanceDetails(
            context.pool,
            context.dataMode,
            idValidation.data
        );

        if (!result) {
            return sendError(
                res,
                404,
                'NOT_FOUND',
                'The requested ambulance was not found.'
            );
        }

        return res.status(200).json({
            success: true,
            ...result
        });

    } catch (error) {
        return handleDatabaseError(res, error);
    }
}
