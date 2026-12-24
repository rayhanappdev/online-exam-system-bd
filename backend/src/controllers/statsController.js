'use strict';
const statsService = require('../services/statsService');
const { ok } = require('../utils/http');
const { requireAuth, requireRole } = require('../middleware/auth');

module.exports = {
  health: (store) => async (req, res) => ok(res, {
    status: 'ok', service: 'PorikkhaBD API', time: new Date().toISOString(),
    exams: store.exams.length, questions: store.questions.length,
  }),
  publicStats: (store) => async (req, res) => ok(res, statsService.publicStats(store)),
  dashboard: (store) => async (req, res) => {
    const user = requireAuth(store, req); requireRole(user, ['teacher', 'admin']);
    return ok(res, statsService.dashboard(store));
  },
};
