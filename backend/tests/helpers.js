'use strict';
const { createServer } = require('../server');
async function startTestServer(t) {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  async function request(method, path, { token, body } = {}) {
    const res = await fetch(`${base}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: res.status, json: await res.json() };
  }
  async function login(email, password) {
    const { json } = await request('POST', '/api/auth/login', { body: { email, password } });
    return json.data.token;
  }
  return { server, base, request, login, store: server.store };
}
module.exports = { startTestServer };
