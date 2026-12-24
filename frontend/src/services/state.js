const TOKEN_KEY = 'porikkhabd_token';
const USER_KEY = 'porikkhabd_user';
const THEME_KEY = 'porikkhabd_theme';

export const state = {
  token: localStorage.getItem(TOKEN_KEY),
  user: JSON.parse(localStorage.getItem(USER_KEY) || 'null'),
  theme: localStorage.getItem(THEME_KEY) || 'light',
};
export function setSession(token, user) {
  state.token = token; state.user = user;
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}
export function clearSession() {
  state.token = null; state.user = null;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}
export function applyTheme() {
  document.documentElement.dataset.theme = state.theme;
}
export function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem(THEME_KEY, state.theme);
  applyTheme();
}
export const isTeacher = () => state.user && ['teacher', 'admin'].includes(state.user.role);
