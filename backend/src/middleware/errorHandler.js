'use strict';
const { sendError } = require('../utils/http');
function withErrorHandling(handler) {
  return async (req, res, ctx) => {
    try { await handler(req, res, ctx); }
    catch (err) { if (!res.headersSent) sendError(res, err); }
  };
}
module.exports = { withErrorHandling };
