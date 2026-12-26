import type { Course, IssuedCertificate, QuizQuestion } from '../types';

export const CERTIFICATE_PASS_THRESHOLD = 80;

export interface QuizGradeResult {
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  passed: boolean;
}

export function gradeQuiz(questions: QuizQuestion[], selectedIndices: Record<string, number>): QuizGradeResult {
  const totalQuestions = questions.length;
  if (totalQuestions === 0) {
    return { totalQuestions: 0, correctCount: 0, scorePercent: 0, passed: false };
  }
  let correctCount = 0;
  for (const q of questions) {
    if (selectedIndices[q.id] === q.correctIndex) {
      correctCount += 1;
    }
  }
  const scorePercent = Math.round((correctCount / totalQuestions) * 100);
  return {
    totalQuestions,
    correctCount,
    scorePercent,
    passed: scorePercent >= CERTIFICATE_PASS_THRESHOLD,
  };
}

export function calculateCourseCompletion(course: Course, completedLessons: string[], bestScore = 0): {
  completedCount: number;
  totalLessons: number;
  lessonPercent: number;
  lessonsDone: boolean;
  quizPassed: boolean;
  certificateEligible: boolean;
} {
  const completedSet = new Set(completedLessons);
  const totalLessons = course.lessons.length;
  const completedCount = course.lessons.filter((l) => completedSet.has(l.id)).length;
  const lessonPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
  const lessonsDone = totalLessons > 0 && completedCount === totalLessons;
  const quizPassed = bestScore >= CERTIFICATE_PASS_THRESHOLD;
  return {
    completedCount,
    totalLessons,
    lessonPercent,
    lessonsDone,
    quizPassed,
    certificateEligible: lessonsDone && quizPassed,
  };
}

export function generateCertificateId(now = new Date()): string {
  const year = now.getFullYear();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let randomPart = '';
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(6);
    globalThis.crypto.getRandomValues(bytes);
    for (let i = 0; i < bytes.length; i += 1) {
      randomPart += alphabet[bytes[i] % alphabet.length];
    }
  } else {
    for (let i = 0; i < 6; i += 1) {
      randomPart += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
  }
  return `CSAI-${year}-${randomPart}`;
}

export function buildIssuedCertificate(
  course: Course,
  scorePercent: number,
  learnerNameInput: string,
  existing?: IssuedCertificate
): IssuedCertificate {
  const cleanedName = learnerNameInput.trim().slice(0, 80) || 'CyberShield Learner';
  return {
    id: existing?.id ?? generateCertificateId(),
    courseId: course.id,
    courseTitleEn: course.title.en,
    courseTitleHi: course.title.hi,
    learnerName: cleanedName,
    scorePercent: Math.max(scorePercent, existing?.scorePercent ?? 0),
    issuedAt: existing?.issuedAt ?? new Date().toISOString().slice(0, 10),
  };
}

export function filterCourses(
  courses: Course[],
  query: string,
  category: string,
  lang: 'en' | 'hi'
): Course[] {
  const normalizedQuery = query.trim().toLowerCase();
  return courses.filter((course) => {
    if (category !== 'all' && course.category !== category) return false;
    if (!normalizedQuery) return true;
    const haystack = [
      course.title[lang],
      course.title.en,
      course.description[lang],
      course.description.en,
      ...course.lessons.map((l) => `${l.title.en} ${l.title.hi}`),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}
