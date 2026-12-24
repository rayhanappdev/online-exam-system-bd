'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { startTestServer } = require('./helpers');

async function freshStudent(request, email) {
  const res = await request('POST', '/api/auth/register', {
    body: { name: 'Test Student', email, password: 'student123', role: 'student' },
  });
  return res.json.data.token;
}

test('full attempt flow: start, autosave, submit, graded result with review', async (t) => {
  const { request, store } = await startTestServer(t);
  const token = await freshStudent(request, 'flow@example.com');
  const started = await request('POST', '/api/attempts', { token, body: { examId: 'exam_ssc_math' } });
  assert.equal(started.status, 201);
  const attempt = started.json.data.attempt;
  assert.equal(attempt.questions.length, 12);
  assert.ok(attempt.questions.every((q) => q.correctIndex === undefined), 'answers must not leak');
  // Answer everything correctly using the store to find presented positions.
  const answers = {};
  for (const q of attempt.questions) {
    const original = store.questionById(q.questionId);
    answers[q.questionId] = q.options.indexOf(original.options[original.correctIndex]);
  }
  const saved = await request('PATCH', `/api/attempts/${attempt.id}/answers`, { token, body: { answers, marked: [attempt.questions[0].questionId] } });
  assert.equal(saved.json.data.answeredCount, 12);
  const submitted = await request('POST', `/api/attempts/${attempt.id}/submit`, { token, body: {} });
  assert.equal(submitted.json.data.status, 'submitted');
  assert.equal(submitted.json.data.result.correct, 12);
  assert.equal(submitted.json.data.result.score, 12);
  assert.equal(submitted.json.data.result.review.length, 12);
  assert.ok(submitted.json.data.result.review[0].explanation.length > 0);
  const again = await request('POST', `/api/attempts/${attempt.id}/submit`, { token, body: {} });
  assert.equal(again.status, 409);
});

test('one active attempt only: same exam resumes, different exam conflicts', async (t) => {
  const { request } = await startTestServer(t);
  const token = await freshStudent(request, 'active@example.com');
  const first = await request('POST', '/api/attempts', { token, body: { examId: 'exam_ssc_math' } });
  const resumed = await request('POST', '/api/attempts', { token, body: { examId: 'exam_ssc_math' } });
  assert.equal(resumed.json.data.resumed, true);
  assert.equal(resumed.json.data.attempt.id, first.json.data.attempt.id);
  const other = await request('POST', '/api/attempts', { token, body: { examId: 'exam_hsc_ict' } });
  assert.equal(other.status, 409);
});

test('questions and options are shuffled per attempt', async (t) => {
  const { request } = await startTestServer(t);
  const orders = new Set();
  for (let i = 0; i < 5; i += 1) {
    const token = await freshStudent(request, `shuffle${i}@example.com`);
    const started = await request('POST', '/api/attempts', { token, body: { examId: 'exam_bcs_model' } });
    orders.add(started.json.data.attempt.questions.map((q) => q.questionId).join(','));
  }
  assert.ok(orders.size > 1, 'question order should vary between attempts');
});

test('expired attempt is auto-submitted with saved answers only', async (t) => {
  const { request, store } = await startTestServer(t);
  const token = await freshStudent(request, 'late@example.com');
  const started = await request('POST', '/api/attempts', { token, body: { examId: 'exam_ssc_math' } });
  const attempt = started.json.data.attempt;
  await request('PATCH', `/api/attempts/${attempt.id}/answers`, { token, body: { answers: { [attempt.questions[0].questionId]: 0 } } });
  store.attemptById(attempt.id).expiresAt = new Date(Date.now() - 1000).toISOString();
  const submitted = await request('POST', `/api/attempts/${attempt.id}/submit`, {
    token, body: { answers: { [attempt.questions[1].questionId]: 0 } },
  });
  assert.equal(submitted.json.data.timedOut, true);
  assert.equal(submitted.json.data.result.correct + submitted.json.data.result.wrong, 1);
});

test('attempts are private to their owner', async (t) => {
  const { request } = await startTestServer(t);
  const owner = await freshStudent(request, 'owner@example.com');
  const stranger = await freshStudent(request, 'stranger@example.com');
  const started = await request('POST', '/api/attempts', { token: owner, body: { examId: 'exam_ssc_math' } });
  const res = await request('GET', `/api/attempts/${started.json.data.attempt.id}`, { token: stranger });
  assert.equal(res.status, 403);
});

test('invalid answers are rejected', async (t) => {
  const { request } = await startTestServer(t);
  const token = await freshStudent(request, 'invalid@example.com');
  const started = await request('POST', '/api/attempts', { token, body: { examId: 'exam_ssc_math' } });
  const attempt = started.json.data.attempt;
  const badOption = await request('PATCH', `/api/attempts/${attempt.id}/answers`, { token, body: { answers: { [attempt.questions[0].questionId]: 9 } } });
  assert.equal(badOption.status, 400);
  const badQuestion = await request('PATCH', `/api/attempts/${attempt.id}/answers`, { token, body: { answers: { q_nope: 0 } } });
  assert.equal(badQuestion.status, 400);
});

test('draft exams cannot be attempted', async (t) => {
  const { request } = await startTestServer(t);
  const token = await freshStudent(request, 'draft@example.com');
  const res = await request('POST', '/api/attempts', { token, body: { examId: 'exam_bcs_ict_science' } });
  assert.equal(res.status, 404);
});
