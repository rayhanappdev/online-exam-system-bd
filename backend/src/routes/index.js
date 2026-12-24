'use strict';
const { createRouter } = require('./router');
const auth = require('../controllers/authController');
const exams = require('../controllers/examController');
const questions = require('../controllers/questionController');
const attempts = require('../controllers/attemptController');
const stats = require('../controllers/statsController');

function buildRoutes(store) {
  const router = createRouter();
  router.get('/api/health', stats.health(store));
  router.get('/api/stats/public', stats.publicStats(store));
  router.get('/api/dashboard', stats.dashboard(store));
  router.get('/api/categories', exams.categories());

  router.post('/api/auth/register', auth.register(store));
  router.post('/api/auth/login', auth.login(store));
  router.get('/api/auth/me', auth.me(store));
  router.post('/api/auth/logout', auth.logout(store));

  router.get('/api/exams', exams.list(store));
  router.post('/api/exams', exams.create(store));
  router.get('/api/exams/:id', exams.get(store));
  router.put('/api/exams/:id', exams.update(store));
  router.delete('/api/exams/:id', exams.remove(store));
  router.get('/api/exams/:id/questions', questions.listForExam(store));
  router.post('/api/exams/:id/questions', questions.create(store));
  router.post('/api/exams/:id/questions/bulk', questions.bulk(store));
  router.get('/api/exams/:id/leaderboard', attempts.leaderboard(store));
  router.get('/api/exams/:id/stats', attempts.examStats(store));

  router.get('/api/questions', questions.list(store));
  router.put('/api/questions/:id', questions.update(store));
  router.delete('/api/questions/:id', questions.remove(store));

  router.post('/api/attempts', attempts.start(store));
  router.get('/api/attempts', attempts.list(store));
  router.get('/api/results/me', attempts.myResults(store));
  router.get('/api/attempts/:id', attempts.get(store));
  router.patch('/api/attempts/:id/answers', attempts.saveAnswers(store));
  router.post('/api/attempts/:id/submit', attempts.submit(store));
  return router;
}
module.exports = { buildRoutes };
