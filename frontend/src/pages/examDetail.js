import { api } from '../services/api.js';
import { state } from '../services/state.js';
import { icon } from '../components/icons.js';
import { barChart } from '../components/charts.js';
import { escapeHtml, loadingHtml, emptyHtml, toast, $ } from '../utils/dom.js';
import { formatDate } from '../utils/format.js';

export async function renderExamDetail(root, examId) {
  root.innerHTML = `<div class="container section">${loadingHtml}</div>`;
  try {
    const [exam, stats] = await Promise.all([api.exam(examId), api.examStats(examId)]);
    root.innerHTML = `
    <div class="container section">
      <a href="#/" class="small">&larr; All exams</a>
      <div class="grid" style="grid-template-columns:2fr 1fr;align-items:start;margin-top:1rem" id="detail-grid">
        <div class="card">
          <div style="display:flex;gap:.5rem;flex-wrap:wrap">
            <span class="badge">${escapeHtml(exam.category)}</span>
            <span class="badge badge-muted">${escapeHtml(exam.subject)}</span>
            ${exam.isPremium ? '<span class="badge badge-accent">Premium</span>' : '<span class="badge badge-muted">Free</span>'}
          </div>
          <h1 style="margin-top:.8rem">${escapeHtml(exam.title)}</h1>
          <p class="muted">${escapeHtml(exam.description || '')}</p>
          <div class="grid grid-2" style="margin:1.2rem 0">
            <div class="meta-row"><span>${icon('list')} ${exam.questionCount} MCQ questions</span></div>
            <div class="meta-row"><span>${icon('clock')} Duration: ${exam.durationMinutes} minutes</span></div>
            <div class="meta-row"><span>${icon('target')} Total marks: ${exam.totalMarks} (${exam.marksPerQuestion} per question)</span></div>
            <div class="meta-row"><span>${icon('check')} Pass marks: ${exam.passMarks}</span></div>
            <div class="meta-row"><span>${icon('x')} Negative marking: ${exam.negativeMark ? `-${exam.negativeMark} per wrong answer` : 'None'}</span></div>
            <div class="meta-row"><span>${icon('users')} ${exam.attemptCount} attempts so far</span></div>
            <div class="meta-row"><span>${icon('calendar')} Window: ${formatDate(exam.startsAt)} — ${formatDate(exam.endsAt)}</span></div>
            <div class="meta-row"><span>${icon('book')} Set by ${escapeHtml(exam.creatorName)}</span></div>
          </div>
          <h3>Exam rules</h3>
          <ul class="muted">
            <li>Questions and options are shuffled for every attempt.</li>
            <li>Answers autosave while you write; the timer is enforced by the server.</li>
            <li>You can mark questions for review and jump with the question palette.</li>
            <li>Only one active attempt is allowed at a time.</li>
          </ul>
          <div style="display:flex;gap:.8rem;flex-wrap:wrap;margin-top:1.2rem">
            <button class="btn btn-primary" id="start-btn">${icon('play')} ${state.user ? 'Start exam now' : 'Login to start'}</button>
            <a class="btn btn-outline" href="#/leaderboard/${exam.id}">${icon('trophy')} View merit list</a>
          </div>
        </div>
        <div class="card">
          <h3>How students scored</h3>
          <p class="muted small">${stats.totalAttempts} submitted attempts · average ${stats.averageScore} · highest ${stats.highestScore} · pass rate ${stats.passRate}%</p>
          ${stats.totalAttempts ? barChart(stats.distribution) : '<p class="muted">No attempts yet — be the first.</p>'}
        </div>
      </div>
    </div>`;
    if (window.innerWidth < 860) $('#detail-grid').style.gridTemplateColumns = '1fr';
    $('#start-btn').addEventListener('click', async () => {
      if (!state.user) { location.hash = '#/login'; return; }
      const btn = $('#start-btn');
      btn.disabled = true; btn.textContent = 'Preparing your exam...';
      try {
        const data = await api.startAttempt(examId);
        if (data.resumed) toast('Resumed your active attempt');
        location.hash = `#/room/${data.attempt.id}`;
      } catch (err) {
        toast(err.message, 'error');
        btn.disabled = false; btn.innerHTML = `${icon('play')} Start exam now`;
      }
    });
  } catch (err) {
    root.innerHTML = `<div class="container section">${emptyHtml('Exam not found', err.message, icon('search', 44))}</div>`;
  }
}
