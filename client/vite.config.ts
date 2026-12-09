// imports
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import svgr from 'vite-plugin-svgr';

/**
 * Keep these in sync with server/.env:
 *   CLIENT_URL = http://localhost:5173  -> server.port (CORS origin and the
 *                                          link inside the verification email)
 *   APP_HOST / APP_PORT / APP_PREFIX    -> proxy target and path
 */
const CLIENT_PORT = 5173;
const API_PREFIX = '/api/v1';
const API_TARGET = 'http://127.0.0.1:3000';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), svgr()],

  server: {
    port: CLIENT_PORT,
    strictPort: true,
    proxy: {
      // The browser only talks to the Vite origin, so the API and the SPA are
      // same-origin in development. This matters for the signed, SameSite=Lax
      // refresh-token cookie (a localhost -> 127.0.0.1 request is cross-site
      // and would not carry it).
      [API_PREFIX]: { target: API_TARGET, changeOrigin: true },
    },
  },
});
