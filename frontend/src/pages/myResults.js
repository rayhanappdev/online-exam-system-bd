import { api } from '../services/api.js';
import { state } from '../services/state.js';
import { icon } from '../components/icons.js';
import { statCard } from '../components/ui.js';
import { escapeHtml, loadingHtml, emptyHtml } from '../utils/dom.js';
import { formatDateTime, formatDuration } from '../utils/format.js';

export async function renderMyResults(root) {
  if (!state.user) { location.hash = '#/login'; return; }
  root.innerHTML = `<div class="container section">${loadingHtml}</div>`;
  try {
    const { results } = await api.myResults();
    const avg = results.length
      ? Math.round(results.reduce((s, r) => s + r.result.percentage, 0) / results.length * 10) / 10 : 0;
    const best = results.length ? Math.max(...results.map((r) => r.result.percentage)) : 0;
    root.innerHTML = `
    <div class="container section">
      <div class="page-head"><h1>My results</h1><p class="muted">Your submitted attempts, newest first.</p></div>
      <div class="grid grid-3" style="margin-bottom:1.5rem">
        ${statCard('Exams attempted', results.length, 'list')}
        ${statCard('Average score', `${avg}%`, 'chart')}
        ${statCard('Best score', `${best}%`, 'award')}
      </div>
      ${results.length ? `
      <div class="card" style="overflow-x:auto">
        <table>
          <thead><tr><th>Exam</th><th>Score</th><th>Percentage</th><th>Correct / Wrong / Skipped</th><th>Result</th><th>Time</th><th>Submitted</th><th></th></tr></thead>
          <tbody>
            ${results.map((r) => `
              <tr>
                <td><strong>${escapeHtml(r.examTitle)}</strong><br/><span class="badge badge-muted">${escapeHtml(r.category)}</span></td>
                <td><strong>${r.result.score}</strong> / ${r.result.totalMarks}</td>
                <td>${r.result.percentage}%</td>
                <td>${r.result.correct} / ${r.result.wrong} / ${r.result.skipped}</td>
                <td>${r.result.passed ? '<span class="badge">Passed</span>' : '<span class="badge badge-danger">Not passed</span>'}</td>
                <td>${formatDuration(r.timeTakenSeconds)}</td>
                <td class="muted">${formatDateTime(r.submittedAt)}</td>
                <td><a class="btn btn-outline btn-sm" href="#/result/${r.id}">Review</a></td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>` : emptyHtml('No results yet', 'Start your first exam from the catalogue.', icon('book', 44))}
    </div>`;
  } catch (err) {
    root.innerHTML = `<div class="container section">${emptyHtml('Could not load results', err.message)}</div>`;
  }
}
