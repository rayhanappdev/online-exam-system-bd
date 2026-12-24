import { api } from '../services/api.js';
import { icon } from '../components/icons.js';
import { escapeHtml, loadingHtml, emptyHtml, toast, confirmModal, $ } from '../utils/dom.js';
import { formatClock } from '../utils/format.js';

const LETTERS = ['A', 'B', 'C', 'D'];
let timerHandle = null;
export function stopExamTimer() {
  if (timerHandle) { clearInterval(timerHandle); timerHandle = null; }
}

export async function renderExamRoom(root, attemptId) {
  stopExamTimer();
  root.innerHTML = `<div class="container section">${loadingHtml}</div>`;
  let attempt;
  try {
    attempt = await api.attempt(attemptId);
  } catch (err) {
    root.innerHTML = `<div class="container section">${emptyHtml('Attempt not found', err.message)}</div>`;
    return;
  }
  if (attempt.status === 'submitted') { location.hash = `#/result/${attemptId}`; return; }

  const answers = { ...attempt.answers };
  const marked = new Set(attempt.marked || []);
  let current = 0;
  const questions = attempt.questions;

  root.innerHTML = `
    <div class="timer-bar"><div class="container timer-inner">
      <strong>${escapeHtml(attempt.examTitle)}</strong>
      <span class="badge">${escapeHtml(attempt.category)}</span>
      <span class="timer" id="timer">${icon('clock')} <span id="timer-text">--:--</span></span>
      <span class="autosave" id="autosave">Autosave on</span>
      <button class="btn btn-primary btn-sm" id="submit-btn">Submit exam</button>
    </div></div>
    <div class="container exam-room">
      <div class="card" id="question-card"></div>
      <aside class="card">
        <h3>Question palette</h3>
        <p class="muted small"><span id="answered-count"></span> answered · <span id="marked-count"></span> marked for review</p>
        <div class="palette" id="palette"></div>
        <div class="legend">
          <span><i style="background:var(--brand-2)"></i>Answered</span>
          <span><i style="border:2px solid var(--accent)"></i>Marked for review</span>
          <span><i style="border:1.5px solid var(--border)"></i>Not answered</span>
        </div>
        <p class="muted small" style="margin-top:1rem">
          ${attempt.negativeMark ? `Negative marking: -${attempt.negativeMark} for each wrong answer.` : 'No negative marking in this exam.'}
          Each question carries ${attempt.marksPerQuestion} mark(s).
        </p>
      </aside>
    </div>`;

  let saveTimer = null;
  function queueSave() {
    $('#autosave').textContent = 'Saving...';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      try {
        const res = await api.saveAnswers(attemptId, { answers, marked: [...marked] });
        if (res.timedOut) { toast('Time is up — your exam was auto-submitted', 'error'); location.hash = `#/result/${attemptId}`; return; }
        $('#autosave').textContent = `Saved ${new Date(res.savedAt).toLocaleTimeString()}`;
      } catch (err) {
        $('#autosave').textContent = 'Save failed — retrying on next change';
      }
    }, 500);
  }

  function renderPalette() {
    $('#palette').innerHTML = questions.map((q, i) => `
      <button data-index="${i}" class="${answers[q.questionId] !== undefined ? 'answered' : ''} ${marked.has(q.questionId) ? 'marked' : ''} ${i === current ? 'current' : ''}">${i + 1}</button>`).join('');
    $('#answered-count').textContent = Object.keys(answers).length;
    $('#marked-count').textContent = marked.size;
    $('#palette').querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => { current = Number(btn.dataset.index); renderQuestion(); });
    });
  }

  function renderQuestion() {
    const q = questions[current];
    $('#question-card').innerHTML = `
      <div style="display:flex;gap:.5rem;flex-wrap:wrap;align-items:center">
        <span class="badge badge-muted">Question ${current + 1} of ${questions.length}</span>
        <span class="badge">${escapeHtml(q.subject)}</span>
        <span class="badge badge-muted">${escapeHtml(q.topic)}</span>
        <span class="badge badge-muted">${escapeHtml(q.difficulty)}</span>
        <button class="btn btn-outline btn-sm" id="mark-btn" style="margin-left:auto">${icon('flag', 15)} ${marked.has(q.questionId) ? 'Unmark' : 'Mark for review'}</button>
      </div>
      <p class="question-text">${escapeHtml(q.text)}</p>
      <div>
        ${q.options.map((option, i) => `
          <button class="option ${answers[q.questionId] === i ? 'selected' : ''}" data-option="${i}">
            <span class="option-letter">${LETTERS[i]}</span> ${escapeHtml(option)}
          </button>`).join('')}
      </div>
      <div class="room-nav">
        <button class="btn btn-outline" id="prev-btn" ${current === 0 ? 'disabled' : ''}>&larr; Previous</button>
        ${answers[q.questionId] !== undefined ? '<button class="btn btn-outline" id="clear-btn">Clear answer</button>' : '<span></span>'}
        <button class="btn btn-primary" id="next-btn" ${current === questions.length - 1 ? 'disabled' : ''}>Next &rarr;</button>
      </div>`;
    $('#question-card').querySelectorAll('[data-option]').forEach((btn) => {
      btn.addEventListener('click', () => {
        answers[q.questionId] = Number(btn.dataset.option);
        queueSave(); renderQuestion();
      });
    });
    $('#mark-btn').addEventListener('click', () => {
      if (marked.has(q.questionId)) marked.delete(q.questionId); else marked.add(q.questionId);
      queueSave(); renderQuestion();
    });
    $('#prev-btn').addEventListener('click', () => { current -= 1; renderQuestion(); });
    $('#next-btn').addEventListener('click', () => { current += 1; renderQuestion(); });
    const clearBtn = $('#clear-btn');
    if (clearBtn) clearBtn.addEventListener('click', async () => {
      delete answers[q.questionId];
      try { await api.saveAnswers(attemptId, { answers: { [q.questionId]: null }, marked: [...marked] }); } catch { /* ignore */ }
      renderQuestion();
    });
    renderPalette();
  }

  async function submit(auto = false) {
    stopExamTimer();
    try {
      await api.submitAttempt(attemptId, { answers });
      toast(auto ? 'Time up — exam auto-submitted' : 'Exam submitted successfully');
      location.hash = `#/result/${attemptId}`;
    } catch (err) {
      toast(err.message, 'error');
      location.hash = `#/result/${attemptId}`;
    }
  }

  $('#submit-btn').addEventListener('click', async () => {
    const unanswered = questions.length - Object.keys(answers).length;
    const ok = await confirmModal({
      title: 'Submit exam?',
      message: unanswered
        ? `You have ${unanswered} unanswered question(s) and ${marked.size} marked for review. Once submitted, answers cannot be changed.`
        : 'All questions are answered. Once submitted, answers cannot be changed.',
      confirmText: 'Submit now',
    });
    if (ok) submit(false);
  });

  const expiresAt = new Date(attempt.expiresAt).getTime();
  function tick() {
    const remaining = Math.round((expiresAt - Date.now()) / 1000);
    const timerEl = $('#timer');
    if (!timerEl) { stopExamTimer(); return; }
    $('#timer-text').textContent = formatClock(remaining);
    timerEl.classList.toggle('warn', remaining <= 300 && remaining > 60);
    timerEl.classList.toggle('danger', remaining <= 60);
    if (remaining <= 0) submit(true);
  }
  tick();
  timerHandle = setInterval(tick, 1000);
  renderQuestion();
}
