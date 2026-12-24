import { api } from '../services/api.js';
import { state, isTeacher } from '../services/state.js';
import { icon } from '../components/icons.js';
import { barChart, donutChart } from '../components/charts.js';
import { statCard } from '../components/ui.js';
import { escapeHtml, loadingHtml, emptyHtml, toast, confirmModal, $, $$ } from '../utils/dom.js';
import { formatDateTime } from '../utils/format.js';

const CATEGORIES = ['BCS', 'Bank', 'SSC', 'HSC', 'Admission', 'Job'];
const SUBJECTS = ['General Knowledge', 'Bangla', 'English', 'Math', 'ICT', 'Science', 'Mixed'];
const TABS = [
  ['dashboard', 'Dashboard', 'chart'],
  ['exams', 'Exams', 'book'],
  ['questions', 'Question bank', 'list'],
  ['attempts', 'Attempts', 'users'],
];

export async function renderConsole(root, tab = 'dashboard') {
  if (!state.user) { location.hash = '#/login'; return; }
  if (!isTeacher()) {
    root.innerHTML = `<div class="container section">${emptyHtml('Teachers only', 'The console is available to teacher and admin accounts. Login as teacher@porikkhabd.com to explore it.', icon('shield', 44))}</div>`;
    return;
  }
  root.innerHTML = `
  <div class="container console-layout">
    <aside class="console-side">
      <h3>Teacher console</h3>
      ${TABS.map(([key, label, iconName]) => `
        <button class="console-link ${key === tab ? 'active' : ''}" data-tab="${key}">${icon(iconName)} ${label}</button>`).join('')}
      <p class="muted small" style="padding:.8rem .6rem 0">Signed in as ${escapeHtml(state.user.name)} (${escapeHtml(state.user.role)})</p>
    </aside>
    <div id="console-main">${loadingHtml}</div>
  </div>`;
  $$('.console-link', root).forEach((btn) => btn.addEventListener('click', () => {
    location.hash = `#/console/${btn.dataset.tab}`;
  }));
  const main = $('#console-main');
  try {
    if (tab === 'exams') await renderExamsTab(main);
    else if (tab === 'questions') await renderQuestionsTab(main);
    else if (tab === 'attempts') await renderAttemptsTab(main);
    else await renderDashboardTab(main);
  } catch (err) {
    main.innerHTML = emptyHtml('Something went wrong', err.message);
  }
}

async function renderDashboardTab(main) {
  const data = await api.dashboard();
  const t = data.totals;
  main.innerHTML = `
    <div class="toolbar"><h1>Dashboard</h1><a class="btn btn-primary" href="#/console/exams">${icon('plus')} New exam</a></div>
    <div class="grid grid-4">
      ${statCard('Exams', `${t.publishedExams}/${t.exams} live`, 'book')}
      ${statCard('Questions', t.questions, 'list')}
      ${statCard('Students', t.students, 'users')}
      ${statCard('Attempts', t.attempts, 'target')}
    </div>
    <div class="grid grid-2" style="margin-top:1.5rem">
      <div class="card"><h3>Attempts by category</h3>${donutChart(data.categoryBreakdown)}</div>
      <div class="card"><h3>Exams by category</h3>${barChart(data.categoryBreakdown.map((c) => ({ label: c.category, count: c.exams })))}</div>
    </div>
    <div class="grid grid-2" style="margin-top:1.5rem">
      <div class="card"><h3>Recent attempts</h3>
        ${data.recentAttempts.length ? `<table><thead><tr><th>Student</th><th>Exam</th><th>Score</th></tr></thead><tbody>
          ${data.recentAttempts.map((a) => `<tr><td>${escapeHtml(a.studentName)}</td><td>${escapeHtml(a.examTitle)}</td><td><strong>${a.score}</strong>/${a.totalMarks} (${a.percentage}%)</td></tr>`).join('')}
        </tbody></table>` : '<p class="muted">No attempts yet.</p>'}
      </div>
      <div class="card"><h3>Top scorers</h3>
        ${data.topScorers.length ? `<table><thead><tr><th>Student</th><th>Attempts</th><th>Average</th><th>Best</th></tr></thead><tbody>
          ${data.topScorers.map((s) => `<tr><td><strong>${escapeHtml(s.studentName)}</strong><br/><span class="muted small">${escapeHtml(s.district)}</span></td><td>${s.attempts}</td><td>${s.averagePercentage}%</td><td>${s.bestPercentage}%</td></tr>`).join('')}
        </tbody></table>` : '<p class="muted">No scores yet.</p>'}
      </div>
    </div>`;
}

function examFormHtml(exam = {}) {
  const v = (key, fallback = '') => escapeHtml(exam[key] ?? fallback);
  return `
  <form id="exam-form" class="card" style="margin-bottom:1.5rem">
    <h3>${exam.id ? 'Edit exam' : 'Create exam'}</h3>
    <div class="form-grid">
      <div class="full"><label>Title</label><input name="title" required value="${v('title')}" placeholder="e.g. BCS Preliminary Model Test 2" /></div>
      <div class="full"><label>Description</label><textarea name="description" rows="2">${v('description')}</textarea></div>
      <div><label>Category</label><select name="category">${CATEGORIES.map((c) => `<option ${exam.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
      <div><label>Subject</label><select name="subject">${SUBJECTS.map((s) => `<option ${exam.subject === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
      <div><label>Duration (minutes)</label><input name="durationMinutes" type="number" min="1" value="${v('durationMinutes', 30)}" /></div>
      <div><label>Marks per question</label><input name="marksPerQuestion" type="number" step="0.25" min="0.25" value="${v('marksPerQuestion', 1)}" /></div>
      <div><label>Negative mark</label><input name="negativeMark" type="number" step="0.25" min="0" value="${v('negativeMark', 0)}" /></div>
      <div><label>Pass marks</label><input name="passMarks" type="number" step="0.5" min="0" value="${v('passMarks', 0)}" /></div>
      <div><label>Status</label><select name="status"><option value="draft" ${exam.status === 'draft' ? 'selected' : ''}>Draft</option><option value="published" ${exam.status === 'published' ? 'selected' : ''}>Published</option></select></div>
      <div><label>Access</label><select name="isPremium"><option value="false" ${!exam.isPremium ? 'selected' : ''}>Free</option><option value="true" ${exam.isPremium ? 'selected' : ''}>Premium</option></select></div>
    </div>
    <div style="display:flex;gap:.8rem;margin-top:1.2rem">
      <button class="btn btn-primary" type="submit">${exam.id ? 'Save changes' : 'Create exam'}</button>
      <button class="btn btn-outline" type="button" id="exam-form-cancel">Cancel</button>
    </div>
  </form>`;
}

async function renderExamsTab(main) {
  const data = await api.exams({ limit: 100 });
  main.innerHTML = `
    <div class="toolbar"><h1>Exams</h1><button class="btn btn-primary" id="new-exam">${icon('plus')} New exam</button></div>
    <div id="exam-form-slot"></div>
    <div class="card" style="overflow-x:auto">
      <table><thead><tr><th>Title</th><th>Category</th><th>Questions</th><th>Attempts</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>${data.items.map((exam) => `
        <tr>
          <td><strong>${escapeHtml(exam.title)}</strong><br/><span class="muted small">${escapeHtml(exam.subject)} · ${exam.durationMinutes} min · ${exam.isPremium ? 'Premium' : 'Free'}</span></td>
          <td><span class="badge">${escapeHtml(exam.category)}</span></td>
          <td>${exam.questionCount}</td><td>${exam.attemptCount}</td>
          <td>${exam.status === 'published' ? '<span class="badge">Published</span>' : '<span class="badge badge-danger">Draft</span>'}</td>
          <td><div class="row-actions">
            <button class="btn btn-outline btn-sm" data-edit="${exam.id}">${icon('edit', 14)} Edit</button>
            <button class="btn btn-outline btn-sm" data-questions="${exam.id}">${icon('list', 14)} Questions</button>
            <button class="btn btn-outline btn-sm" data-delete="${exam.id}">${icon('trash', 14)}</button>
          </div></td>
        </tr>`).join('')}</tbody></table>
    </div>
    <div id="exam-questions-slot" style="margin-top:1.5rem"></div>`;

  const openForm = (exam) => {
    $('#exam-form-slot').innerHTML = examFormHtml(exam || {});
    $('#exam-form-cancel').addEventListener('click', () => { $('#exam-form-slot').innerHTML = ''; });
    $('#exam-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = new FormData(e.target);
      const body = Object.fromEntries(form.entries());
      body.durationMinutes = Number(body.durationMinutes);
      body.marksPerQuestion = Number(body.marksPerQuestion);
      body.negativeMark = Number(body.negativeMark);
      body.passMarks = Number(body.passMarks);
      body.isPremium = body.isPremium === 'true';
      try {
        if (exam?.id) { await api.updateExam(exam.id, body); toast('Exam updated'); }
        else { await api.createExam(body); toast('Exam created'); }
        renderExamsTab(main);
      } catch (err) { toast(err.message, 'error'); }
    });
    $('#exam-form-slot').scrollIntoView({ behavior: 'smooth' });
  };
  $('#new-exam').addEventListener('click', () => openForm(null));
  $$('[data-edit]', main).forEach((btn) => btn.addEventListener('click', () => {
    openForm(data.items.find((e) => e.id === btn.dataset.edit));
  }));
  $$('[data-delete]', main).forEach((btn) => btn.addEventListener('click', async () => {
    const exam = data.items.find((e) => e.id === btn.dataset.delete);
    const ok = await confirmModal({ title: 'Delete exam?', message: `"${exam.title}" will be removed. Questions stay in the bank.`, confirmText: 'Delete', danger: true });
    if (!ok) return;
    try { await api.deleteExam(exam.id); toast('Exam deleted'); renderExamsTab(main); }
    catch (err) { toast(err.message, 'error'); }
  }));
  $$('[data-questions]', main).forEach((btn) => btn.addEventListener('click', () => {
    renderExamQuestions($('#exam-questions-slot'), data.items.find((e) => e.id === btn.dataset.questions));
  }));
}

async function renderExamQuestions(slot, exam) {
  slot.innerHTML = loadingHtml;
  try {
    const data = await api.examQuestions(exam.id);
    slot.innerHTML = `
    <div class="card">
      <h3>Questions — ${escapeHtml(exam.title)} (${data.count})</h3>
      ${data.questions.length ? `<div style="overflow-x:auto"><table>
        <thead><tr><th>Question</th><th>Subject</th><th>Difficulty</th><th>Correct</th><th></th></tr></thead>
        <tbody>${data.questions.map((q) => `
          <tr><td>${escapeHtml(q.text)}</td><td>${escapeHtml(q.subject)}</td><td>${escapeHtml(q.difficulty)}</td>
          <td>${escapeHtml(q.options[q.correctIndex])}</td>
          <td><button class="btn btn-outline btn-sm" data-detach="${q.id}">${icon('x', 14)} Remove</button></td></tr>`).join('')}
        </tbody></table></div>` : '<p class="muted">No questions yet. Add one below or use bulk import.</p>'}
      <h4 style="margin-top:1.5rem">Add a question</h4>
      <form id="question-form">
        <div class="form-grid">
          <div class="full"><label>Question text</label><input name="text" required placeholder="Question..." /></div>
          ${[0, 1, 2, 3].map((i) => `<div><label>Option ${'ABCD'[i]}</label><input name="option${i}" required /></div>`).join('')}
          <div><label>Correct option</label><select name="correctIndex">${[0, 1, 2, 3].map((i) => `<option value="${i}">${'ABCD'[i]}</option>`).join('')}</select></div>
          <div><label>Subject</label><select name="subject">${SUBJECTS.map((s) => `<option>${s}</option>`).join('')}</select></div>
          <div><label>Topic</label><input name="topic" placeholder="General" /></div>
          <div><label>Difficulty</label><select name="difficulty"><option>easy</option><option selected>medium</option><option>hard</option></select></div>
          <div class="full"><label>Explanation</label><input name="explanation" placeholder="Why is this the correct answer?" /></div>
        </div>
        <button class="btn btn-primary" style="margin-top:1rem" type="submit">${icon('plus')} Add question</button>
      </form>
      <h4 style="margin-top:1.8rem">Bulk import (JSON array)</h4>
      <p class="muted small">Paste an array like [{"text":"2+2?","options":["3","4","5","6"],"correctIndex":1,"subject":"Math","topic":"Arithmetic","explanation":"2+2=4","difficulty":"easy"}]</p>
      <textarea class="code" id="bulk-input" placeholder='[{"text":"...","options":["a","b","c","d"],"correctIndex":0,"subject":"Math"}]'></textarea>
      <button class="btn btn-accent" id="bulk-btn" style="margin-top:.8rem">Import questions</button>
    </div>`;
    slot.scrollIntoView({ behavior: 'smooth' });
    $$('[data-detach]', slot).forEach((btn) => btn.addEventListener('click', async () => {
      try { await api.deleteQuestion(btn.dataset.detach, exam.id); toast('Question removed from exam'); renderExamQuestions(slot, exam); }
      catch (err) { toast(err.message, 'error'); }
    }));
    $('#question-form', slot).addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = new FormData(e.target);
      try {
        await api.createQuestion(exam.id, {
          text: form.get('text'),
          options: [0, 1, 2, 3].map((i) => form.get(`option${i}`)),
          correctIndex: Number(form.get('correctIndex')),
          subject: form.get('subject'), topic: form.get('topic') || 'General',
          difficulty: form.get('difficulty'), explanation: form.get('explanation'),
        });
        toast('Question added');
        renderExamQuestions(slot, exam);
      } catch (err) { toast(err.message, 'error'); }
    });
    $('#bulk-btn', slot).addEventListener('click', async () => {
      try {
        const parsed = JSON.parse($('#bulk-input', slot).value);
        const result = await api.bulkQuestions(exam.id, parsed);
        toast(`Imported ${result.imported} question(s)${result.failed ? `, ${result.failed} failed` : ''}`, result.failed ? 'error' : 'success');
        renderExamQuestions(slot, exam);
      } catch (err) { toast(`Import failed: ${err.message}`, 'error'); }
    });
  } catch (err) {
    slot.innerHTML = emptyHtml('Could not load questions', err.message);
  }
}

async function renderQuestionsTab(main) {
  main.innerHTML = `
    <div class="toolbar"><h1>Question bank</h1></div>
    <div class="filters">
      <div class="field"><label>Search</label><input id="q-search" type="search" placeholder="Search questions..." /></div>
      <div class="field"><label>Subject</label><select id="q-subject"><option value="">All subjects</option>${SUBJECTS.map((s) => `<option>${s}</option>`).join('')}</select></div>
      <div class="field"><label>Difficulty</label><select id="q-difficulty"><option value="">All</option><option>easy</option><option>medium</option><option>hard</option></select></div>
    </div>
    <div id="q-list">${loadingHtml}</div>`;
  async function load() {
    const data = await api.questions({
      q: $('#q-search').value.trim(), subject: $('#q-subject').value,
      difficulty: $('#q-difficulty').value, limit: 50,
    });
    $('#q-list').innerHTML = data.items.length ? `
      <p class="muted">${data.pagination.total} questions</p>
      <div class="card" style="overflow-x:auto"><table>
        <thead><tr><th>Question</th><th>Subject / Topic</th><th>Difficulty</th><th>Correct answer</th><th>Used in</th></tr></thead>
        <tbody>${data.items.map((q) => `
          <tr><td>${escapeHtml(q.text)}</td>
          <td>${escapeHtml(q.subject)}<br/><span class="muted small">${escapeHtml(q.topic)}</span></td>
          <td><span class="badge badge-muted">${escapeHtml(q.difficulty)}</span></td>
          <td>${escapeHtml(q.options[q.correctIndex])}</td>
          <td>${q.examIds.length} exam(s)</td></tr>`).join('')}
        </tbody></table></div>`
      : emptyHtml('No questions match', 'Try different filters.', icon('search', 44));
  }
  let debounce;
  $('#q-search').addEventListener('input', () => { clearTimeout(debounce); debounce = setTimeout(load, 300); });
  $('#q-subject').addEventListener('change', load);
  $('#q-difficulty').addEventListener('change', load);
  await load();
}

async function renderAttemptsTab(main) {
  const { attempts } = await api.attempts({});
  main.innerHTML = `
    <div class="toolbar"><h1>Student attempts</h1></div>
    ${attempts.length ? `<div class="card" style="overflow-x:auto"><table>
      <thead><tr><th>Student</th><th>Exam</th><th>Status</th><th>Score</th><th>Started</th></tr></thead>
      <tbody>${attempts.map((a) => `
        <tr><td><strong>${escapeHtml(a.studentName)}</strong></td>
        <td>${escapeHtml(a.examTitle)}</td>
        <td>${a.status === 'submitted' ? '<span class="badge">Submitted</span>' : '<span class="badge badge-accent">In progress</span>'}</td>
        <td>${a.result ? `<strong>${a.result.score}</strong>/${a.result.totalMarks} (${a.result.percentage}%)` : '-'}</td>
        <td class="muted">${formatDateTime(a.startedAt)}</td></tr>`).join('')}
      </tbody></table></div>`
    : emptyHtml('No attempts yet', 'Student attempts will appear here.', icon('users', 44))}`;
}
