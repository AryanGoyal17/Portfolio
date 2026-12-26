import { loadEnv } from 'vite';

/**
 * Dev only: serves api/ask.js at /api/ask, so `npm run dev` behaves like Vercel. Reads
 * GEMINI_API_KEY from .env.local (git-ignored) into the server process, never into the page.
 */
export function apiDevServer() {
  return {
    name: 'api-dev-server',
    apply: 'serve',
    configureServer(server) {
      const env = loadEnv(server.config.mode, server.config.root, 'GEMINI_');
      Object.assign(process.env, env);

      server.middlewares.use('/api/ask', async (req, res) => {
        try {
          const chunks = [];
          for await (const chunk of req) chunks.push(chunk);
          const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
          const { default: handler } = await server.ssrLoadModule('/api/ask.js');
          const response = await handler.fetch(
            new Request(`http://${req.headers.host}${req.originalUrl}`, {
              method: req.method,
              headers: req.headers,
              body: hasBody ? Buffer.concat(chunks) : undefined,
            }),
          );
          res.statusCode = response.status;
          response.headers.forEach((value, name) => res.setHeader(name, value));
          res.end(Buffer.from(await response.arrayBuffer()));
        } catch (error) {
          server.config.logger.error(`/api/ask: ${error.stack}`);
          res.statusCode = 500;
          res.end();
        }
      });
    },
  };
}
