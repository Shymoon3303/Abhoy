import 'dotenv/config';
import app from './app.js';

const PORT = Number(process.env.PORT ?? 5000);
const HOST = '127.0.0.1';

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
    throw new Error('Invalid server port.');
}

const server = app.listen(PORT, HOST, () => {
    console.log('====================================');
    console.log('Abhoy Backend Server');
    console.log(`Running at http://${HOST}:${PORT}`);
    console.log('Development environment');
    console.log('====================================');
});

server.on('error', (error) => {
    console.error('Server startup failed:', error.code ?? 'UNKNOWN');
    process.exitCode = 1;
});
