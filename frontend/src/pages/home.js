import { api } from '../services/api.js';
import { examCard, paginationHtml } from '../components/ui.js';
import { icon } from '../components/icons.js';
import { escapeHtml, loadingHtml, emptyHtml, $ } from '../utils/dom.js';

const CATEGORIES = ['All', 'BCS', 'Bank', 'SSC', 'HSC', 'Admission', 'Job'];
const SUBJECTS = ['', 'General Knowledge', 'Bangla', 'English', 'Math', 'ICT', 'Science', 'Mixed'];

export async function renderHome(root) {
  const filters = { category: 'All', subject: '', q: '', page: 1 };
  root.innerHTML = `
    <section class="hero"><div class="container">
      <span class="badge" style="background:rgba(255,255,255,.18);color:#ecfdf5">Bangladesh exam preparation</span>
      <h1 style="margin-top:1rem">Practice like the real exam. Know your merit position instantly.</h1>
      <p>BCS, Bank, SSC, HSC, university admission and government job model tests with negative marking, live timer, autosave and full answer explanations.</p>
      <div style="display:flex;gap:.8rem;flex-wrap:wrap;position:relative;z-index:1">
        <a href="#exams" class="btn btn-accent">${icon('play')} Browse exams</a>
        <a href="#/register" class="btn" style="background:rgba(255,255,255,.14);color:#fff">Create free account</a>
      </div>
      <div class="hero-stats" id="hero-stats"></div>
    </div></section>
    <section class="container section" id="exams">
      <h2>Exam catalogue</h2>
      <p class="muted">Filter by category or subject, then start when you are ready. Questions and options shuffle on every attempt.</p>
      <div class="chip-row" id="category-chips">
        ${CATEGORIES.map((c) => `<button class="chip ${c === 'All' ? 'active' : ''}" data-category="${c}">${c}</button>`).join('')}
      </div>
      <div class="filters">
        <div class="field"><label for="search">Search exams</label><input id="search" type="search" placeholder="e.g. BCS, bank, math..." /></div>
        <div class="field"><label for="subject">Subject</label>
          <select id="subject">${SUBJECTS.map((s) => `<option value="${s}">${s || 'All subjects'}</option>`).join('')}</select></div>
      </div>
      <div id="exam-list">${loadingHtml}</div>
      <div id="exam-pagination"></div>
    </section>
    <section class="container section" style="padding-top:0">
      <div class="grid grid-3">
        <div class="card"><div class="muted">${icon('clock', 26)}</div><h3>Real exam pressure</h3><p class="muted">Server-enforced timer, negative marking and one active attempt at a time — exactly like the hall.</p></div>
        <div class="card"><div class="muted">${icon('zap', 26)}</div><h3>Instant grading</h3><p class="muted">Submit and get your score, pass/fail and a per-question review with explanations immediately.</p></div>
        <div class="card"><div class="muted">${icon('trophy', 26)}</div><h3>Merit list</h3><p class="muted">Every exam has a live leaderboard so you can see where you stand among other candidates.</p></div>
      </div>
    </section>`;

  api.publicStats().then((stats) => {
    $('#hero-stats').innerHTML = `
      <div class="hero-stat"><strong>${stats.totalExams}</strong><span>Live exams</span></div>
      <div class="hero-stat"><strong>${stats.totalQuestions}+</strong><span>MCQ questions</span></div>
      <div class="hero-stat"><strong>${stats.totalStudents}</strong><span>Registered students</span></div>
      <div class="hero-stat"><strong>${stats.totalAttempts}</strong><span>Attempts submitted</span></div>`;
  }).catch(() => {});

  async function load() {
    $('#exam-list').innerHTML = loadingHtml;
    try {
      const data = await api.exams({
        category: filters.category === 'All' ? '' : filters.category,
        subject: filters.subject, q: filters.q, page: filters.page, limit: 9,
      });
      $('#exam-list').innerHTML = data.items.length
        ? `<div class="grid grid-3">${data.items.map(examCard).join('')}</div>`
        : emptyHtml('No exams found', 'Try a different category, subject or search term.', icon('search', 44));
      $('#exam-pagination').innerHTML = paginationHtml(data.pagination);
      $('#exam-pagination').querySelectorAll('[data-page]').forEach((btn) => {
        btn.addEventListener('click', () => { filters.page = Number(btn.dataset.page); load(); });
      });
    } catch (err) {
      $('#exam-list').innerHTML = emptyHtml('Could not load exams', err.message, icon('x', 44));
    }
  }
  $('#category-chips').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-category]');
    if (!btn) return;
    filters.category = btn.dataset.category; filters.page = 1;
    $('#category-chips').querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === btn));
    load();
  });
  let debounce;
  $('#search').addEventListener('input', (e) => {
    clearTimeout(debounce);
    debounce = setTimeout(() => { filters.q = e.target.value.trim(); filters.page = 1; load(); }, 300);
  });
  $('#subject').addEventListener('change', (e) => { filters.subject = e.target.value; filters.page = 1; load(); });
  await load();
}
export { escapeHtml };
