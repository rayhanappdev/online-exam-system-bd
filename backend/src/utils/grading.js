'use strict';
const round2 = (n) => Math.round(n * 100) / 100;

/**
 * Grade an attempt.
 * presented: [{ questionId, optionOrder }] where optionOrder[presentedIndex] = originalIndex.
 * answers: { [questionId]: presentedIndex }
 */
function gradeAttempt(exam, questionsById, presented, answers = {}) {
  const marksPerQuestion = exam.marksPerQuestion ?? 1;
  const negativeMark = exam.negativeMark ?? 0;
  let correct = 0; let wrong = 0; let skipped = 0; let score = 0;
  const review = presented.map((entry, index) => {
    const question = questionsById.get(entry.questionId);
    const presentedAnswer = answers[entry.questionId];
    const answered = presentedAnswer !== undefined && presentedAnswer !== null;
    const originalAnswer = answered ? entry.optionOrder[presentedAnswer] : null;
    const isCorrect = answered && originalAnswer === question.correctIndex;
    let marks = 0;
    if (!answered) skipped += 1;
    else if (isCorrect) { correct += 1; marks = marksPerQuestion; }
    else { wrong += 1; marks = -negativeMark; }
    score += marks;
    const correctPresentedIndex = entry.optionOrder.indexOf(question.correctIndex);
    return {
      position: index + 1,
      questionId: question.id,
      text: question.text,
      subject: question.subject,
      topic: question.topic,
      options: entry.optionOrder.map((i) => question.options[i]),
      yourAnswer: answered ? presentedAnswer : null,
      correctAnswer: correctPresentedIndex,
      isCorrect,
      marks: round2(marks),
      explanation: question.explanation,
    };
  });
  const totalMarks = round2(presented.length * marksPerQuestion);
  score = round2(score);
  const percentage = totalMarks ? round2(Math.max(0, score) / totalMarks * 100) : 0;
  return {
    score, totalMarks, percentage, correct, wrong, skipped,
    totalQuestions: presented.length,
    passed: score >= (exam.passMarks ?? 0),
    passMarks: exam.passMarks ?? 0,
    negativeMark, marksPerQuestion, review,
  };
}

function scoreDistribution(attempts) {
  const buckets = [
    { label: '0-39%', min: 0, max: 39.999, count: 0 },
    { label: '40-59%', min: 40, max: 59.999, count: 0 },
    { label: '60-79%', min: 60, max: 79.999, count: 0 },
    { label: '80-100%', min: 80, max: 100, count: 0 },
  ];
  for (const a of attempts) {
    const pct = a.result ? a.result.percentage : 0;
    const bucket = buckets.find((b) => pct >= b.min && pct <= b.max) || buckets[0];
    bucket.count += 1;
  }
  return buckets.map(({ label, count }) => ({
    label, count,
    percent: attempts.length ? round2(count / attempts.length * 100) : 0,
  }));
}
module.exports = { gradeAttempt, scoreDistribution, round2 };
