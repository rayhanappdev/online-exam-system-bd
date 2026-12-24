'use strict';
const { ApiError, badRequest } = require('./errors');
const config = require('../config/env');

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  });
  res.end(body);
}
const ok = (res, data, status = 200) => sendJson(res, status, { success: true, data });

function sendError(res, err) {
  const status = err instanceof ApiError ? err.status : 500;
  if (status >= 500) console.error(err);
  sendJson(res, status, {
    success: false,
    error: status >= 500 ? 'Internal server error' : err.message,
    ...(err.details ? { details: err.details } : {}),
  });
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > config.maxBodyBytes) reject(badRequest('Request body is too large'));
      else chunks.push(chunk);
    });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch { reject(badRequest('Request body must be valid JSON')); }
    });
    req.on('error', reject);
  });
}

function pagination(query, defaultLimit = 12, maxLimit = 100) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(maxLimit, Math.max(1, Number.parseInt(query.limit, 10) || defaultLimit));
  return { page, limit, offset: (page - 1) * limit };
}
function paginate(items, query, defaultLimit) {
  const { page, limit, offset } = pagination(query, defaultLimit);
  return {
    items: items.slice(offset, offset + limit),
    pagination: { page, limit, total: items.length, totalPages: Math.max(1, Math.ceil(items.length / limit)) },
  };
}
module.exports = { sendJson, ok, sendError, readJsonBody, pagination, paginate };
