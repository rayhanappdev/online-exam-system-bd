'use strict';
const config = require('../config/env');
const { ROLES } = require('../config/constants');
const { hashPassword, verifyPassword, newToken, newId } = require('../utils/security');
const { badRequest, unauthorized, conflict } = require('../utils/errors');
const { requireFields, assertEmail, assertOneOf, cleanString } = require('../utils/validate');
const { publicUser } = require('../models/serializers');

function issueSession(store, user) {
  const token = newToken();
  store.sessions.set(token, { userId: user.id, expiresAt: Date.now() + config.sessionTtlMs });
  return { token, user: publicUser(user) };
}
function register(store, body) {
  requireFields(body, ['name', 'email', 'password']);
  assertEmail(body.email);
  const role = body.role || 'student';
  assertOneOf(role, ROLES, 'role');
  if (role === 'admin') throw badRequest('Admin accounts cannot be self-registered');
  if (String(body.password).length < 6) throw badRequest('Password must be at least 6 characters');
  const email = body.email.toLowerCase();
  if (store.userByEmail(email)) throw conflict('An account with this email already exists');
  const user = {
    id: newId('u'), name: cleanString(body.name, 'name', 80), email, role,
    passwordHash: hashPassword(String(body.password)),
    district: body.district ? cleanString(body.district, 'district', 60) : 'Dhaka',
    institution: body.institution ? cleanString(body.institution, 'institution', 120) : '',
    createdAt: new Date().toISOString(),
  };
  store.users.push(user);
  return issueSession(store, user);
}
function login(store, body) {
  requireFields(body, ['email', 'password']);
  const user = store.userByEmail(String(body.email).toLowerCase());
  if (!user || !verifyPassword(String(body.password), user.passwordHash)) {
    throw unauthorized('Invalid email or password');
  }
  return issueSession(store, user);
}
function logout(store, req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) store.sessions.delete(header.slice(7));
  return { loggedOut: true };
}
module.exports = { register, login, logout, issueSession };
