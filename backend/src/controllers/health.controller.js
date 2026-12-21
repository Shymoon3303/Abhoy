export async function getDatabaseHealth(req, res) {
    res.set('Cache-Control', 'no-store');

    if (Object.keys(req.query).length > 0) {
        return res.status(400).json({
            success: false,
            error: {
                code: 'INVALID_REQUEST',
                message: 'Query parameters are not supported.'
            }
        });
    }

    const pool = req.app.locals.database;
    const dataMode = req.app.locals.dataMode;

    try {
        if (
            !pool ||
            !['demo', 'public'].includes(dataMode)
        ) {
            throw new Error('Database is not initialized.');
        }

        await pool.query('SELECT 1');

        return res.status(200).json({
            success: true,
            data: {
                status: 'ok',
                database: 'connected'
            },
            meta: {
                data_mode: dataMode
            }
        });

    } catch {
        return res.status(503).json({
            success: false,
            error: {
                code: 'SERVICE_UNAVAILABLE',
                message: 'The service is temporarily unavailable.'
            }
        });
    }
}
