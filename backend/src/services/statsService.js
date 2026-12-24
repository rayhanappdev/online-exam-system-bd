'use strict';
const { CATEGORIES } = require('../config/constants');

function publicStats(store) {
  return {
    totalExams: store.exams.filter((e) => e.status === 'published').length,
    totalQuestions: store.questions.length,
    totalStudents: store.users.filter((u) => u.role === 'student').length,
    totalAttempts: store.attempts.filter((a) => a.status === 'submitted').length,
    categories: CATEGORIES.map((category) => ({
      category,
      exams: store.exams.filter((e) => e.category === category && e.status === 'published').length,
    })),
  };
}
function dashboard(store) {
  const submitted = store.attempts.filter((a) => a.status === 'submitted');
  const recentAttempts = [...submitted]
    .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
    .slice(0, 8)
    .map((a) => ({
      id: a.id, studentName: store.userById(a.userId)?.name || 'Student',
      examTitle: store.examById(a.examId)?.title || 'Exam',
      score: a.result.score, totalMarks: a.result.totalMarks,
      percentage: a.result.percentage, submittedAt: a.submittedAt,
    }));
  const byStudent = new Map();
  for (const a of submitted) {
    const row = byStudent.get(a.userId) || { userId: a.userId, attempts: 0, totalPercentage: 0, bestPercentage: 0 };
    row.attempts += 1;
    row.totalPercentage += a.result.percentage;
    row.bestPercentage = Math.max(row.bestPercentage, a.result.percentage);
    byStudent.set(a.userId, row);
  }
  const topScorers = [...byStudent.values()]
    .map((r) => ({
      userId: r.userId, studentName: store.userById(r.userId)?.name || 'Student',
      district: store.userById(r.userId)?.district || '', attempts: r.attempts,
      averagePercentage: Math.round(r.totalPercentage / r.attempts * 100) / 100,
      bestPercentage: r.bestPercentage,
    }))
    .sort((a, b) => b.averagePercentage - a.averagePercentage)
    .slice(0, 5);
  return {
    totals: {
      exams: store.exams.length,
      publishedExams: store.exams.filter((e) => e.status === 'published').length,
      questions: store.questions.length,
      students: store.users.filter((u) => u.role === 'student').length,
      teachers: store.users.filter((u) => u.role === 'teacher').length,
      attempts: submitted.length,
      activeAttempts: store.attempts.filter((a) => a.status === 'active').length,
    },
    categoryBreakdown: CATEGORIES.map((category) => {
      const exams = store.exams.filter((e) => e.category === category);
      const examIds = new Set(exams.map((e) => e.id));
      return {
        category, exams: exams.length,
        attempts: submitted.filter((a) => examIds.has(a.examId)).length,
      };
    }),
    recentAttempts, topScorers,
  };
}
module.exports = { publicStats, dashboard };
