import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Award, CheckCircle2, Search } from 'lucide-react';
import { COURSES } from '../data/courses';
import {
  CERTIFICATE_PASS_THRESHOLD,
  calculateCourseCompletion,
  filterCourses,
} from '../lib/academyLogic';
import { buildQuizFeedbackSummary, COMPETENCY_DOMAINS } from '../lib/learningJourneys';
import { MiniCyberCore3D } from './MiniCyberCore3D';
import { ScrollRevealSection, Tilt3DCard } from './MotionPrimitives';
import type { Course, Language } from '../types';

interface AcademyViewProps {
  language: Language;
  completedLessons: string[];
  quizBestScores: Record<string, number>;
  initialCourseId?: string | null;
  initialLessonId?: string | null;
  initialMode?: 'overview' | 'lesson' | 'quiz';
  onCourseContextChange?: (ctx: { courseId: string | null; lessonId: string | null; mode: 'overview' | 'lesson' | 'quiz' }) => void;
  onMarkLessonComplete: (lessonId: string) => void;
  onRecordQuizScore: (courseId: string, scorePercent: number) => void;
  onGoToCertificates: () => void;
}

const CATEGORIES = [
  { id: 'all', en: 'All Paths', hi: 'सभी कोर्स' },
  { id: 'foundations', en: 'Foundations', hi: 'मूल बातें' },
  { id: 'scams', en: 'Scams & Phishing', hi: 'ठगी और फ़िशिंग' },
  { id: 'privacy', en: 'Privacy & Passwords', hi: 'गोपनीयता' },
  { id: 'defense', en: 'Cyber Defense', hi: 'रक्षात्मक सुरक्षा' },
  { id: 'careers', en: 'Careers', hi: 'करियर' },
];

export function AcademyView({
  language,
  completedLessons,
  quizBestScores,
  initialCourseId = null,
  initialLessonId = null,
  initialMode = 'overview',
  onCourseContextChange,
  onMarkLessonComplete,
  onRecordQuizScore,
  onGoToCertificates,
}: AcademyViewProps) {
  const hi = language === 'hi';
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(initialCourseId);
  const [mode, setMode] = useState<'overview' | 'lesson' | 'quiz'>(initialMode);
  const [activeLessonIndex, setActiveLessonIndex] = useState(() => {
    if (!initialCourseId || !initialLessonId) return 0;
    const course = COURSES.find((c) => c.id === initialCourseId);
    const idx = course?.lessons.findIndex((l) => l.id === initialLessonId) ?? -1;
    return idx >= 0 ? idx : 0;
  });
  const [miniAnswer, setMiniAnswer] = useState<number | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Sync deep-link props when navigated directly from Dashboard or Onboarding
  useEffect(() => {
    if (initialCourseId !== selectedCourseId) {
      setSelectedCourseId(initialCourseId);
      setQuizAnswers({});
      setQuizSubmitted(false);
      setMiniAnswer(null);
      if (initialCourseId) {
        const course = COURSES.find((c) => c.id === initialCourseId);
        const idx = initialLessonId ? course?.lessons.findIndex((l) => l.id === initialLessonId) ?? -1 : -1;
        setActiveLessonIndex(idx >= 0 ? idx : 0);
        setMode(initialLessonId && idx >= 0 ? 'lesson' : initialMode);
      } else {
        setMode('overview');
        setActiveLessonIndex(0);
      }
    } else if (initialCourseId && initialLessonId) {
      const course = COURSES.find((c) => c.id === initialCourseId);
      const idx = course?.lessons.findIndex((l) => l.id === initialLessonId) ?? -1;
      if (idx >= 0) {
        setActiveLessonIndex(idx);
        setMode('lesson');
        setMiniAnswer(null);
      }
    } else if (initialCourseId && initialMode === 'quiz') {
      setMode('quiz');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCourseId, initialLessonId, initialMode]);

  const filtered = useMemo(() => filterCourses(COURSES, query, category, language), [query, category, language]);
  const selectedCourse: Course | null = selectedCourseId
    ? COURSES.find((c) => c.id === selectedCourseId) ?? null
    : null;

  const notifyContext = (
    nextCourseId: string | null,
    nextLessonId: string | null,
    nextMode: 'overview' | 'lesson' | 'quiz'
  ) => {
    onCourseContextChange?.({ courseId: nextCourseId, lessonId: nextLessonId, mode: nextMode });
  };

  const openCourse = (course: Course, targetMode: 'overview' | 'lesson' | 'quiz' = 'overview', lessonIdx = 0) => {
    const safeIdx = Math.max(0, Math.min(course.lessons.length - 1, lessonIdx));
    setSelectedCourseId(course.id);
    setMode(targetMode);
    setActiveLessonIndex(safeIdx);
    setMiniAnswer(null);
    setQuizAnswers({});
    setQuizSubmitted(false);
    notifyContext(course.id, targetMode === 'lesson' ? course.lessons[safeIdx]?.id ?? null : null, targetMode);
  };

  if (selectedCourse) {
    const completion = calculateCourseCompletion(
      selectedCourse,
      completedLessons,
      quizBestScores[selectedCourse.id] ?? 0
    );

    if (mode === 'lesson') {
      const lesson = selectedCourse.lessons[activeLessonIndex] ?? selectedCourse.lessons[0];
      const isDone = completedLessons.includes(lesson.id);
      const answered = miniAnswer !== null;
      const isCorrect = miniAnswer === lesson.miniCheck.correctIndex;

      return (
        <div className="animate-view-enter mx-auto max-w-4xl px-4 py-10 sm:px-6">
          <button
            type="button"
            onClick={() => {
              setMode('overview');
              notifyContext(selectedCourse.id, null, 'overview');
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 text-sm font-medium text-sky-700 hover:underline dark:text-cyan-400"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {hi ? 'कोर्स सारांश पर लौटें' : 'Back to course overview'}
          </button>

          <p className="mt-6 text-xs text-slate-500 dark:text-slate-400">
            {selectedCourse.title[language]} · {hi ? 'पाठ' : 'Lesson'} {activeLessonIndex + 1}/{selectedCourse.lessons.length} ·{' '}
            {lesson.durationMinutes} {hi ? 'मिनट' : 'min'}
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
            {lesson.title[language]}
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300">{lesson.summary[language]}</p>

          <article className="mt-8 space-y-5 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#111A26]">
            {lesson.bodyParagraphs.map((para, idx) => (
              <p key={idx} className="text-base leading-relaxed text-slate-800 dark:text-slate-200">
                {para[language]}
              </p>
            ))}

            {lesson.exampleBox && (
              <div className="rounded-lg border border-sky-200 bg-sky-50/70 p-4 dark:border-sky-900 dark:bg-sky-950/40">
                <p className="text-xs font-semibold text-sky-800 dark:text-sky-300">
                  {lesson.exampleBox.label[language]}
                </p>
                <p className="mt-1 text-sm text-slate-800 dark:text-slate-200">
                  {lesson.exampleBox.content[language]}
                </p>
              </div>
            )}

            <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {hi ? 'मुख्य बातें' : 'Key Takeaways'}
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                {lesson.keyTakeaways.map((kt, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <span>{kt[language]}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>

          {/* Mini knowledge check */}
          <section className="mt-6 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {hi ? 'त्वरित जाँच प्रश्न' : 'Quick Knowledge Check'}
            </h2>
            <p className="mt-2 text-sm font-medium text-slate-800 dark:text-slate-200">
              {lesson.miniCheck.question[language]}
            </p>
            <div className="mt-4 space-y-2.5" role="group" aria-label={hi ? 'उत्तर विकल्प' : 'Answer options'}>
              {lesson.miniCheck.options.map((opt, idx) => {
                const selected = miniAnswer === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setMiniAnswer(idx)}
                    className={`min-h-[44px] w-full rounded-md border p-3 text-start text-sm transition-colors ${
                      selected
                        ? idx === lesson.miniCheck.correctIndex
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-200'
                          : 'border-amber-600 bg-amber-50 text-amber-900 dark:border-amber-500 dark:bg-amber-950/60 dark:text-amber-200'
                        : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                    }`}
                  >
                    {opt[language]}
                  </button>
                );
              })}
            </div>
            {answered && (
              <p role="status" className="mt-4 text-sm text-slate-700 dark:text-slate-300">
                <strong className={isCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}>
                  {isCorrect ? (hi ? 'सही उत्तर: ' : 'Correct: ') : hi ? 'आइए समझें: ' : 'Explanation: '}
                </strong>
                {lesson.miniCheck.explanation[language]}
              </p>
            )}
          </section>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={activeLessonIndex === 0}
              onClick={() => {
                const prevIdx = activeLessonIndex - 1;
                setActiveLessonIndex(prevIdx);
                setMiniAnswer(null);
                notifyContext(selectedCourse.id, selectedCourse.lessons[prevIdx]?.id ?? null, 'lesson');
              }}
              className="min-h-[42px] rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
            >
              {hi ? 'पिछला पाठ' : 'Previous'}
            </button>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onMarkLessonComplete(lesson.id)}
                className={`min-h-[42px] rounded-md px-4 py-2 text-sm font-semibold transition-colors ${
                  isDone
                    ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                    : 'bg-sky-600 text-white hover:bg-sky-700 dark:bg-cyan-400 dark:text-slate-950'
                }`}
              >
                {isDone
                  ? hi ? 'पाठ पूर्ण ✓' : 'Lesson Completed ✓'
                  : hi ? 'पाठ पूर्ण चिह्नित करें' : 'Mark Lesson Complete'}
              </button>

              {activeLessonIndex < selectedCourse.lessons.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    onMarkLessonComplete(lesson.id);
                    const nextIdx = activeLessonIndex + 1;
                    setActiveLessonIndex(nextIdx);
                    setMiniAnswer(null);
                    notifyContext(selectedCourse.id, selectedCourse.lessons[nextIdx]?.id ?? null, 'lesson');
                  }}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  {hi ? 'अगला पाठ' : 'Next Lesson'}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onMarkLessonComplete(lesson.id);
                    setMode('quiz');
                    setQuizSubmitted(false);
                    notifyContext(selectedCourse.id, null, 'quiz');
                  }}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-950"
                >
                  {hi ? 'अंतिम मूल्यांकन शुरू करें' : 'Take Final Assessment'}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (mode === 'quiz') {
      const answeredCount = selectedCourse.finalQuiz.filter((q) => typeof quizAnswers[q.id] === 'number').length;
      const totalQuestions = selectedCourse.finalQuiz.length;
      const allAnswered = answeredCount === totalQuestions;
      const answeredPct = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;
      const feedback = buildQuizFeedbackSummary(selectedCourse.finalQuiz, quizAnswers, selectedCourse.lessons.length);

      return (
        <div className="animate-view-enter mx-auto max-w-4xl px-4 py-10 sm:px-6">
          <button
            type="button"
            onClick={() => {
              setMode('overview');
              notifyContext(selectedCourse.id, null, 'overview');
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 text-sm font-medium text-sky-700 hover:underline dark:text-cyan-400"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {hi ? 'कोर्स सारांश पर लौटें' : 'Back to course overview'}
          </button>

          <h1 className="mt-6 text-2xl font-bold text-slate-900 dark:text-slate-50">
            {hi ? 'अंतिम मूल्यांकन: ' : 'Final Assessment: '}
            {selectedCourse.title[language]}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {hi
              ? `स्वतंत्र पूर्णता प्रमाण पत्र के लिए कम से कम ${CERTIFICATE_PASS_THRESHOLD}% अंक आवश्यक हैं।`
              : `Score at least ${CERTIFICATE_PASS_THRESHOLD}% to unlock your independent CyberShield AI certificate of completion.`}
          </p>

          {/* Quiz answer progress bar */}
          <div className="mt-5 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111A26]">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
              <span>{hi ? 'प्रगति' : 'Assessment Progress'}</span>
              <span className="font-mono-code">
                {answeredCount}/{totalQuestions} {hi ? 'उत्तर दिए' : 'answered'}
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div className="h-full bg-sky-600 transition-all dark:bg-cyan-400" style={{ width: `${answeredPct}%` }} />
            </div>
          </div>

          <div className="mt-6 space-y-6">
            {selectedCourse.finalQuiz.map((q, qIdx) => {
              const chosen = quizAnswers[q.id];
              return (
                <fieldset
                  key={q.id}
                  className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]"
                >
                  <legend className="px-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {qIdx + 1}. {q.question[language]}
                  </legend>
                  <div className="mt-3 space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = chosen === optIdx;
                      const showRight = quizSubmitted && optIdx === q.correctIndex;
                      const showWrong = quizSubmitted && isSelected && optIdx !== q.correctIndex;
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => {
                            if (!quizSubmitted) {
                              setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                            }
                          }}
                          className={`min-h-[44px] w-full rounded-md border p-3 text-start text-sm transition-colors ${
                            showRight
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-200'
                              : showWrong
                              ? 'border-red-500 bg-red-50 text-red-900 dark:border-red-500 dark:bg-red-950/60 dark:text-red-200'
                              : isSelected
                              ? 'border-sky-600 bg-sky-50 text-sky-900 dark:border-cyan-400 dark:bg-cyan-950/50 dark:text-cyan-100'
                              : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-sky-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                          }`}
                        >
                          {opt[language]}
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <p className="mt-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      <strong className={chosen === q.correctIndex ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}>
                        {chosen === q.correctIndex ? (hi ? 'सही: ' : 'Correct: ') : hi ? 'व्याख्या: ' : 'Explanation: '}
                      </strong>
                      {q.explanation[language]}
                    </p>
                  )}
                </fieldset>
              );
            })}
          </div>

          {!quizSubmitted ? (
            <button
              type="button"
              disabled={!allAnswered}
              onClick={() => {
                setQuizSubmitted(true);
                onRecordQuizScore(selectedCourse.id, feedback.scorePercent);
              }}
              className="mt-8 min-h-[46px] rounded-md bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-700 disabled:opacity-40 dark:bg-cyan-400 dark:text-slate-950"
            >
              {hi ? 'मूल्यांकन जमा करें' : 'Submit Assessment'}
            </button>
          ) : (
            <div
              role="status"
              className="mt-8 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-mono-code text-2xl font-bold text-slate-900 dark:text-slate-50">
                  {feedback.scorePercent}% ({feedback.correctCount}/{feedback.totalQuestions})
                </p>
                <span
                  className={`text-xs font-bold uppercase ${
                    feedback.passed
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {feedback.passed ? (hi ? 'उत्तीर्ण' : 'Passed') : hi ? 'पुनः प्रयास आवश्यक' : 'Needs Review'}
                </span>
              </div>
              <p className="mt-2 text-base font-bold text-slate-900 dark:text-slate-100">
                {feedback.headline[language]}
              </p>
              <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                {feedback.guidance[language]}
              </p>

              {/* Missed Questions Review List */}
              {feedback.missedQuestions.length > 0 && (
                <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {hi ? 'दोहराने योग्य प्रश्न' : 'Questions to Review'}
                  </h3>
                  <ul className="mt-3 space-y-3">
                    {feedback.missedQuestions.map((mq) => (
                      <li
                        key={mq.id}
                        className="rounded-lg border border-amber-200 bg-amber-50/50 p-3.5 text-xs dark:border-amber-900/70 dark:bg-amber-950/25"
                      >
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                          {mq.index}. {mq.question[language]}
                        </p>
                        {mq.chosenOption && (
                          <p className="mt-1 text-red-700 dark:text-red-300">
                            {hi ? 'आपका उत्तर: ' : 'Your answer: '}
                            {mq.chosenOption[language]}
                          </p>
                        )}
                        <p className="mt-0.5 text-emerald-800 dark:text-emerald-300">
                          {hi ? 'सही उत्तर: ' : 'Correct answer: '}
                          {mq.correctOption[language]}
                        </p>
                        <p className="mt-1 text-slate-700 dark:text-slate-300">{mq.explanation[language]}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setQuizAnswers({});
                    setQuizSubmitted(false);
                  }}
                  className="min-h-[42px] rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 dark:border-slate-700 dark:text-slate-200"
                >
                  {hi ? 'पुनः प्रयास करें' : 'Retry Quiz'}
                </button>
                {feedback.recommendedLessonIndex !== null && !feedback.passed && (
                  <button
                    type="button"
                    onClick={() => {
                      const idx = feedback.recommendedLessonIndex ?? 0;
                      setActiveLessonIndex(idx);
                      setMode('lesson');
                      setMiniAnswer(null);
                      notifyContext(selectedCourse.id, selectedCourse.lessons[idx]?.id ?? null, 'lesson');
                    }}
                    className="min-h-[42px] rounded-md bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 dark:bg-cyan-400 dark:text-slate-950"
                  >
                    {hi ? 'सुझाया गया पाठ दोहराएँ' : 'Revisit Suggested Lesson'}
                  </button>
                )}
                {feedback.passed && (
                  <button
                    type="button"
                    onClick={onGoToCertificates}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 dark:bg-cyan-400 dark:text-slate-950"
                  >
                    <Award className="h-4 w-4" aria-hidden="true" />
                    {hi ? 'प्रमाण पत्र खोलें' : 'Go to Certificates'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="animate-view-enter mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <button
          type="button"
          onClick={() => {
            setSelectedCourseId(null);
            notifyContext(null, null, 'overview');
          }}
          className="inline-flex min-h-[38px] items-center gap-1.5 text-sm font-medium text-sky-700 hover:underline dark:text-cyan-400"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {hi ? 'सभी कोर्स पर लौटें' : 'Back to all courses'}
        </button>

        <p className="mt-6 text-xs text-slate-500 dark:text-slate-400">
          {selectedCourse.difficulty === 'beginner'
            ? hi ? 'शुरुआती स्तर' : 'Beginner'
            : selectedCourse.difficulty === 'intermediate'
            ? hi ? 'मध्यम स्तर' : 'Intermediate'
            : hi ? 'उन्नत स्तर' : 'Advanced'}{' '}
          ·{' '}
          {completion.completedCount}/{completion.totalLessons} {hi ? 'पाठ पूर्ण' : 'lessons completed'}
          {quizBestScores[selectedCourse.id] !== undefined && ` · ${hi ? 'सर्वोत्तम स्कोर' : 'Best quiz'}: ${quizBestScores[selectedCourse.id]}%`}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          {selectedCourse.title[language]}
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-300">{selectedCourse.description[language]}</p>

        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {hi ? 'आप क्या सीखेंगे' : 'What you will learn'}
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
            {selectedCourse.outcomes.map((o, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-cyan-400" aria-hidden="true" />
                <span>{o[language]}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#111A26]">
          {selectedCourse.lessons.map((lesson, idx) => {
            const done = completedLessons.includes(lesson.id);
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => openCourse(selectedCourse, 'lesson', idx)}
                className="flex w-full items-center justify-between gap-4 p-5 text-start transition-colors hover:bg-slate-50 dark:hover:bg-slate-900/60"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {idx + 1}. {lesson.title[language]}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {lesson.durationMinutes} {hi ? 'मिनट' : 'min'} · {lesson.summary[language]}
                  </p>
                </div>
                <span className={`whitespace-nowrap text-xs font-semibold ${done ? 'text-emerald-700 dark:text-emerald-400' : 'text-sky-700 dark:text-cyan-400'}`}>
                  {done ? (hi ? 'पूर्ण ✓' : 'Done ✓') : hi ? 'पढ़ें' : 'Start'}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => openCourse(selectedCourse, 'quiz', 0)}
            className="flex w-full items-center justify-between gap-4 p-5 text-start transition-colors hover:bg-slate-50 dark:hover:bg-slate-900/60"
          >
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {hi ? 'अंतिम मूल्यांकन (80% उत्तीर्ण लक्ष्य)' : 'Final Assessment (80% to pass)'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {selectedCourse.finalQuiz.length} {hi ? 'प्रश्न · व्याख्या सहित' : 'questions with full explanations'}
              </p>
            </div>
            <span className="whitespace-nowrap text-xs font-semibold text-sky-700 dark:text-cyan-400">
              {completion.quizPassed ? `${quizBestScores[selectedCourse.id]}% ✓` : hi ? 'शुरू करें' : 'Open Quiz'}
            </span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-view-enter mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <p className="cs-kicker">
            {hi ? 'इंटरैक्टिव लर्निंग हब' : 'Interactive learning hub'}
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {hi ? 'CyberShield अकादमी' : 'CyberShield Academy'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {hi
              ? 'शुरुआती लोगों, छात्रों और परिवारों के लिए सरल, मूल द्विभाषी पाठ। आपकी प्रगति केवल इस ब्राउज़र में सहेजी जाती है।'
              : 'Structured original lessons written for beginners, students, and families in English and natural Hindi. Progress saves locally in this browser.'}
          </p>
        </div>
        <div className="cs-core-frame h-[168px] w-full sm:h-[188px] lg:col-span-4">
          <MiniCyberCore3D
            variant="helix"
            className="h-full w-full"
            label={hi ? '3D ज्ञान हेलिक्स' : '3D Knowledge Lattice Helix'}
          />
        </div>
      </div>

      {/* 8-Topic Quick Jump Strip */}
      <div className="mt-6">
        <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
          {hi ? '8 मुख्य सुरक्षा विषयों पर तुरंत जाएँ:' : 'Jump straight to a core safety topic:'}
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {COMPETENCY_DOMAINS.map((domain) => (
            <button
              key={domain.id}
              type="button"
              onClick={() => {
                const targetCourse = COURSES.find((c) => c.id === domain.primaryCourseId);
                if (targetCourse) openCourse(targetCourse, 'overview');
              }}
              className="min-h-[38px] whitespace-nowrap rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:border-sky-500 hover:text-sky-700 dark:border-slate-800 dark:bg-[#111A26] dark:text-slate-200 dark:hover:border-cyan-400 dark:hover:text-cyan-300"
            >
              {domain.title[language]}
            </button>
          ))}
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={hi ? 'कोर्स श्रेणी फ़िल्टर' : 'Filter courses by category'}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              aria-pressed={category === cat.id}
              onClick={() => setCategory(cat.id)}
              className={`min-h-[38px] whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                category === cat.id
                  ? 'bg-sky-600 text-white dark:bg-cyan-400 dark:text-slate-950'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {cat[language]}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <label htmlFor="academy-search" className="sr-only">
            {hi ? 'कोर्स या पाठ खोजें' : 'Search courses or lessons'}
          </label>
          <input
            id="academy-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={hi ? 'कोर्स या विषय खोजें...' : 'Search courses or lessons...'}
            className="w-full rounded-md border border-slate-300 bg-white py-2 ps-9 pe-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Course Grid */}
      {filtered.length === 0 ? (
        <div className="mt-10 rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#111A26]">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {hi ? 'आपकी खोज से कोई कोर्स मेल नहीं खाया।' : 'No courses matched your search.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
            className="mt-3 text-sm font-semibold text-sky-700 underline dark:text-cyan-400"
          >
            {hi ? 'फ़िल्टर रीसेट करें' : 'Reset filters'}
          </button>
        </div>
      ) : (
        <ScrollRevealSection staggerChildren className="mt-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {filtered.map((course) => {
              const completion = calculateCourseCompletion(
                course,
                completedLessons,
                quizBestScores[course.id] ?? 0
              );
              return (
                <div key={course.id} data-reveal-item className="h-full">
                  <Tilt3DCard maxTilt={3.2} className="flex h-full flex-col justify-between p-6">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {course.difficulty === 'beginner'
                          ? hi ? 'शुरुआती' : 'Beginner'
                          : course.difficulty === 'intermediate'
                          ? hi ? 'मध्यम' : 'Intermediate'
                          : hi ? 'उन्नत' : 'Advanced'}{' '}
                        · {course.lessons.length} {hi ? 'पाठ' : 'lessons'} · {hi ? 'अंतिम जाँच' : 'Final quiz'}
                      </p>
                      <h2 className="mt-2 text-lg font-bold text-slate-900 dark:text-slate-50">
                        {course.title[language]}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {course.description[language]}
                      </p>

                      <div className="mt-5">
                        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                          <span>{hi ? 'पाठ प्रगति' : 'Lesson progress'}</span>
                          <span className="font-mono-code">{completion.lessonPercent}%</span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                          <div
                            className="h-full bg-sky-600 transition-all dark:bg-cyan-400"
                            style={{ width: `${completion.lessonPercent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => openCourse(course, 'overview')}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-cyan-400 dark:text-slate-950"
                      >
                        {completion.completedCount > 0
                          ? hi ? 'जारी रखें' : 'Continue Course'
                          : hi ? 'कोर्स खोलें' : 'Open Course'}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      {completion.certificateEligible && (
                        <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          {hi ? 'प्रमाण पत्र योग्य ✓' : 'Certificate unlocked ✓'}
                        </span>
                      )}
                    </div>
                  </Tilt3DCard>
                </div>
              );
            })}
          </div>
        </ScrollRevealSection>
      )}
    </div>
  );
}
