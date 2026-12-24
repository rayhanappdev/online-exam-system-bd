import { state, clearSession, applyTheme, toggleTheme, isTeacher } from './services/state.js';
import { api } from './services/api.js';
import { icon } from './components/icons.js';
import { escapeHtml, toast } from './utils/dom.js';
import { initials } from './utils/format.js';
import { renderHome } from './pages/home.js';
import { renderAuth } from './pages/auth.js';
import { renderExamDetail } from './pages/examDetail.js';
import { renderExamRoom, stopExamTimer } from './pages/examRoom.js';
import { renderResult } from './pages/result.js';
import { renderLeaderboard } from './pages/leaderboard.js';
import { renderMyResults } from './pages/myResults.js';
import { renderConsole } from './pages/console.js';

applyTheme();
const app = document.getElementById('app');

function shell(active) {
  const user = state.user;
  return `
  <header class="topbar"><div class="container topbar-inner">
    <a class="logo" href="#/"><span class="logo-mark">P</span><span>Porikkha<em>BD</em></span></a>
    <nav class="nav">
      <a href="#/" class="${active === 'home' ? 'active' : ''}">Exams</a>
      ${user ? `<a href="#/my-results" class="${active === 'results' ? 'active' : ''}">My results</a>` : ''}
      ${isTeacher() ? `<a href="#/console" class="${active === 'console' ? 'active' : ''}">Console</a>` : ''}
      <button class="icon-btn" id="theme-btn" aria-label="Toggle theme">${icon(state.theme === 'dark' ? 'sun' : 'moon')}</button>
      ${user ? `
        <span class="user-chip"><span class="avatar">${initials(user.name)}</span><span class="user-name">${escapeHtml(user.name)}</span></span>
        <button class="btn btn-outline btn-sm" id="logout-btn">Logout</button>`
      : `<a href="#/login">Login</a><a class="btn btn-primary btn-sm" href="#/register">Register</a>`}
    </nav>
  </div></header>
  <main id="page"></main>
  <footer class="footer"><div class="container" style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap">
    <span><strong>PorikkhaBD</strong> — Online Exam System for Bangladesh</span>
    <span>Built by Md Rabbi Rayhan · BCS · Bank · SSC · HSC · Admission · Job</span>
  </div></footer>`;
}

function bindShell() {
  document.getElementById('theme-btn')?.addEventListener('click', () => { toggleTheme(); route(); });
  document.getElementById('logout-btn')?.addEventListener('click', async () => {
    try { await api.logout(); } catch { /* session already gone */ }
    clearSession();
    toast('Logged out');
    location.hash = '#/';
    route();
  });
}

async function route() {
  stopExamTimer();
  const hash = location.hash.replace(/^#/, '') || '/';
  const [path] = hash.split('?');
  const parts = path.split('/').filter(Boolean);
  let active = 'home';
  if (parts[0] === 'my-results' || parts[0] === 'result') active = 'results';
  if (parts[0] === 'console') active = 'console';
  app.innerHTML = shell(active);
  bindShell();
  const page = document.getElementById('page');
  window.scrollTo(0, 0);

  if (parts.length === 0) return renderHome(page);
  if (parts[0] === 'login') return renderAuth(page, 'login');
  if (parts[0] === 'register') return renderAuth(page, 'register');
  if (parts[0] === 'exam' && parts[1]) return renderExamDetail(page, parts[1]);
  if (parts[0] === 'room' && parts[1]) return renderExamRoom(page, parts[1]);
  if (parts[0] === 'result' && parts[1]) return renderResult(page, parts[1]);
  if (parts[0] === 'leaderboard' && parts[1]) return renderLeaderboard(page, parts[1]);
  if (parts[0] === 'my-results') return renderMyResults(page);
  if (parts[0] === 'console') return renderConsole(page, parts[1] || 'dashboard');
  page.innerHTML = '<div class="container section"><div class="empty"><h3>Page not found</h3><p><a href="#/">Go to exams</a></p></div></div>';
  return undefined;
}

window.addEventListener('hashchange', route);
window.addEventListener('auth-changed', route);
route();
