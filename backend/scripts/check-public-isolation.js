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
        config.DATA_MODE === 'public',
        'This script requires public mode.'
    );

    pool = createDatabasePool(config);

    await checkDatabaseConnection(pool, config);

    console.log('PASS: Public database identity verified');

    const directories = [
        ['Hospitals', 'public.public_hospital_directory'],
        ['Ambulances', 'public.public_ambulance_directory'],
        ['Hotlines', 'public.public_hotline_directory']
    ];

    for (const [label, view] of directories) {
        const result = await pool.query(
            `SELECT COUNT(*)::int AS total FROM ${view}`
        );

        console.log(
            `PASS: ${label} directory accessible (${result.rows[0].total} records)`
        );
    }

    await verifyDenied(
        'Protected users table access denied',
        'SELECT 1 FROM public.users LIMIT 0'
    );

    await verifyDenied(
        'Demo hospital directory access denied',
        'SELECT 1 FROM demo.hospital_directory LIMIT 0'
    );

    await verifyDenied(
        'Demo ambulance directory access denied',
        'SELECT 1 FROM demo.ambulance_directory LIMIT 0'
    );

    await verifyDenied(
        'Protected provider table access denied',
        'SELECT 1 FROM public.service_providers LIMIT 0'
    );

    const permissions = await pool.query(`
        SELECT
            has_table_privilege(
                current_user,
                'public.service_providers',
                'INSERT'
            ) AS can_insert,

            has_table_privilege(
                current_user,
                'public.service_providers',
                'UPDATE'
            ) AS can_update,

            has_table_privilege(
                current_user,
                'public.service_providers',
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
    console.log('Public isolation verification: 9/9 PASSED');

} catch (error) {
    console.error('Public isolation verification failed.');

    if (typeof error.code === 'string' &&
        /^[A-Z0-9]{5}$/.test(error.code)) {
        console.error(`Database error code: ${error.code}`);
    }

    process.exitCode = 1;

} finally {
    if (pool) {
        await pool.end();
    }
}
