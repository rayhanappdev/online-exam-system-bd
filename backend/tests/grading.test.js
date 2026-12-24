'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { gradeAttempt, scoreDistribution } = require('../src/utils/grading');

const questions = new Map([
  ['q1', { id: 'q1', text: 'A?', options: ['a', 'b', 'c', 'd'], correctIndex: 1, explanation: 'b', subject: 'Math', topic: 'T' }],
  ['q2', { id: 'q2', text: 'B?', options: ['a', 'b', 'c', 'd'], correctIndex: 0, explanation: 'a', subject: 'Math', topic: 'T' }],
  ['q3', { id: 'q3', text: 'C?', options: ['a', 'b', 'c', 'd'], correctIndex: 3, explanation: 'd', subject: 'Math', topic: 'T' }],
]);
const presented = [
  { questionId: 'q1', optionOrder: [1, 0, 2, 3] }, // correct 'b' shown first
  { questionId: 'q2', optionOrder: [0, 1, 2, 3] },
  { questionId: 'q3', optionOrder: [0, 1, 2, 3] },
];

test('grading maps shuffled options back to the correct answer', () => {
  const result = gradeAttempt({ marksPerQuestion: 1, negativeMark: 0.5, passMarks: 1 }, questions, presented, { q1: 0, q2: 0, q3: 3 });
  assert.equal(result.correct, 3);
  assert.equal(result.score, 3);
  assert.equal(result.review[0].correctAnswer, 0);
  assert.equal(result.review[0].options[0], 'b');
});

test('negative marking deducts for wrong answers but not skipped ones', () => {
  const result = gradeAttempt({ marksPerQuestion: 1, negativeMark: 0.5, passMarks: 1 }, questions, presented, { q1: 1, q2: 0 });
  assert.equal(result.correct, 1);
  assert.equal(result.wrong, 1);
  assert.equal(result.skipped, 1);
  assert.equal(result.score, 0.5);
  assert.equal(result.passed, false);
});

test('pass mark boundary is inclusive', () => {
  const result = gradeAttempt({ marksPerQuestion: 2, negativeMark: 0, passMarks: 4 }, questions, presented, { q2: 0, q3: 3 });
  assert.equal(result.score, 4);
  assert.equal(result.passed, true);
  assert.equal(result.totalMarks, 6);
});

test('score distribution buckets percentages', () => {
  const attempts = [10, 45, 65, 90, 100].map((percentage) => ({ result: { percentage } }));
  const dist = scoreDistribution(attempts);
  assert.deepEqual(dist.map((d) => d.count), [1, 1, 1, 2]);
  assert.equal(dist[3].percent, 40);
});
