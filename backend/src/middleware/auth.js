'use strict';
const { unauthorized, forbidden } = require('../utils/errors');

function authenticate(store, req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return null;
  const session = store.sessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    if (session) store.sessions.delete(token);
    return null;
  }
  return store.userById(session.userId) || null;
}
function requireAuth(store, req) {
  const user = authenticate(store, req);
  if (!user) throw unauthorized('Please login to continue');
  return user;
}
function requireRole(user, roles) {
  if (!roles.includes(user.role)) throw forbidden(`This action requires role: ${roles.join(' or ')}`);
}
module.exports = { authenticate, requireAuth, requireRole };
