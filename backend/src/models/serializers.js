'use strict';
function publicUser(user) {
  if (!user) return null;
  const { passwordHash, ...rest } = user;
  return rest;
}
function examView(store, exam) {
  const questionCount = store.questionsForExam(exam.id).length;
  const attempts = store.attempts.filter((a) => a.examId === exam.id && a.status === 'submitted');
  return {
    ...exam,
    questionCount,
    totalMarks: questionCount * (exam.marksPerQuestion ?? 1),
    attemptCount: attempts.length,
    creatorName: store.userById(exam.createdBy)?.name || 'PorikkhaBD',
  };
}
function questionView(question, { includeAnswer = false } = {}) {
  const { correctIndex, explanation, ...rest } = question;
  return includeAnswer ? { ...rest, correctIndex, explanation } : rest;
}
function attemptView(store, attempt, { includeReview = true } = {}) {
  const exam = store.examById(attempt.examId);
  const byId = store.questionsMap();
  const base = {
    id: attempt.id, userId: attempt.userId, examId: attempt.examId, status: attempt.status,
    examTitle: exam?.title, category: exam?.category,
    startedAt: attempt.startedAt, expiresAt: attempt.expiresAt,
    submittedAt: attempt.submittedAt || null,
    timeTakenSeconds: attempt.timeTakenSeconds || null,
    timedOut: Boolean(attempt.timedOut),
    answers: attempt.answers, marked: attempt.marked || [],
    studentName: store.userById(attempt.userId)?.name || 'Student',
  };
  if (attempt.status === 'active') {
    base.questions = attempt.presented.map((entry, i) => {
      const q = byId.get(entry.questionId);
      return {
        position: i + 1, questionId: q.id, text: q.text, subject: q.subject, topic: q.topic,
        difficulty: q.difficulty, options: entry.optionOrder.map((idx) => q.options[idx]),
      };
    });
    base.durationMinutes = exam?.durationMinutes;
    base.negativeMark = exam?.negativeMark;
    base.marksPerQuestion = exam?.marksPerQuestion;
  }
  if (attempt.result) {
    const { review, ...summary } = attempt.result;
    base.result = includeReview ? attempt.result : summary;
  }
  return base;
}
module.exports = { publicUser, examView, questionView, attemptView };
