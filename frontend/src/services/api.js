import { state, clearSession } from './state.js';

async function request(method, path, body) {
  const res = await fetch(path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && state.token) clearSession();
    throw new Error(payload.error || `Request failed (${res.status})`);
  }
  return payload.data;
}
const qs = (params) => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params || {})) {
    if (value !== undefined && value !== null && value !== '') search.set(key, value);
  }
  const text = search.toString();
  return text ? `?${text}` : '';
};

export const api = {
  health: () => request('GET', '/api/health'),
  publicStats: () => request('GET', '/api/stats/public'),
  dashboard: () => request('GET', '/api/dashboard'),
  categories: () => request('GET', '/api/categories'),
  register: (body) => request('POST', '/api/auth/register', body),
  login: (body) => request('POST', '/api/auth/login', body),
  me: () => request('GET', '/api/auth/me'),
  logout: () => request('POST', '/api/auth/logout', {}),
  exams: (params) => request('GET', `/api/exams${qs(params)}`),
  exam: (id) => request('GET', `/api/exams/${id}`),
  createExam: (body) => request('POST', '/api/exams', body),
  updateExam: (id, body) => request('PUT', `/api/exams/${id}`, body),
  deleteExam: (id) => request('DELETE', `/api/exams/${id}`),
  examQuestions: (id) => request('GET', `/api/exams/${id}/questions`),
  createQuestion: (examId, body) => request('POST', `/api/exams/${examId}/questions`, body),
  bulkQuestions: (examId, questions) => request('POST', `/api/exams/${examId}/questions/bulk`, { questions }),
  updateQuestion: (id, body) => request('PUT', `/api/questions/${id}`, body),
  deleteQuestion: (id, examId) => request('DELETE', `/api/questions/${id}${qs({ examId })}`),
  questions: (params) => request('GET', `/api/questions${qs(params)}`),
  startAttempt: (examId) => request('POST', '/api/attempts', { examId }),
  attempt: (id) => request('GET', `/api/attempts/${id}`),
  saveAnswers: (id, body) => request('PATCH', `/api/attempts/${id}/answers`, body),
  submitAttempt: (id, body = {}) => request('POST', `/api/attempts/${id}/submit`, body),
  myResults: () => request('GET', '/api/results/me'),
  leaderboard: (examId) => request('GET', `/api/exams/${examId}/leaderboard`),
  examStats: (examId) => request('GET', `/api/exams/${examId}/stats`),
  attempts: (params) => request('GET', `/api/attempts${qs(params)}`),
};
