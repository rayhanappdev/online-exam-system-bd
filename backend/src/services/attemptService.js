'use strict';
const { newId, shuffle } = require('../utils/security');
const { badRequest, forbidden, notFound, conflict } = require('../utils/errors');
const { gradeAttempt, scoreDistribution } = require('../utils/grading');
const { attemptView } = require('../models/serializers');

function startAttempt(store, user, examId) {
  if (!examId) throw badRequest('examId is required');
  const exam = store.examById(examId);
  if (!exam || exam.status !== 'published') throw notFound('Exam not found or not published');
  const now = Date.now();
  if (exam.startsAt && now < new Date(exam.startsAt).getTime()) throw badRequest('This exam has not started yet');
  if (exam.endsAt && now > new Date(exam.endsAt).getTime()) throw badRequest('This exam window has ended');
  const active = store.attempts.find((a) => a.userId === user.id && a.status === 'active');
  if (active) {
    if (active.examId === examId) return { attempt: attemptView(store, active), resumed: true };
    throw conflict(`You already have an active attempt (${active.id}). Submit it before starting another exam.`);
  }
  const questions = store.questionsForExam(examId);
  if (!questions.length) throw badRequest('This exam has no questions yet');
  const presented = shuffle(questions).map((q) => ({
    questionId: q.id,
    optionOrder: shuffle([0, 1, 2, 3]),
  }));
  const startedAt = new Date();
  const attempt = {
    id: newId('att'), userId: user.id, examId, status: 'active',
    presented, answers: {}, marked: [],
    startedAt: startedAt.toISOString(),
    expiresAt: new Date(startedAt.getTime() + exam.durationMinutes * 60000).toISOString(),
    submittedAt: null, timeTakenSeconds: null, timedOut: false, result: null,
  };
  store.attempts.push(attempt);
  return { attempt: attemptView(store, attempt), resumed: false };
}

function ownedAttempt(store, user, id) {
  const attempt = store.attemptById(id);
  if (!attempt) throw notFound('Attempt not found');
  if (attempt.userId !== user.id && user.role !== 'admin') throw forbidden('This attempt belongs to another student');
  return attempt;
}
function sanitizeAnswers(attempt, answers) {
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) throw badRequest('answers must be an object');
  const validIds = new Set(attempt.presented.map((p) => p.questionId));
  const clean = {};
  for (const [questionId, value] of Object.entries(answers)) {
    if (!validIds.has(questionId)) throw badRequest(`Question ${questionId} is not part of this attempt`);
    if (value === null) continue;
    const idx = Number(value);
    if (!Number.isInteger(idx) || idx < 0 || idx > 3) throw badRequest('Each answer must be an option index between 0 and 3');
    clean[questionId] = idx;
  }
  return clean;
}
function finalize(store, attempt, timedOut = false) {
  const exam = store.examById(attempt.examId);
  attempt.result = gradeAttempt(exam, store.questionsMap(), attempt.presented, attempt.answers);
  attempt.status = 'submitted';
  attempt.timedOut = timedOut;
  attempt.submittedAt = new Date().toISOString();
  attempt.timeTakenSeconds = Math.max(0, Math.round(
    (new Date(attempt.submittedAt) - new Date(attempt.startedAt)) / 1000,
  ));
  return attempt;
}
function isExpired(attempt) { return Date.now() > new Date(attempt.expiresAt).getTime(); }

function saveAnswers(store, user, id, body) {
  const attempt = ownedAttempt(store, user, id);
  if (attempt.status !== 'active') throw conflict('This attempt is already submitted');
  if (isExpired(attempt)) {
    finalize(store, attempt, true);
    return { attempt: attemptView(store, attempt), timedOut: true, savedAt: new Date().toISOString() };
  }
  attempt.answers = { ...attempt.answers, ...sanitizeAnswers(attempt, body.answers || {}) };
  // Allow clearing an answer with null.
  for (const [qid, value] of Object.entries(body.answers || {})) if (value === null) delete attempt.answers[qid];
  if (Array.isArray(body.marked)) {
    const validIds = new Set(attempt.presented.map((p) => p.questionId));
    attempt.marked = body.marked.filter((qid) => validIds.has(qid));
  }
  return {
    saved: true, answeredCount: Object.keys(attempt.answers).length,
    marked: attempt.marked, savedAt: new Date().toISOString(),
    remainingSeconds: Math.max(0, Math.round((new Date(attempt.expiresAt) - Date.now()) / 1000)),
  };
}
function submitAttempt(store, user, id, body = {}) {
  const attempt = ownedAttempt(store, user, id);
  if (attempt.status !== 'active') throw conflict('This attempt is already submitted');
  const expired = isExpired(attempt);
  if (!expired && body.answers) {
    attempt.answers = { ...attempt.answers, ...sanitizeAnswers(attempt, body.answers) };
  }
  finalize(store, attempt, expired);
  return attemptView(store, attempt);
}
function getAttempt(store, user, id) {
  const attempt = ownedAttempt(store, user, id);
  if (attempt.status === 'active' && isExpired(attempt)) finalize(store, attempt, true);
  return attemptView(store, attempt);
}
function myResults(store, user) {
  return store.attempts
    .filter((a) => a.userId === user.id && a.status === 'submitted')
    .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
    .map((a) => attemptView(store, a, { includeReview: false }));
}
function leaderboard(store, examId) {
  const exam = store.examById(examId);
  if (!exam) throw notFound('Exam not found');
  const bestByUser = new Map();
  for (const attempt of store.attempts.filter((a) => a.examId === examId && a.status === 'submitted')) {
    const current = bestByUser.get(attempt.userId);
    if (!current || attempt.result.score > current.result.score
      || (attempt.result.score === current.result.score && attempt.timeTakenSeconds < current.timeTakenSeconds)) {
      bestByUser.set(attempt.userId, attempt);
    }
  }
  const rows = [...bestByUser.values()]
    .sort((a, b) => b.result.score - a.result.score || a.timeTakenSeconds - b.timeTakenSeconds)
    .map((a, i) => ({
      rank: i + 1, userId: a.userId,
      studentName: store.userById(a.userId)?.name || 'Student',
      district: store.userById(a.userId)?.district || '',
      score: a.result.score, totalMarks: a.result.totalMarks,
      percentage: a.result.percentage, correct: a.result.correct,
      timeTakenSeconds: a.timeTakenSeconds, submittedAt: a.submittedAt,
    }));
  return { examId, examTitle: exam.title, totalParticipants: rows.length, leaderboard: rows };
}
function examStats(store, examId) {
  const exam = store.examById(examId);
  if (!exam) throw notFound('Exam not found');
  const attempts = store.attempts.filter((a) => a.examId === examId && a.status === 'submitted');
  const scores = attempts.map((a) => a.result.score);
  return {
    examId, examTitle: exam.title, totalAttempts: attempts.length,
    averageScore: attempts.length ? Math.round(scores.reduce((s, x) => s + x, 0) / attempts.length * 100) / 100 : 0,
    highestScore: scores.length ? Math.max(...scores) : 0,
    passRate: attempts.length
      ? Math.round(attempts.filter((a) => a.result.passed).length / attempts.length * 10000) / 100 : 0,
    distribution: scoreDistribution(attempts),
  };
}
function listAttempts(store, query) {
  let attempts = [...store.attempts];
  if (query.examId) attempts = attempts.filter((a) => a.examId === query.examId);
  if (query.status) attempts = attempts.filter((a) => a.status === query.status);
  attempts.sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt));
  return attempts.slice(0, 100).map((a) => attemptView(store, a, { includeReview: false }));
}
module.exports = {
  startAttempt, saveAnswers, submitAttempt, getAttempt, myResults,
  leaderboard, examStats, listAttempts, finalize,
};
