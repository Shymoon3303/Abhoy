import { loadEnvironment } from '../src/config/env.js';

import {
    createDatabasePool,
    checkDatabaseConnection
} from '../src/config/database.js';

let pool;

function assert(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}

async function verifyDenied(label, sql) {
    try {
        await pool.query(sql);
    } catch (error) {
        if (error.code === '42501') {
            console.log(`PASS: ${label}`);
            return;
        }

        throw new Error(
            `Unexpected database error: ${label}`
        );
    }

    throw new Error(
        `Unauthorized access was allowed: ${label}`
    );
}

try {
    const config = loadEnvironment();

    assert(
        config.DATA_MODE === 'demo',
        'This script requires demo mode.'
    );

    pool = createDatabasePool(config);

    await checkDatabaseConnection(pool, config);

    console.log('PASS: Database identity verified');

    const hospitals = await pool.query(
        'SELECT COUNT(*)::int AS total FROM demo.hospital_directory'
    );

    assert(
        hospitals.rows[0].total === 20,
        'Unexpected demo hospital count.'
    );

    console.log('PASS: 20 demo hospitals accessible');

    const ambulances = await pool.query(
        'SELECT COUNT(*)::int AS total FROM demo.ambulance_directory'
    );

    assert(
        ambulances.rows[0].total === 10,
        'Unexpected demo ambulance count.'
    );

    console.log('PASS: 10 demo ambulances accessible');

    const calling = await pool.query(`
        SELECT COUNT(*)::int AS total
        FROM (
            SELECT calling_enabled
            FROM demo.hospital_directory

            UNION ALL

            SELECT calling_enabled
            FROM demo.ambulance_directory
        ) AS providers
        WHERE calling_enabled IS DISTINCT FROM FALSE
    `);

    assert(
        calling.rows[0].total === 0,
        'Unsafe demo calling configuration.'
    );

    console.log('PASS: All demo calling disabled');

    await verifyDenied(
        'Protected users table access denied',
        'SELECT 1 FROM public.users LIMIT 0'
    );

    await verifyDenied(
        'Public directory access denied',
        'SELECT 1 FROM public.public_hospital_directory LIMIT 0'
    );

    const permissions = await pool.query(`
        SELECT
            has_table_privilege(
                current_user,
                (
    SELECT c.oid
    FROM pg_catalog.pg_class c
    JOIN pg_catalog.pg_namespace n
        ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relname = 'service_providers'
),
                'INSERT'
            ) AS can_insert,

            has_table_privilege(
                current_user,
                (
    SELECT c.oid
    FROM pg_catalog.pg_class c
    JOIN pg_catalog.pg_namespace n
        ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relname = 'service_providers'
),
                'UPDATE'
            ) AS can_update,

            has_table_privilege(
                current_user,
                (
    SELECT c.oid
    FROM pg_catalog.pg_class c
    JOIN pg_catalog.pg_namespace n
        ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relname = 'service_providers'
),
                'DELETE'
            ) AS can_delete
    `);

    const rights = permissions.rows[0];

    assert(
        rights.can_insert === false &&
        rights.can_update === false &&
        rights.can_delete === false,
        'Unexpected database write permissions.'
    );

    console.log('PASS: Provider write privileges denied');

    console.log('--------------------------------');
    console.log('Demo isolation verification: 7/7 PASSED');

} catch {
    console.error('Database isolation verification failed.');
    process.exitCode = 1;

} finally {
    if (pool) {
        await pool.end();
    }
}
