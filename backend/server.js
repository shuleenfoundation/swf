import { env, assertEnv } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { createApp } from './app.js';
import { SiteImage } from './models/index.js';
import { runSeeder } from './services/seeder.js';

async function main() {
  assertEnv();
  await connectDB();
  console.log('[db] MongoDB connected');
  // Keep media-library indexes in line with the schema (e.g. after the Drive-ID index became partial).
  await SiteImage.syncIndexes().catch((e) => console.error('[db] index sync failed:', e.message));
  // First deployment: fill an empty database with the website's default content (insert-only, runs once per version).
  if (env.SEED_ON_START) await runSeeder().catch((e) => console.error('[seed] start-up seeding failed – the site keeps running:', e.message));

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
