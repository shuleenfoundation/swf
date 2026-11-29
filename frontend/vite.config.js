import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode, command }) => {
  // VITE_* variables are read from the project-root .env as well as frontend/.env
  const env = { ...loadEnv(mode, '..', 'VITE_'), ...loadEnv(mode, '.', 'VITE_') };
  const apiPort = process.env.API_PORT || '5050';
  // When the backend is not running, Vite's proxy would answer with an empty "500 text/plain",
  // which looks like an API bug. Answer with a clear JSON 503 in the API's own error format instead.
  const apiProxy = {
    '/api': {
      target: `http://127.0.0.1:${apiPort}`,
      changeOrigin: false,
      configure: (proxy) => {
        proxy.on('error', (err, _req, res) => {
          console.error(`[proxy] API on port ${apiPort} unreachable (${err.code || err.message}). Start it with: npm run dev`);
          if (res && !res.headersSent && typeof res.writeHead === 'function') {
            res.writeHead(503, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
              success: false,
              error: { code: 'API_UNAVAILABLE', message: `The API server is not reachable on port ${apiPort}. Please start the backend and try again.` },
            }));
          }
        });
      },
    },
  };
  return {
    plugins: [react()],
    envDir: '..',
    server: { port: 5173, proxy: apiProxy },
    preview: { port: 4173, proxy: apiProxy },
    define: {
      __SITE_URL__: JSON.stringify(env.VITE_SITE_URL || ''),
      // The shared root .env may contain NODE_ENV for the backend; never let it switch React into dev mode in builds.
      ...(command === 'build' ? { 'process.env.NODE_ENV': JSON.stringify('production') } : {}),
    },
    build: {
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks: (id) => (/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id) ? 'react' : undefined),
        },
      },
    },
  };
});
