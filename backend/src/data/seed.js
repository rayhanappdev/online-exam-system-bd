'use strict';
const { hashPassword } = require('../utils/security');
const { buildQuestions } = require('./questions');
const { gradeAttempt } = require('../utils/grading');

const day = 24 * 60 * 60 * 1000;
const iso = (offsetDays) => new Date(Date.now() + offsetDays * day).toISOString();

function seedUsers() {
  const make = (id, name, email, password, role, extra = {}) => ({
    id, name, email, role, passwordHash: hashPassword(password),
    district: extra.district || 'Dhaka', institution: extra.institution || '',
    createdAt: iso(-60),
  });
  return [
    make('u_admin', 'PorikkhaBD Admin', 'admin@porikkhabd.com', 'admin123', 'admin'),
    make('u_teacher', 'Farhana Rahman', 'teacher@porikkhabd.com', 'teacher123', 'teacher', { institution: 'Dhaka College' }),
    make('u_student', 'Ariful Islam', 'student@porikkhabd.com', 'student123', 'student', { institution: 'University of Dhaka' }),
    make('u_s2', 'Nusrat Jahan', 'nusrat@example.com', 'student123', 'student', { district: 'Chattogram' }),
    make('u_s3', 'Tanvir Hasan', 'tanvir@example.com', 'student123', 'student', { district: 'Rajshahi' }),
    make('u_s4', 'Sharmin Akter', 'sharmin@example.com', 'student123', 'student', { district: 'Khulna' }),
    make('u_s5', 'Rakibul Islam', 'rakibul@example.com', 'student123', 'student', { district: 'Sylhet' }),
    make('u_s6', 'Mim Chowdhury', 'mim@example.com', 'student123', 'student', { district: 'Barishal' }),
    make('u_s7', 'Sakib Ahmed', 'sakib@example.com', 'student123', 'student', { district: 'Rangpur' }),
    make('u_s8', 'Priya Das', 'priya@example.com', 'student123', 'student', { district: 'Mymensingh' }),
  ];
}

function seedExams(questions) {
  const bySubject = (subject, from = 0, count = 99) =>
    questions.filter((q) => q.subject === subject).slice(from, from + count);
  const defs = [
    { id: 'exam_bcs_model', title: 'BCS Preliminary Model Test 1', category: 'BCS', subject: 'Mixed', description: 'Full BCS preliminary pattern model test covering Bangladesh affairs, Bangla, English and Math with negative marking.', durationMinutes: 25, negativeMark: 0.5, passMarks: 8, isPremium: false, status: 'published', picks: [...bySubject('General Knowledge', 0, 8), ...bySubject('Bangla', 0, 4), ...bySubject('English', 0, 4), ...bySubject('Math', 0, 4)] },
    { id: 'exam_bank_officer', title: 'Bank Officer Recruitment Test', category: 'Bank', subject: 'Mixed', description: 'Bangladesh Bank and state-owned bank officer pattern: English, Math aptitude and general knowledge.', durationMinutes: 20, negativeMark: 0.25, passMarks: 8, isPremium: true, status: 'published', picks: [...bySubject('English', 0, 8), ...bySubject('Math', 0, 8), ...bySubject('General Knowledge', 0, 4)] },
    { id: 'exam_ssc_math', title: 'SSC General Math Model Test', category: 'SSC', subject: 'Math', description: 'SSC board-pattern general mathematics MCQ model test for class 9-10 students.', durationMinutes: 15, negativeMark: 0, passMarks: 5, isPremium: false, status: 'published', picks: bySubject('Math') },
    { id: 'exam_hsc_ict', title: 'HSC ICT Chapter-wise Model Test', category: 'HSC', subject: 'ICT', description: 'HSC information and communication technology MCQ practice: number systems, networking, database and web.', durationMinutes: 15, negativeMark: 0, passMarks: 5, isPremium: false, status: 'published', picks: bySubject('ICT') },
    { id: 'exam_admission_science', title: 'University Admission Science Test', category: 'Admission', subject: 'Science', description: 'Public university admission science unit practice covering physics, chemistry and biology basics.', durationMinutes: 15, negativeMark: 0.25, passMarks: 5, isPremium: true, status: 'published', picks: [...bySubject('Science', 0, 10), ...bySubject('Math', 0, 2)] },
    { id: 'exam_primary_teacher', title: 'Primary Teacher Job Preparation', category: 'Job', subject: 'Mixed', description: 'Government primary assistant teacher recruitment pattern: Bangla, general knowledge and basic math.', durationMinutes: 20, negativeMark: 0.25, passMarks: 8, isPremium: false, status: 'published', picks: [...bySubject('Bangla', 0, 8), ...bySubject('General Knowledge', 0, 6), ...bySubject('Math', 0, 6)] },
    { id: 'exam_hsc_bangla', title: 'HSC Bangla 2nd Paper Grammar', category: 'HSC', subject: 'Bangla', description: 'HSC Bangla grammar: sandhi, samas, karak, upsarga and literature-based MCQs.', durationMinutes: 15, negativeMark: 0, passMarks: 5, isPremium: false, status: 'published', picks: bySubject('Bangla') },
    { id: 'exam_ssc_english', title: 'SSC English Grammar Model Test', category: 'SSC', subject: 'English', description: 'SSC English grammar and vocabulary model test with board-style questions.', durationMinutes: 15, negativeMark: 0, passMarks: 5, isPremium: false, status: 'published', picks: bySubject('English') },
    { id: 'exam_bcs_ict_science', title: 'BCS ICT & Science Special', category: 'BCS', subject: 'Mixed', description: 'BCS preliminary ICT and general science special model test (draft — coming soon).', durationMinutes: 15, negativeMark: 0.5, passMarks: 5, isPremium: true, status: 'draft', picks: [...bySubject('ICT', 0, 6), ...bySubject('Science', 0, 6)] },
  ];
  const exams = defs.map(({ picks, ...exam }) => {
    for (const q of picks) if (!q.examIds.includes(exam.id)) q.examIds.push(exam.id);
    return {
      ...exam, marksPerQuestion: 1, createdBy: 'u_teacher',
      startsAt: iso(-30), endsAt: iso(90), createdAt: iso(-20), updatedAt: iso(-2),
    };
  });
  return exams;
}

function seedAttempts(exams, questions) {
  const byId = new Map(questions.map((q) => [q.id, q]));
  const plans = [
    // [userId, examId, correct, wrong, daysAgo, secondsUsed]
    ['u_student', 'exam_bcs_model', 16, 3, 1, 1180],
    ['u_s2', 'exam_bcs_model', 18, 1, 1, 1090],
    ['u_s3', 'exam_bcs_model', 13, 5, 2, 1320],
    ['u_s4', 'exam_bcs_model', 15, 4, 2, 1250],
    ['u_s5', 'exam_bcs_model', 11, 6, 3, 1400],
    ['u_s6', 'exam_bcs_model', 17, 2, 3, 1010],
    ['u_s7', 'exam_bcs_model', 9, 7, 4, 1450],
    ['u_s8', 'exam_bcs_model', 14, 4, 4, 1210],
    ['u_student', 'exam_bank_officer', 15, 4, 2, 980],
    ['u_s2', 'exam_bank_officer', 17, 2, 2, 910],
    ['u_s4', 'exam_bank_officer', 12, 6, 5, 1050],
    ['u_s6', 'exam_bank_officer', 16, 3, 5, 940],
    ['u_student', 'exam_hsc_ict', 10, 2, 3, 640],
    ['u_s3', 'exam_ssc_math', 9, 3, 1, 700],
    ['u_s5', 'exam_primary_teacher', 14, 4, 2, 1020],
    ['u_s8', 'exam_primary_teacher', 16, 3, 6, 960],
    ['u_s7', 'exam_ssc_english', 8, 4, 2, 620],
    ['u_s4', 'exam_hsc_bangla', 10, 2, 7, 660],
  ];
  return plans.map(([userId, examId, correct, wrong, daysAgo, seconds], i) => {
    const exam = exams.find((e) => e.id === examId);
    const examQuestions = questions.filter((q) => q.examIds.includes(examId));
    const presented = examQuestions.map((q) => ({ questionId: q.id, optionOrder: [0, 1, 2, 3] }));
    const answers = {};
    examQuestions.forEach((q, idx) => {
      if (idx < correct) answers[q.id] = q.correctIndex;
      else if (idx < correct + wrong) answers[q.id] = (q.correctIndex + 1) % 4;
    });
    const startedAt = new Date(Date.now() - daysAgo * day);
    const submittedAt = new Date(startedAt.getTime() + seconds * 1000);
    return {
      id: `att_seed_${i + 1}`, userId, examId, status: 'submitted',
      presented, answers, marked: [],
      startedAt: startedAt.toISOString(),
      expiresAt: new Date(startedAt.getTime() + exam.durationMinutes * 60000).toISOString(),
      submittedAt: submittedAt.toISOString(), timeTakenSeconds: seconds, timedOut: false,
      result: gradeAttempt(exam, byId, presented, answers),
    };
  });
}

function buildSeed() {
  const questions = buildQuestions();
  const exams = seedExams(questions);
  return { users: seedUsers(), exams, questions, attempts: seedAttempts(exams, questions) };
}
module.exports = { buildSeed };
