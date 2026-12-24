import { api } from '../services/api.js';
import { icon } from '../components/icons.js';
import { progressRing } from '../components/charts.js';
import { statCard } from '../components/ui.js';
import { escapeHtml, loadingHtml, emptyHtml } from '../utils/dom.js';
import { formatDuration } from '../utils/format.js';

const LETTERS = ['A', 'B', 'C', 'D'];

export async function renderResult(root, attemptId) {
  root.innerHTML = `<div class="container section">${loadingHtml}</div>`;
  try {
    const attempt = await api.attempt(attemptId);
    if (attempt.status === 'active') { location.hash = `#/room/${attemptId}`; return; }
    const r = attempt.result;
    root.innerHTML = `
    <div class="container section">
      <div class="card result-hero">
        ${progressRing(r.percentage)}
        <div style="flex:1;min-width:260px">
          <span class="badge">${escapeHtml(attempt.category)}</span>
          ${r.passed ? '<span class="badge">Passed</span>' : '<span class="badge badge-danger">Not passed</span>'}
          ${attempt.timedOut ? '<span class="badge badge-accent">Auto-submitted (time up)</span>' : ''}
          <h1 style="margin-top:.6rem">${escapeHtml(attempt.examTitle)}</h1>
          <p class="muted">You scored <strong>${r.score} / ${r.totalMarks}</strong> (pass marks ${r.passMarks}).
          ${r.negativeMark ? `Negative marking of -${r.negativeMark} was applied to wrong answers.` : ''}</p>
          <div style="display:flex;gap:.8rem;flex-wrap:wrap">
            <a class="btn btn-primary" href="#/leaderboard/${attempt.examId}">${icon('trophy')} Merit list</a>
            <a class="btn btn-outline" href="#/exam/${attempt.examId}">Retake exam</a>
            <a class="btn btn-outline" href="#/my-results">My results</a>
          </div>
        </div>
      </div>
      <div class="grid grid-4" style="margin:1.5rem 0">
        ${statCard('Correct', r.correct, 'check')}
        ${statCard('Wrong', r.wrong, 'x')}
        ${statCard('Skipped', r.skipped, 'flag')}
        ${statCard('Time taken', formatDuration(attempt.timeTakenSeconds), 'clock')}
      </div>
      <h2>Answer review</h2>
      <p class="muted">Every question with the correct answer and explanation.</p>
      ${r.review.map((item) => `
        <article class="review-item ${item.yourAnswer === null ? 'skipped' : item.isCorrect ? 'correct' : 'wrong'}">
          <div style="display:flex;gap:.5rem;flex-wrap:wrap;align-items:center">
            <strong>Q${item.position}.</strong>
            <span class="badge badge-muted">${escapeHtml(item.subject)}</span>
            <span class="badge badge-muted">${escapeHtml(item.topic)}</span>
            <span style="margin-left:auto" class="badge ${item.isCorrect ? '' : item.yourAnswer === null ? 'badge-accent' : 'badge-danger'}">
              ${item.yourAnswer === null ? 'Skipped' : item.isCorrect ? `+${item.marks}` : item.marks}
            </span>
          </div>
          <p style="font-weight:700;margin:.7rem 0">${escapeHtml(item.text)}</p>
          ${item.options.map((option, i) => `
            <div class="review-option ${i === item.correctAnswer ? 'is-correct' : ''} ${i === item.yourAnswer && !item.isCorrect ? 'is-yours-wrong' : ''}">
              <strong>${LETTERS[i]}.</strong> ${escapeHtml(option)}
              ${i === item.correctAnswer ? ` ${icon('check', 15)} correct` : ''}
              ${i === item.yourAnswer ? ' — your answer' : ''}
            </div>`).join('')}
          ${item.explanation ? `<div class="explanation"><strong>Explanation:</strong> ${escapeHtml(item.explanation)}</div>` : ''}
        </article>`).join('')}
    </div>`;
  } catch (err) {
    root.innerHTML = `<div class="container section">${emptyHtml('Result not found', err.message)}</div>`;
  }
}
