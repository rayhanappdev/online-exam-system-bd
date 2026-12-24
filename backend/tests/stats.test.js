'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { startTestServer } = require('./helpers');

test('health and public stats respond', async (t) => {
  const { request } = await startTestServer(t);
  const health = await request('GET', '/api/health');
  assert.equal(health.json.data.status, 'ok');
  const stats = await request('GET', '/api/stats/public');
  assert.ok(stats.json.data.totalExams >= 8);
  assert.ok(stats.json.data.totalQuestions >= 60);
  assert.ok(stats.json.data.totalAttempts >= 10);
});

test('leaderboard is ranked by best score per student', async (t) => {
  const { request } = await startTestServer(t);
  const res = await request('GET', '/api/exams/exam_bcs_model/leaderboard');
  const rows = res.json.data.leaderboard;
  assert.ok(rows.length >= 5);
  assert.equal(rows[0].rank, 1);
  for (let i = 1; i < rows.length; i += 1) assert.ok(rows[i - 1].score >= rows[i].score);
  const userIds = rows.map((r) => r.userId);
  assert.equal(new Set(userIds).size, userIds.length);
});

test('exam stats include score distribution', async (t) => {
  const { request } = await startTestServer(t);
  const res = await request('GET', '/api/exams/exam_bcs_model/stats');
  assert.ok(res.json.data.totalAttempts >= 5);
  assert.equal(res.json.data.distribution.length, 4);
  const counted = res.json.data.distribution.reduce((s, b) => s + b.count, 0);
  assert.equal(counted, res.json.data.totalAttempts);
});

test('dashboard requires teacher/admin and returns breakdowns', async (t) => {
  const { request, login } = await startTestServer(t);
  const studentToken = await login('student@porikkhabd.com', 'student123');
  assert.equal((await request('GET', '/api/dashboard', { token: studentToken })).status, 403);
  const teacherToken = await login('teacher@porikkhabd.com', 'teacher123');
  const res = await request('GET', '/api/dashboard', { token: teacherToken });
  assert.ok(res.json.data.totals.questions >= 60);
  assert.equal(res.json.data.categoryBreakdown.length, 6);
  assert.ok(res.json.data.recentAttempts.length > 0);
  assert.ok(res.json.data.topScorers.length > 0);
});

test('my results returns only the signed-in student history', async (t) => {
  const { request, login } = await startTestServer(t);
  const token = await login('student@porikkhabd.com', 'student123');
  const res = await request('GET', '/api/results/me', { token });
  assert.ok(res.json.data.results.length >= 3);
  assert.ok(res.json.data.results.every((r) => r.result && r.result.review === undefined));
});
