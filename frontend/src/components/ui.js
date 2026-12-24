import { escapeHtml } from '../utils/dom.js';
import { icon } from './icons.js';

export function examCard(exam) {
  return `
  <article class="card exam-card">
    <div style="display:flex;gap:.5rem;flex-wrap:wrap">
      <span class="badge">${escapeHtml(exam.category)}</span>
      <span class="badge badge-muted">${escapeHtml(exam.subject)}</span>
      ${exam.isPremium ? '<span class="badge badge-accent">Premium</span>' : '<span class="badge badge-muted">Free</span>'}
      ${exam.status === 'draft' ? '<span class="badge badge-danger">Draft</span>' : ''}
    </div>
    <h3><a href="#/exam/${exam.id}">${escapeHtml(exam.title)}</a></h3>
    <p class="muted small" style="flex:1">${escapeHtml(exam.description || '')}</p>
    <div class="meta-row">
      <span>${icon('list', 15)} ${exam.questionCount} questions</span>
      <span>${icon('clock', 15)} ${exam.durationMinutes} min</span>
      <span>${icon('target', 15)} ${exam.totalMarks} marks</span>
      <span>${icon('users', 15)} ${exam.attemptCount} attempts</span>
    </div>
    ${exam.negativeMark ? `<div class="small muted">Negative marking: -${exam.negativeMark} per wrong answer</div>` : ''}
    <div style="display:flex;gap:.6rem;margin-top:.4rem">
      <a class="btn btn-primary btn-sm" href="#/exam/${exam.id}">${icon('play', 15)} Start exam</a>
      <a class="btn btn-outline btn-sm" href="#/leaderboard/${exam.id}">${icon('trophy', 15)} Merit list</a>
    </div>
  </article>`;
}
export function statCard(label, value, iconName) {
  return `<div class="card stat-card"><div class="muted">${icon(iconName, 20)}</div><strong>${value}</strong><span>${escapeHtml(label)}</span></div>`;
}
export function paginationHtml(pagination, onPageAttr = 'data-page') {
  if (!pagination || pagination.totalPages <= 1) return '';
  const buttons = [];
  for (let p = 1; p <= pagination.totalPages; p += 1) {
    buttons.push(`<button class="chip ${p === pagination.page ? 'active' : ''}" ${onPageAttr}="${p}">${p}</button>`);
  }
  return `<div class="chip-row" style="justify-content:center;margin-top:1.5rem">${buttons.join('')}</div>`;
}
