'use strict';
const questionService = require('../services/questionService');
const { ok } = require('../utils/http');
const { requireAuth, requireRole } = require('../middleware/auth');

function teacher(store, req) {
  const user = requireAuth(store, req);
  requireRole(user, ['teacher', 'admin']);
  return user;
}
module.exports = {
  list: (store) => async (req, res, ctx) => { teacher(store, req); return ok(res, questionService.listQuestions(store, ctx.query)); },
  listForExam: (store) => async (req, res, ctx) => ok(res, questionService.listExamQuestions(store, teacher(store, req), ctx.params.id)),
  create: (store) => async (req, res, ctx) => ok(res, questionService.createQuestion(store, teacher(store, req), ctx.params.id, ctx.body), 201),
  bulk: (store) => async (req, res, ctx) => ok(res, questionService.bulkImport(store, teacher(store, req), ctx.params.id, ctx.body), 201),
  update: (store) => async (req, res, ctx) => ok(res, questionService.updateQuestion(store, teacher(store, req), ctx.params.id, ctx.body)),
  remove: (store) => async (req, res, ctx) => ok(res, questionService.deleteQuestion(store, teacher(store, req), ctx.params.id, ctx.query.examId)),
};
