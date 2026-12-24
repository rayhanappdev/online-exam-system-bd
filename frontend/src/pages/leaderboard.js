import { api } from '../services/api.js';
import { icon } from '../components/icons.js';
import { escapeHtml, loadingHtml, emptyHtml } from '../utils/dom.js';
import { formatDateTime, formatDuration } from '../utils/format.js';

export async function renderLeaderboard(root, examId) {
  root.innerHTML = `<div class="container section">${loadingHtml}</div>`;
  try {
    const data = await api.leaderboard(examId);
    root.innerHTML = `
    <div class="container section">
      <a href="#/exam/${examId}" class="small">&larr; Back to exam</a>
      <div class="page-head" style="padding-top:1rem">
        <h1>${icon('trophy', 28)} Merit list</h1>
        <p class="muted">${escapeHtml(data.examTitle)} · ${data.totalParticipants} participants · best attempt per student</p>
      </div>
      ${data.leaderboard.length ? `
      <div class="card" style="overflow-x:auto">
        <table>
          <thead><tr><th>Rank</th><th>Student</th><th>District</th><th>Score</th><th>Percentage</th><th>Correct</th><th>Time</th><th>Submitted</th></tr></thead>
          <tbody>
            ${data.leaderboard.map((row) => `
              <tr>
                <td><span class="rank-medal rank-${row.rank <= 3 ? row.rank : ''}">${row.rank}</span></td>
                <td><strong>${escapeHtml(row.studentName)}</strong></td>
                <td>${escapeHtml(row.district || '-')}</td>
                <td><strong>${row.score}</strong> / ${row.totalMarks}</td>
                <td>${row.percentage}%</td>
                <td>${row.correct}</td>
                <td>${formatDuration(row.timeTakenSeconds)}</td>
                <td class="muted">${formatDateTime(row.submittedAt)}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>` : emptyHtml('No results yet', 'Be the first to attempt this exam and top the merit list.', icon('trophy', 44))}
    </div>`;
  } catch (err) {
    root.innerHTML = `<div class="container section">${emptyHtml('Could not load merit list', err.message)}</div>`;
  }
}
