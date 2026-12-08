import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import type { ProxyOptions } from 'vite';

function createBackendProxy(target = 'http://127.0.0.1:5000'): ProxyOptions {
  return {
    target,
    changeOrigin: true,
    configure: (proxy) => {
      proxy.on('error', (_err, _req, res) => {
        if ('headersSent' in res && !res.headersSent && 'writeHead' in res) {
          res.writeHead(503, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              success: false,
              code: 'BACKEND_UNREACHABLE',
              message:
                'Backend API server (port 5000) is not running. Start both servers with "npm run dev" or run "npm run dev:backend".',
            })
          );
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': createBackendProxy(),
      '/uploads': createBackendProxy(),
    },
  },
  preview: {
    port: 4173,
    proxy: {
      '/api': createBackendProxy(),
      '/uploads': createBackendProxy(),
    },
  },
});
