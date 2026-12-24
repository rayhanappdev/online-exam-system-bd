'use strict';
const examService = require('../services/examService');
const { ok } = require('../utils/http');
const { authenticate, requireAuth, requireRole } = require('../middleware/auth');
const { CATEGORIES, SUBJECTS } = require('../config/constants');

module.exports = {
  list: (store) => async (req, res, ctx) => ok(res, examService.listExams(store, ctx.query, authenticate(store, req))),
  get: (store) => async (req, res, ctx) => ok(res, examService.getExam(store, ctx.params.id, authenticate(store, req))),
  create: (store) => async (req, res, ctx) => {
    const user = requireAuth(store, req); requireRole(user, ['teacher', 'admin']);
    return ok(res, examService.createExam(store, user, ctx.body), 201);
  },
  update: (store) => async (req, res, ctx) => {
    const user = requireAuth(store, req); requireRole(user, ['teacher', 'admin']);
    return ok(res, examService.updateExam(store, user, ctx.params.id, ctx.body));
  },
  remove: (store) => async (req, res, ctx) => {
    const user = requireAuth(store, req); requireRole(user, ['teacher', 'admin']);
    return ok(res, examService.deleteExam(store, user, ctx.params.id));
  },
  categories: () => async (req, res) => ok(res, { categories: CATEGORIES, subjects: SUBJECTS }),
};
