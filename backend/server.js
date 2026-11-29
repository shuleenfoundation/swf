import { env, assertEnv } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { createApp } from './app.js';

async function main() {
  assertEnv();
  await connectDB();
  console.log('[db] MongoDB connected');

  const app = createApp();
  const server = app.listen(env.PORT, () => console.log(`[api] Listening on http://localhost:${env.PORT} (${env.NODE_ENV})`));
  server.on('error', async (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `[api] Port ${env.PORT} is already in use – another server (possibly another copy of this project) is running.\n` +
          `      Find it with: lsof -nP -iTCP:${env.PORT} -sTCP:LISTEN   — stop it, or set a different PORT in .env.`
      );
    } else {
      console.error('[api] Server error:', err.message);
    }
    await disconnectDB().catch(() => {});
    process.exit(1);
  });

  const shutdown = async (signal) => {
    console.log(`[api] ${signal} received, shutting down…`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('[api] Failed to start:', err.message);
  process.exit(1);
});
