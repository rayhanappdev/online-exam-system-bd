'use strict';
const { SUBJECTS, DIFFICULTIES } = require('../config/constants');
const { newId } = require('../utils/security');
const { badRequest, notFound } = require('../utils/errors');
const { requireFields, assertOneOf, cleanString } = require('../utils/validate');
const { paginate } = require('../utils/http');
const { questionView } = require('../models/serializers');
const { assertCanManage } = require('./examService');

function validateQuestion(body, partial = false) {
  if (!partial) requireFields(body, ['text', 'options', 'correctIndex', 'subject']);
  const out = {};
  if (body.text !== undefined) out.text = cleanString(body.text, 'text', 1000);
  if (body.options !== undefined) {
    if (!Array.isArray(body.options) || body.options.length !== 4 || body.options.some((o) => typeof o !== 'string' || !o.trim())) {
      throw badRequest('options must be an array of 4 non-empty strings');
    }
    out.options = body.options.map((o) => o.trim().slice(0, 300));
  }
  if (body.correctIndex !== undefined) {
    const idx = Number(body.correctIndex);
    if (!Number.isInteger(idx) || idx < 0 || idx > 3) throw badRequest('correctIndex must be an integer between 0 and 3');
    out.correctIndex = idx;
  }
  if (body.subject !== undefined) { assertOneOf(body.subject, SUBJECTS, 'subject'); out.subject = body.subject; }
  if (body.topic !== undefined) out.topic = String(body.topic).trim().slice(0, 80) || 'General';
  if (body.explanation !== undefined) out.explanation = String(body.explanation).trim().slice(0, 1000);
  if (body.difficulty !== undefined) { assertOneOf(body.difficulty, DIFFICULTIES, 'difficulty'); out.difficulty = body.difficulty; }
  return out;
}
function makeQuestion(user, data, examId) {
  return {
    id: newId('q'), topic: 'General', explanation: '', difficulty: 'medium',
    ...data, examIds: examId ? [examId] : [],
    createdBy: user.id, createdAt: new Date().toISOString(),
  };
}
function listQuestions(store, query) {
  let questions = [...store.questions];
  if (query.subject) questions = questions.filter((q) => q.subject === query.subject);
  if (query.difficulty) questions = questions.filter((q) => q.difficulty === query.difficulty);
  if (query.examId) questions = questions.filter((q) => q.examIds.includes(query.examId));
  if (query.q) {
    const needle = query.q.toLowerCase();
    questions = questions.filter((q) => `${q.text} ${q.topic} ${q.subject}`.toLowerCase().includes(needle));
  }
  return paginate(questions.map((q) => questionView(q, { includeAnswer: true })), query, 20);
}
function examOrThrow(store, examId) {
  const exam = store.examById(examId);
  if (!exam) throw notFound('Exam not found');
  return exam;
}
function listExamQuestions(store, user, examId) {
  const exam = examOrThrow(store, examId);
  assertCanManage(user, exam);
  const questions = store.questionsForExam(examId);
  return { examId, count: questions.length, questions: questions.map((q) => questionView(q, { includeAnswer: true })) };
}
function createQuestion(store, user, examId, body) {
  const exam = examOrThrow(store, examId);
  assertCanManage(user, exam);
  const question = makeQuestion(user, validateQuestion(body), examId);
  store.questions.push(question);
  return questionView(question, { includeAnswer: true });
}
function bulkImport(store, user, examId, body) {
  const exam = examOrThrow(store, examId);
  assertCanManage(user, exam);
  const items = Array.isArray(body) ? body : body.questions;
  if (!Array.isArray(items) || !items.length) throw badRequest('Provide a JSON array of questions (or { questions: [...] })');
  if (items.length > 200) throw badRequest('Bulk import is limited to 200 questions at a time');
  const created = []; const errors = [];
  items.forEach((item, index) => {
    try {
      const question = makeQuestion(user, validateQuestion(item), examId);
      store.questions.push(question);
      created.push(questionView(question, { includeAnswer: true }));
    } catch (err) { errors.push({ index, error: err.message }); }
  });
  return { imported: created.length, failed: errors.length, errors, questions: created };
}
function updateQuestion(store, user, id, body) {
  const question = store.questionById(id);
  if (!question) throw notFound('Question not found');
  if (user.role !== 'admin' && question.createdBy !== user.id) {
    const { forbidden } = require('../utils/errors');
    throw forbidden('Teachers can only edit their own questions');
  }
  Object.assign(question, validateQuestion(body, true));
  return questionView(question, { includeAnswer: true });
}
function deleteQuestion(store, user, id, examId) {
  const question = store.questionById(id);
  if (!question) throw notFound('Question not found');
  if (examId) { // detach from one exam only
    const exam = examOrThrow(store, examId);
    assertCanManage(user, exam);
    question.examIds = question.examIds.filter((x) => x !== examId);
    return { detached: true, id, examId };
  }
  if (user.role !== 'admin' && question.createdBy !== user.id) {
    const { forbidden } = require('../utils/errors');
    throw forbidden('Teachers can only delete their own questions');
  }
  store.questions = store.questions.filter((q) => q.id !== id);
  return { deleted: true, id };
}
module.exports = { validateQuestion, listQuestions, listExamQuestions, createQuestion, bulkImport, updateQuestion, deleteQuestion };
