import { loadEnvironment } from '../src/config/env.js';

import {
    createDatabasePool,
    checkDatabaseConnection
} from '../src/config/database.js';

let pool;

try {
    const config = loadEnvironment();

    pool = createDatabasePool(config);

    const result = await checkDatabaseConnection(
        pool,
        config
    );

    console.log(JSON.stringify({
        status: 'SUCCESS',
        ...result
    }, null, 2));

} catch {
    console.error(
        'Database verification failed. Check local configuration and database availability.'
    );

    process.exitCode = 1;

} finally {
    if (pool) {
        await pool.end();
    }
}
