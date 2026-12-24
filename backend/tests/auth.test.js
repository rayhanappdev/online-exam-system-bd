'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { startTestServer } = require('./helpers');
const { hashPassword, verifyPassword } = require('../src/utils/security');

test('password hashing verifies and rejects wrong passwords', () => {
  const stored = hashPassword('secret123');
  assert.equal(verifyPassword('secret123', stored), true);
  assert.equal(verifyPassword('wrong', stored), false);
  assert.ok(!stored.includes('secret123'));
});

test('seeded demo accounts can login with their roles', async (t) => {
  const { request } = await startTestServer(t);
  for (const [email, password, role] of [
    ['admin@porikkhabd.com', 'admin123', 'admin'],
    ['teacher@porikkhabd.com', 'teacher123', 'teacher'],
    ['student@porikkhabd.com', 'student123', 'student'],
  ]) {
    const res = await request('POST', '/api/auth/login', { body: { email, password } });
    assert.equal(res.status, 200);
    assert.equal(res.json.data.user.role, role);
    assert.ok(res.json.data.token.length > 20);
    assert.equal(res.json.data.user.passwordHash, undefined);
  }
});

test('login rejects a wrong password', async (t) => {
  const { request } = await startTestServer(t);
  const res = await request('POST', '/api/auth/login', { body: { email: 'student@porikkhabd.com', password: 'nope123' } });
  assert.equal(res.status, 401);
});

test('register creates a student and rejects duplicate email and admin self-registration', async (t) => {
  const { request } = await startTestServer(t);
  const body = { name: 'New Student', email: 'new@example.com', password: 'student123', role: 'student' };
  const created = await request('POST', '/api/auth/register', { body });
  assert.equal(created.status, 201);
  assert.equal(created.json.data.user.role, 'student');
  const duplicate = await request('POST', '/api/auth/register', { body });
  assert.equal(duplicate.status, 409);
  const admin = await request('POST', '/api/auth/register', { body: { ...body, email: 'x@example.com', role: 'admin' } });
  assert.equal(admin.status, 400);
});

test('me requires a valid token and logout invalidates it', async (t) => {
  const { request, login } = await startTestServer(t);
  assert.equal((await request('GET', '/api/auth/me')).status, 401);
  const token = await login('student@porikkhabd.com', 'student123');
  const me = await request('GET', '/api/auth/me', { token });
  assert.equal(me.json.data.user.email, 'student@porikkhabd.com');
  await request('POST', '/api/auth/logout', { token, body: {} });
  assert.equal((await request('GET', '/api/auth/me', { token })).status, 401);
});
