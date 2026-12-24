'use strict';
class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}
const badRequest = (m, d) => new ApiError(400, m, d);
const unauthorized = (m = 'Login required') => new ApiError(401, m);
const forbidden = (m = 'You do not have permission for this action') => new ApiError(403, m);
const notFound = (m = 'Not found') => new ApiError(404, m);
const conflict = (m) => new ApiError(409, m);
module.exports = { ApiError, badRequest, unauthorized, forbidden, notFound, conflict };
