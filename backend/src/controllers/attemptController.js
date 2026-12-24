'use strict';
const attemptService = require('../services/attemptService');
const { ok } = require('../utils/http');
const { requireAuth, requireRole } = require('../middleware/auth');

module.exports = {
  start: (store) => async (req, res, ctx) => ok(res, attemptService.startAttempt(store, requireAuth(store, req), ctx.body.examId), 201),
  get: (store) => async (req, res, ctx) => ok(res, attemptService.getAttempt(store, requireAuth(store, req), ctx.params.id)),
  saveAnswers: (store) => async (req, res, ctx) => ok(res, attemptService.saveAnswers(store, requireAuth(store, req), ctx.params.id, ctx.body)),
  submit: (store) => async (req, res, ctx) => ok(res, attemptService.submitAttempt(store, requireAuth(store, req), ctx.params.id, ctx.body)),
  myResults: (store) => async (req, res) => ok(res, { results: attemptService.myResults(store, requireAuth(store, req)) }),
  leaderboard: (store) => async (req, res, ctx) => ok(res, attemptService.leaderboard(store, ctx.params.id)),
  examStats: (store) => async (req, res, ctx) => ok(res, attemptService.examStats(store, ctx.params.id)),
  list: (store) => async (req, res, ctx) => {
    const user = requireAuth(store, req); requireRole(user, ['teacher', 'admin']);
    return ok(res, { attempts: attemptService.listAttempts(store, ctx.query) });
  },
};
