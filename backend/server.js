'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const config = require('./src/config/env');
const { createStore } = require('./src/models/store');
const { buildRoutes } = require('./src/routes');
const { applyCors } = require('./src/middleware/cors');
const { withErrorHandling } = require('./src/middleware/errorHandler');
const { readJsonBody, sendError } = require('./src/utils/http');
const { notFound } = require('./src/utils/errors');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon', '.md': 'text/markdown; charset=utf-8',
};

function serveStatic(req, res, pathname) {
  const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\//, '');
  const filePath = path.resolve(config.frontendDir, relative);
  if (!filePath.startsWith(config.frontendDir)) { sendError(res, notFound('Not found')); return; }
  fs.readFile(filePath, (err, content) => {
    if (err) {
      // SPA fallback for client-side routes.
      fs.readFile(path.join(config.frontendDir, 'index.html'), (fallbackErr, html) => {
        if (fallbackErr) { sendError(res, notFound('Not found')); return; }
        res.writeHead(200, { 'Content-Type': MIME['.html'] });
        res.end(html);
      });
      return;
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(content);
  });
}

function createServer(store = createStore()) {
  const router = buildRoutes(store);
  const handler = withErrorHandling(async (req, res) => {
    if (applyCors(req, res)) return;
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname.replace(/\/+$/, '') || '/';
    if (pathname.startsWith('/api/')) {
      const matched = router.match(req.method, pathname);
      if (!matched) throw notFound(`No route for ${req.method} ${pathname}`);
      const body = ['POST', 'PUT', 'PATCH'].includes(req.method) ? await readJsonBody(req) : {};
      const query = Object.fromEntries(url.searchParams.entries());
      await matched.handler(req, res, { params: matched.params, query, body });
      return;
    }
    if (req.method !== 'GET') throw notFound('Not found');
    serveStatic(req, res, pathname);
  });
  const server = http.createServer(handler);
  server.store = store;
  return server;
}

if (require.main === module) {
  const server = createServer();
  server.listen(config.port, config.host, () => {
    console.log(`PorikkhaBD running at http://localhost:${config.port}`);
    console.log('Demo accounts: admin@porikkhabd.com/admin123, teacher@porikkhabd.com/teacher123, student@porikkhabd.com/student123');
  });
}
module.exports = { createServer };
