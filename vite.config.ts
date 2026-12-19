import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';
import { editorApi } from './server/editorApi.ts';
import { authHandler } from './server/auth.ts';

function localAuthApi() {
  return { name: 'local-auth-api', configureServer(server: { middlewares: { use: (path: string, handler: (req: any, res: any, next: () => void) => void) => void } }) { server.middlewares.use('/api/auth', async (req, res, next) => {
    const action = new URL(req.url ?? '/', 'http://localhost').pathname.split('/').filter(Boolean).pop();
    if (!action || !['start', 'callback', 'session', 'logout'].includes(action)) return next();
    const headers = new Headers(); for (const [name, value] of Object.entries(req.headers ?? {})) if (typeof value === 'string') headers.set(name, value);
    const request = new Request(`http://${req.headers.host ?? 'localhost'}${req.url ?? '/'}`, { method: req.method ?? 'GET', headers });
    const response = await authHandler(request, action as 'start' | 'callback' | 'session' | 'logout');
    res.statusCode = response.status; response.headers.forEach((value, name) => { if (name !== 'set-cookie') res.setHeader(name, value); });
    const cookies = typeof (response.headers as Headers & { getSetCookie?: () => string[] }).getSetCookie === 'function' ? (response.headers as Headers & { getSetCookie: () => string[] }).getSetCookie() : [];
    if (cookies.length) res.setHeader('Set-Cookie', cookies);
    res.end(await response.text());
  }); } };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), { name: 'local-editor-api', configureServer(server) { server.middlewares.use('/api/editor', (req, res) => { void editorApi(req, res); }); } }, localAuthApi()],
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      // The portal's middleware Vite server uses 24678. Keep Robotics HMR separate.
      hmr: process.env.DISABLE_HMR !== 'true' ? { port: Number(process.env.ROBOTICS_HMR_PORT || 24679) } : false,
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
