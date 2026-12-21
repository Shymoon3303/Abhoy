import app from './app.js';
import pg from 'pg';
import { adminEnabled } from './admin/contracts.js';
import { createAdminRouter } from './admin/router.js';

import {
    loadEnvironment
} from './config/env.js';

import {
    createDatabasePool,
    checkDatabaseConnection
} from './config/database.js';

let pool;
let adminPool;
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

        if (adminPool) await adminPool.end();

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

    if (adminEnabled(process.env, config)) {
        adminPool = new pg.Pool({
            host: config.DB_HOST, port: config.DB_PORT, database: config.DB_NAME,
            user: 'abhoy_demo_admin', password: process.env.ADMIN_DB_PASSWORD,
            max: 2, connectionTimeoutMillis: 5000, statement_timeout: 5000,
            application_name: 'abhoy-demo-admin'
        });
        adminPool.on('error', () => console.error('Admin database connection error.'));
        const identity = await adminPool.query("SELECT current_user AS role, has_function_privilege(current_user, 'admin_demo.execute(uuid,text,uuid,jsonb)', 'EXECUTE') AS ready");
        if (identity.rows[0]?.role !== 'abhoy_demo_admin' || !identity.rows[0]?.ready) throw new Error('Admin role not ready.');
        app.locals.adminRouter = createAdminRouter(adminPool);
        console.log('Local synthetic admin enabled.');
    }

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
