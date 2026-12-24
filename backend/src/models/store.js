'use strict';
const { buildSeed } = require('../data/seed');

/** In-memory store. Swap this module for a database layer in production. */
function createStore(seed = buildSeed()) {
  return {
    users: seed.users,
    exams: seed.exams,
    questions: seed.questions,
    attempts: seed.attempts,
    sessions: new Map(), // token -> { userId, expiresAt }
    userById(id) { return this.users.find((u) => u.id === id); },
    userByEmail(email) { return this.users.find((u) => u.email === email.toLowerCase()); },
    examById(id) { return this.exams.find((e) => e.id === id); },
    questionById(id) { return this.questions.find((q) => q.id === id); },
    attemptById(id) { return this.attempts.find((a) => a.id === id); },
    questionsForExam(examId) { return this.questions.filter((q) => q.examIds.includes(examId)); },
    questionsMap() { return new Map(this.questions.map((q) => [q.id, q])); },
  };
}
module.exports = { createStore };
