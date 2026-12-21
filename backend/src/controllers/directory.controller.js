import {
    directoryDetailQuerySchema
} from '../validators/directory.validator.js';

import {
    getHotlines,
    getSupportedLocations
} from '../services/directory.service.js';

function sendError(res, status, code, message) {
    return res.status(status).json({
        success: false,
        error: { code, message }
    });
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
        '57P01', '57P02', '57P03',
        '53300', '57014',
        'ECONNREFUSED', 'ECONNRESET',
        'ETIMEDOUT', 'EPIPE',
        'EHOSTUNREACH', 'ENETUNREACH',
        'ENOTFOUND', 'EAI_AGAIN'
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

async function handleDirectoryRequest(req, res, service) {
    res.set('Cache-Control', 'no-store');

    const validation =
        directoryDetailQuerySchema.safeParse(req.query);

    if (!validation.success) {
        return sendError(
            res,
            400,
            'INVALID_REQUEST',
            'Query parameters are not supported.'
        );
    }

    const pool = req.app.locals.database;
    const dataMode = req.app.locals.dataMode;

    if (
        !pool ||
        typeof pool.query !== 'function' ||
        !['demo', 'public'].includes(dataMode)
    ) {
        return serviceUnavailable(res);
    }

    try {
        const result = await service(pool, dataMode);

        return res.status(200).json({
            success: true,
            ...result
        });

    } catch (error) {
        return handleDatabaseError(res, error);
    }
}

export async function listHotlines(req, res) {
    return handleDirectoryRequest(
        req,
        res,
        getHotlines
    );
}

export async function listSupportedLocations(req, res) {
    return handleDirectoryRequest(
        req,
        res,
        getSupportedLocations
    );
}
