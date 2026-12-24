'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { startTestServer } = require('./helpers');

test('seed contains at least 8 exams and 60 questions', async (t) => {
  const { store } = await startTestServer(t);
  assert.ok(store.exams.length >= 8);
  assert.ok(store.questions.length >= 60);
  for (const q of store.questions) {
    assert.equal(q.options.length, 4);
    assert.ok(q.correctIndex >= 0 && q.correctIndex <= 3);
  }
});

test('public exam list hides drafts and supports category filter + pagination', async (t) => {
  const { request } = await startTestServer(t);
  const all = await request('GET', '/api/exams?limit=100');
  assert.ok(all.json.data.items.every((e) => e.status === 'published'));
  assert.ok(all.json.data.items.every((e) => e.questionCount > 0 && e.totalMarks > 0));
  const bcs = await request('GET', '/api/exams?category=BCS');
  assert.ok(bcs.json.data.items.length >= 1);
  assert.ok(bcs.json.data.items.every((e) => e.category === 'BCS'));
  const page = await request('GET', '/api/exams?limit=2&page=2');
  assert.equal(page.json.data.items.length, 2);
  assert.equal(page.json.data.pagination.page, 2);
});

test('exam search matches title text', async (t) => {
  const { request } = await startTestServer(t);
  const res = await request('GET', '/api/exams?q=bank');
  assert.ok(res.json.data.items.some((e) => e.title.toLowerCase().includes('bank')));
});

test('students cannot create exams; teachers can create, update and delete their own', async (t) => {
  const { request, login } = await startTestServer(t);
  const studentToken = await login('student@porikkhabd.com', 'student123');
  const teacherToken = await login('teacher@porikkhabd.com', 'teacher123');
  const body = { title: 'Test Exam', category: 'Job', subject: 'Math', durationMinutes: 10, negativeMark: 0.25, passMarks: 3, status: 'draft' };
  assert.equal((await request('POST', '/api/exams', { token: studentToken, body })).status, 403);
  const created = await request('POST', '/api/exams', { token: teacherToken, body });
  assert.equal(created.status, 201);
  const id = created.json.data.id;
  const updated = await request('PUT', `/api/exams/${id}`, { token: teacherToken, body: { status: 'published', title: 'Test Exam v2' } });
  assert.equal(updated.json.data.title, 'Test Exam v2');
  assert.equal(updated.json.data.status, 'published');
  assert.equal((await request('DELETE', `/api/exams/${id}`, { token: teacherToken })).status, 200);
  assert.equal((await request('GET', `/api/exams/${id}`)).status, 404);
});

test('exam validation rejects bad category and negative duration', async (t) => {
  const { request, login } = await startTestServer(t);
  const teacherToken = await login('teacher@porikkhabd.com', 'teacher123');
  const badCategory = await request('POST', '/api/exams', { token: teacherToken, body: { title: 'X', category: 'Nope', subject: 'Math' } });
  assert.equal(badCategory.status, 400);
  const badDuration = await request('POST', '/api/exams', { token: teacherToken, body: { title: 'X', category: 'Job', subject: 'Math', durationMinutes: -5 } });
  assert.equal(badDuration.status, 400);
});

test('question CRUD and bulk import work for teachers', async (t) => {
  const { request, login } = await startTestServer(t);
  const teacherToken = await login('teacher@porikkhabd.com', 'teacher123');
  const exam = (await request('POST', '/api/exams', { token: teacherToken, body: { title: 'Q Exam', category: 'SSC', subject: 'Math' } })).json.data;
  const question = { text: '2+2?', options: ['3', '4', '5', '6'], correctIndex: 1, subject: 'Math', topic: 'Arithmetic', explanation: '2+2=4', difficulty: 'easy' };
  const created = await request('POST', `/api/exams/${exam.id}/questions`, { token: teacherToken, body: question });
  assert.equal(created.status, 201);
  const bulk = await request('POST', `/api/exams/${exam.id}/questions/bulk`, {
    token: teacherToken,
    body: { questions: [question, { ...question, text: '3+3?', options: ['5', '6', '7', '8'] }, { text: 'broken' }] },
  });
  assert.equal(bulk.json.data.imported, 2);
  assert.equal(bulk.json.data.failed, 1);
  const list = await request('GET', `/api/exams/${exam.id}/questions`, { token: teacherToken });
  assert.equal(list.json.data.count, 3);
  const updated = await request('PUT', `/api/questions/${created.json.data.id}`, { token: teacherToken, body: { text: '2 + 2 = ?' } });
  assert.equal(updated.json.data.text, '2 + 2 = ?');
  const detached = await request('DELETE', `/api/questions/${created.json.data.id}?examId=${exam.id}`, { token: teacherToken });
  assert.equal(detached.json.data.detached, true);
});

test('question validation requires exactly 4 options', async (t) => {
  const { request, login } = await startTestServer(t);
  const teacherToken = await login('teacher@porikkhabd.com', 'teacher123');
  const res = await request('POST', '/api/exams/exam_ssc_math/questions', {
    token: teacherToken,
    body: { text: 'Bad?', options: ['a', 'b'], correctIndex: 0, subject: 'Math' },
  });
  assert.equal(res.status, 400);
});
