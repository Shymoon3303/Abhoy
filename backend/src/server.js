import app from './app.js';

import {
    loadEnvironment
} from './config/env.js';

import {
    createDatabasePool,
    checkDatabaseConnection
} from './config/database.js';

let pool;
let server;
let shuttingDown = false;

async function shutdown(reason, exitCode = 0) {
    if (shuttingDown) {
        return;
    }

    shuttingDown = true;

    console.log(`Shutdown requested: ${reason}`);

    const timer = setTimeout(() => {
        console.error('Graceful shutdown timed out.');
        process.exit(1);
    }, 10000);

    timer.unref();

    try {
        if (server?.listening) {
            await new Promise((resolve, reject) => {
                server.close(error => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve();
                    }
                });
            });
        }

        if (pool) {
            await pool.end();
        }

        console.log('Database connections closed.');
        console.log('Abhoy server stopped safely.');

        process.exitCode = exitCode;

    } catch {
        console.error('Graceful shutdown failed.');
        process.exitCode = 1;

    } finally {
        clearTimeout(timer);
    }
}

async function startServer() {
    const config = loadEnvironment();

    pool = createDatabasePool(config);

    await checkDatabaseConnection(pool, config);

    console.log('PostgreSQL connection verified.');
    console.log(`Data mode: ${config.DATA_MODE}`);

    app.locals.database = pool;
    app.locals.dataMode = config.DATA_MODE;
    app.locals.routingMode = config.ROUTING_MODE;

    const HOST = '127.0.0.1';

    server = app.listen(config.PORT, HOST, () => {
        console.log('====================================');
        console.log('Abhoy Backend Server');
        console.log(`Running at http://${HOST}:${config.PORT}`);
        console.log(`Environment: ${config.NODE_ENV}`);
        console.log(`Data mode: ${config.DATA_MODE}`);
        console.log('====================================');
    });

    server.on('error', () => {
        console.error('HTTP server error.');
        void shutdown('SERVER_ERROR', 1);
    });

    process.once('SIGINT', () => {
        void shutdown('SIGINT');
    });

    process.once('SIGTERM', () => {
        void shutdown('SIGTERM');
    });
}

startServer().catch(async () => {
    console.error(
        'Backend startup failed. Check local configuration and database availability.'
    );

    await shutdown('STARTUP_FAILURE', 1);
});
