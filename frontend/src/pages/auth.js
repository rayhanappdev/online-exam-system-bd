import { api } from '../services/api.js';
import { setSession } from '../services/state.js';
import { toast, $ } from '../utils/dom.js';

const DEMO = [
  ['Admin', 'admin@porikkhabd.com', 'admin123'],
  ['Teacher', 'teacher@porikkhabd.com', 'teacher123'],
  ['Student', 'student@porikkhabd.com', 'student123'],
];

export function renderAuth(root, mode = 'login') {
  const isLogin = mode === 'login';
  root.innerHTML = `
  <div class="container"><div class="auth-wrap card">
    <h1>${isLogin ? 'Welcome back' : 'Create your account'}</h1>
    <p class="muted">${isLogin ? 'Login to continue your exam preparation.' : 'Join PorikkhaBD and start practicing today.'}</p>
    <form id="auth-form">
      ${isLogin ? '' : `
        <div style="margin-bottom:1rem"><label for="name">Full name</label><input id="name" required placeholder="e.g. Ariful Islam" /></div>
        <div class="form-grid" style="margin-bottom:1rem">
          <div><label for="role">I am a</label><select id="role"><option value="student">Student</option><option value="teacher">Teacher</option></select></div>
          <div><label for="district">District</label><input id="district" placeholder="Dhaka" /></div>
        </div>`}
      <div style="margin-bottom:1rem"><label for="email">Email</label><input id="email" type="email" required placeholder="you@example.com" /></div>
      <div style="margin-bottom:1.2rem"><label for="password">Password</label><input id="password" type="password" required minlength="6" placeholder="At least 6 characters" /></div>
      <button class="btn btn-primary btn-block" type="submit">${isLogin ? 'Login' : 'Create account'}</button>
    </form>
    <p class="small muted" style="margin-top:1rem;text-align:center">
      ${isLogin ? 'New here? <a href="#/register">Create an account</a>' : 'Already registered? <a href="#/login">Login</a>'}
    </p>
    ${isLogin ? `<div class="demo-box"><strong>Demo accounts</strong> (click to fill)<br/>
      ${DEMO.map(([label, email, password]) => `${label}: <button type="button" data-demo="${email}|${password}">${email}</button> / ${password}<br/>`).join('')}
    </div>` : ''}
  </div></div>`;

  root.querySelectorAll('[data-demo]').forEach((btn) => btn.addEventListener('click', () => {
    const [email, password] = btn.dataset.demo.split('|');
    $('#email').value = email; $('#password').value = password;
  }));

  $('#auth-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    try {
      const body = { email: $('#email').value.trim(), password: $('#password').value };
      if (!isLogin) {
        body.name = $('#name').value.trim();
        body.role = $('#role').value;
        body.district = $('#district').value.trim() || 'Dhaka';
      }
      const data = isLogin ? await api.login(body) : await api.register(body);
      setSession(data.token, data.user);
      toast(`Welcome, ${data.user.name}`);
      location.hash = ['teacher', 'admin'].includes(data.user.role) ? '#/console' : '#/';
      window.dispatchEvent(new Event('auth-changed'));
    } catch (err) {
      toast(err.message, 'error');
      submitBtn.disabled = false;
    }
  });
}
