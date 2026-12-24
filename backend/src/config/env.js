'use strict';
const path = require('node:path');
module.exports = {
  port: Number(process.env.PORT || 5000),
  host: process.env.HOST || '0.0.0.0',
  nodeEnv: process.env.NODE_ENV || 'development',
  sessionTtlMs: Number(process.env.SESSION_TTL_HOURS || 24) * 60 * 60 * 1000,
  frontendDir: path.resolve(__dirname, '../../../frontend'),
  maxBodyBytes: 1024 * 1024,
};
