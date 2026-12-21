import pg from 'pg';
import { validateEnvironment } from './env.js';

const { Pool } = pg;

export function createDatabasePool(input) {
    const config = validateEnvironment(input);

    const pool = new Pool({
        host: config.DB_HOST,
        port: config.DB_PORT,
        database: config.DB_NAME,
        user: config.DB_USER,
        password: config.DB_PASSWORD,

        max: config.DB_POOL_MAX,

        connectionTimeoutMillis:
            config.DB_CONNECTION_TIMEOUT_MS,

        idleTimeoutMillis:
            config.DB_IDLE_TIMEOUT_MS,

        statement_timeout: 5000,
        query_timeout: 5000,

        application_name: 'abhoy-backend'
    });

    pool.on('error', () => {
        console.error(
            'Unexpected idle database connection error.'
        );
    });

    return pool;
}

export async function checkDatabaseConnection(pool, config) {
    const result = await pool.query(`
        SELECT
            current_user AS database_user,
            current_database() AS database_name
    `);

    const identity = result.rows[0];

    if (
        identity.database_user !== config.DB_USER ||
        identity.database_name !== config.DB_NAME
    ) {
        throw new Error(
            'Unexpected database connection identity.'
        );
    }

    return {
        connected: true,
        database_user: identity.database_user,
        database_name: identity.database_name,
        data_mode: config.DATA_MODE
    };
}
