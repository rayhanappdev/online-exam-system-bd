'use strict';
const authService = require('../services/authService');
const { ok } = require('../utils/http');
const { requireAuth } = require('../middleware/auth');
const { publicUser } = require('../models/serializers');

module.exports = {
  register: (store) => async (req, res, ctx) => ok(res, authService.register(store, ctx.body), 201),
  login: (store) => async (req, res, ctx) => ok(res, authService.login(store, ctx.body)),
  me: (store) => async (req, res) => ok(res, { user: publicUser(requireAuth(store, req)) }),
  logout: (store) => async (req, res) => ok(res, authService.logout(store, req)),
};
