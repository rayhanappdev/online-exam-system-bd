'use strict';
const { CATEGORIES, SUBJECTS, EXAM_STATUSES } = require('../config/constants');
const { newId } = require('../utils/security');
const { badRequest, forbidden, notFound } = require('../utils/errors');
const { requireFields, assertOneOf, numberInRange, cleanString } = require('../utils/validate');
const { paginate } = require('../utils/http');
const { examView } = require('../models/serializers');

function listExams(store, query, viewer) {
  let exams = [...store.exams];
  const canSeeDrafts = viewer && ['teacher', 'admin'].includes(viewer.role);
  if (!canSeeDrafts || query.status === 'published') exams = exams.filter((e) => e.status === 'published');
  if (query.status && canSeeDrafts) exams = exams.filter((e) => e.status === query.status);
  if (query.mine === '1' && viewer) exams = exams.filter((e) => e.createdBy === viewer.id);
  if (query.category) exams = exams.filter((e) => e.category === query.category);
  if (query.subject) exams = exams.filter((e) => e.subject === query.subject);
  if (query.premium === '1') exams = exams.filter((e) => e.isPremium);
  if (query.q) {
    const needle = query.q.toLowerCase();
    exams = exams.filter((e) => `${e.title} ${e.description} ${e.category} ${e.subject}`.toLowerCase().includes(needle));
  }
  exams.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const page = paginate(exams.map((e) => examView(store, e)), query, 9);
  return page;
}
function getExam(store, id, viewer) {
  const exam = store.examById(id);
  if (!exam) throw notFound('Exam not found');
  if (exam.status !== 'published' && !(viewer && ['teacher', 'admin'].includes(viewer.role))) {
    throw notFound('Exam not found');
  }
  return examView(store, exam);
}
function validateExamBody(body, partial = false) {
  if (!partial) requireFields(body, ['title', 'category', 'subject']);
  const out = {};
  if (body.title !== undefined) out.title = cleanString(body.title, 'title', 140);
  if (body.description !== undefined) out.description = String(body.description).trim().slice(0, 1000);
  if (body.category !== undefined) { assertOneOf(body.category, CATEGORIES, 'category'); out.category = body.category; }
  if (body.subject !== undefined) { assertOneOf(body.subject, SUBJECTS, 'subject'); out.subject = body.subject; }
  if (body.durationMinutes !== undefined) out.durationMinutes = numberInRange(body.durationMinutes, 'durationMinutes', 1, 600);
  if (body.marksPerQuestion !== undefined) out.marksPerQuestion = numberInRange(body.marksPerQuestion, 'marksPerQuestion', 0.25, 100);
  if (body.negativeMark !== undefined) out.negativeMark = numberInRange(body.negativeMark, 'negativeMark', 0, 10);
  if (body.passMarks !== undefined) out.passMarks = numberInRange(body.passMarks, 'passMarks', 0, 10000);
  if (body.status !== undefined) { assertOneOf(body.status, EXAM_STATUSES, 'status'); out.status = body.status; }
  if (body.isPremium !== undefined) out.isPremium = Boolean(body.isPremium);
  for (const field of ['startsAt', 'endsAt']) {
    if (body[field] !== undefined) {
      if (body[field] === null || body[field] === '') out[field] = null;
      else {
        const date = new Date(body[field]);
        if (Number.isNaN(date.getTime())) throw badRequest(`${field} must be a valid date`);
        out[field] = date.toISOString();
      }
    }
  }
  if (out.startsAt && out.endsAt && out.startsAt > out.endsAt) throw badRequest('startsAt must be before endsAt');
  return out;
}
function createExam(store, user, body) {
  const data = validateExamBody(body);
  const exam = {
    id: newId('exam'), description: '', durationMinutes: 30, marksPerQuestion: 1,
    negativeMark: 0, passMarks: 0, status: 'draft', isPremium: false,
    startsAt: null, endsAt: null, ...data,
    createdBy: user.id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  };
  store.exams.push(exam);
  return examView(store, exam);
}
function assertCanManage(user, exam) {
  if (user.role !== 'admin' && exam.createdBy !== user.id) {
    throw forbidden('Teachers can only manage their own exams');
  }
}
function updateExam(store, user, id, body) {
  const exam = store.examById(id);
  if (!exam) throw notFound('Exam not found');
  assertCanManage(user, exam);
  Object.assign(exam, validateExamBody(body, true), { updatedAt: new Date().toISOString() });
  return examView(store, exam);
}
function deleteExam(store, user, id) {
  const exam = store.examById(id);
  if (!exam) throw notFound('Exam not found');
  assertCanManage(user, exam);
  store.exams = store.exams.filter((e) => e.id !== id);
  for (const q of store.questions) q.examIds = q.examIds.filter((x) => x !== id);
  return { deleted: true, id };
}
module.exports = { listExams, getExam, createExam, updateExam, deleteExam, assertCanManage, validateExamBody };
