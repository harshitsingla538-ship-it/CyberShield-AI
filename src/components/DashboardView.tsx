import { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Download,
  FileJson,
  Flame,
  Shield,
  ShieldAlert,
  Target,
  Wrench,
} from 'lucide-react';
import { COURSES } from '../data/courses';
import { CHALLENGES } from '../data/educationalExtras';
import { INCIDENT_PLAYBOOKS } from '../data/incidentPlaybooks';
import { PRIVACY_CHECKLIST, WEBSITE_CHECKLIST } from '../data/scamsAndLabs';
import { buildProgressReportText, calculateProgressSnapshot } from '../lib/gamification';
import { formatLocalizedDate, formatLocalizedNumber } from '../lib/i18n';
import {
  calculateCompetencyProgress,
  calculateJourneyProgress,
  LEARNING_JOURNEYS,
} from '../lib/learningJourneys';
import { MiniCyberCore3D } from './MiniCyberCore3D';
import { ScrollRevealSection, Tilt3DCard } from './MotionPrimitives';
import { getLocalIsoDate } from '../lib/storage';
import type { AppView, Language, LearningGoal, StoredAppState } from '../types';

interface DashboardViewProps {
  language: Language;
  locale: string;
  appState: StoredAppState;
  totalLessons: number;
  onToggleChallenge: (id: string) => void;
  onSelectGoal: (goal: LearningGoal, dailyGoalLessons: number) => void;
  onOpenCourse: (courseId: string, lessonId?: string, mode?: 'overview' | 'lesson' | 'quiz') => void;
  onNavigate: (view: AppView) => void;
}

export function DashboardView({
  language,
  locale,
  appState,
  totalLessons,
  onToggleChallenge,
  onSelectGoal,
  onOpenCourse,
  onNavigate,
}: DashboardViewProps) {
  const hi = language === 'hi';
  const [goalPickerOpen, setGoalPickerOpen] = useState(false);

  const todayIso = getLocalIsoDate();
  const snapshot = calculateProgressSnapshot(appState, totalLessons, todayIso);
  const journeySummary = calculateJourneyProgress(appState.learningGoal, appState);
  const competencies = calculateCompetencyProgress(appState);

  const progressPct = Math.min(
    100,
    Math.round((snapshot.xpIntoLevel / Math.max(1, snapshot.xpForNextLevel)) * 100)
  );
  const activeToday = appState.activeDates.includes(todayIso);
  const todayLessonsCount = appState.recentActivities.filter(
    (a) => a.kind === 'lesson' && getLocalIsoDate(new Date(a.timestamp)) === todayIso
  ).length;
  const dailyGoalTarget = Math.max(1, appState.dailyGoalLessons || 1);
  const dailyGoalMet = todayLessonsCount >= dailyGoalTarget;

  // Real posture readiness counts computed strictly from persisted local checklists
  const totalIncidentSteps = INCIDENT_PLAYBOOKS.reduce((sum, pb) => sum + pb.steps.length, 0);
  const privacyDone = PRIVACY_CHECKLIST.filter((i) => appState.privacyChecklistDone.includes(i.id)).length;
  const websiteDone = WEBSITE_CHECKLIST.filter((i) => appState.websiteChecklistDone.includes(i.id)).length;
  const irDone = INCIDENT_PLAYBOOKS.reduce(
    (sum, pb) => sum + pb.steps.filter((s) => appState.incidentStepsDone.includes(s.id)).length,
    0
  );

  const posturePillars = [
    {
      id: 'privacy',
      label: hi ? 'गोपनीयता नियंत्रण' : 'Privacy Controls',
      done: privacyDone,
      total: PRIVACY_CHECKLIST.length,
      actionView: 'tools' as AppView,
      actionLabel: hi ? 'चेकअप खोलें' : 'Open Checkup',
    },
    {
      id: 'website',
      label: hi ? 'वेबसाइट सत्यापन' : 'Website Verification',
      done: websiteDone,
      total: WEBSITE_CHECKLIST.length,
      actionView: 'tools' as AppView,
      actionLabel: hi ? 'गाइड खोलें' : 'Open Guide',
    },
    {
      id: 'incident',
      label: hi ? 'घटना प्रतिक्रिया अभ्यास' : 'IR Playbook Drills',
      done: irDone,
      total: totalIncidentSteps,
      actionView: 'workbench' as AppView,
      actionLabel: hi ? 'प्लेबुक खोलें' : 'Open Playbooks',
    },
    {
      id: 'training',
      label: hi ? 'प्रशिक्षण प्रमाण पत्र' : 'Course Certifications',
      done: appState.certificates.length,
      total: COURSES.length,
      actionView: 'certificates' as AppView,
      actionLabel: hi ? 'प्रमाण पत्र देखें' : 'View Certs',
    },
  ];

  // Real quiz best scores recorded locally
  const recordedQuizzes = Object.entries(appState.quizBestScores).map(([courseId, score]) => {
    const course = COURSES.find((c) => c.id === courseId);
    return {
      id: courseId,
      title: course ? course.title[language] : courseId,
      score,
    };
  });

  const unlockedBadgesCount = snapshot.badges.filter((b) => b.unlocked).length;

  const triggerDownload = (filename: string, content: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadReport = () => {
    const content = buildProgressReportText(appState, snapshot, language);
    triggerDownload(`CyberShield-AI-Progress-${todayIso}.txt`, content, 'text/plain;charset=utf-8');
  };

  const handleExportJsonSnapshot = () => {
    const payload = {
      platform: 'CyberShield AI',
      schema: 'local-readiness-snapshot-v2',
      exportedAt: new Date().toISOString(),
      source: 'browser-local-state-only',
      note: 'Contains no passwords, pasted messages, or uploaded files.',
      learningJourney: {
        goal: appState.learningGoal,
        dailyGoalLessons: dailyGoalTarget,
        percent: journeySummary.percent,
      },
      metrics: {
        xp: snapshot.xp,
        level: snapshot.level,
        streakDays: snapshot.streakDays,
        awarenessIndex: snapshot.safetyScore,
        completedLessons: appState.completedLessons.length,
        totalLessons,
        completedLabs: appState.completedLabs.length,
        certificatesIssued: appState.certificates.length,
        privacyChecklist: { done: privacyDone, total: PRIVACY_CHECKLIST.length },
        websiteChecklist: { done: websiteDone, total: WEBSITE_CHECKLIST.length },
        incidentPlaybookSteps: { done: irDone, total: totalIncidentSteps },
      },
      competencies: competencies.map((c) => ({
        id: c.domain.id,
        percent: c.percent,
        status: c.status,
      })),
      quizBestScores: appState.quizBestScores,
      unlockedBadges: snapshot.badges.filter((b) => b.unlocked).map((b) => b.id),
    };
    triggerDownload(
      `CyberShield-AI-Readiness-${todayIso}.json`,
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8'
    );
  };

  const handleNextActionClick = () => {
    const na = journeySummary.nextAction;
    if (na.kind === 'lesson' && na.courseId) {
      onOpenCourse(na.courseId, na.lessonId, 'lesson');
    } else if (na.kind === 'quiz' && na.courseId) {
      onOpenCourse(na.courseId, undefined, 'quiz');
    } else if (na.kind === 'lab') {
      onNavigate('labs');
    } else {
      onNavigate('academy');
    }
  };

  return (
    <div className="animate-view-enter mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* Command Center Header with 3D Command Sphere */}
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <p className="cs-kicker">
            {hi ? 'व्यक्तिगत सीखने और सुरक्षा का कमांड सेंटर' : 'Personal Learning & Security Command Center'}
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
            {hi ? 'सुरक्षा तैयारी डैशबोर्ड' : 'Security Readiness Dashboard'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            {hi
              ? 'आपकी वास्तविक प्रगति, सीखे गए पाठ, क्विज़ स्कोर और चेकलिस्ट के आधार पर स्थानीय रूप से तैयार।'
              : 'Personalized strictly from your locally saved lessons, quizzes, labs, and checklists—zero tracking or fabricated scores.'}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setGoalPickerOpen((prev) => !prev)}
              className="cs-btn-secondary inline-flex min-h-[40px] items-center gap-2 px-3.5 py-2 text-xs font-semibold"
            >
              <Compass className="h-4 w-4 text-sky-600 dark:text-cyan-400" aria-hidden="true" />
              {hi ? 'लक्ष्य बदलें' : 'Change Goal'}
            </button>
            <button
              type="button"
              onClick={handleExportJsonSnapshot}
              className="cs-btn-secondary inline-flex min-h-[40px] items-center gap-2 px-3.5 py-2 text-xs font-semibold"
            >
              <FileJson className="h-4 w-4" aria-hidden="true" />
              {hi ? 'JSON निर्यात' : 'Export JSON'}
            </button>
            <button
              type="button"
              onClick={handleDownloadReport}
              className="cs-btn-primary inline-flex min-h-[40px] items-center gap-2 px-3.5 py-2 text-xs font-semibold"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {hi ? 'रिपोर्ट (.txt)' : 'Report (.txt)'}
            </button>
          </div>
        </div>
        <div className="cs-core-frame h-[176px] w-full sm:h-[196px] lg:col-span-4">
          <MiniCyberCore3D
            variant="command"
            className="h-full w-full"
            label={hi ? '3D सुरक्षा कमांड कोर' : '3D Security Command Core'}
          />
        </div>
      </div>

      {/* Inline Goal Switcher */}
      {goalPickerOpen && (
        <section
          aria-label={hi ? 'सीखने की यात्रा चुनें' : 'Choose your learning journey'}
          className="cs-hairline-card mt-6 p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-50">
              {hi ? 'अपना मुख्य सीखने का मार्ग चुनें' : 'Select your active learning journey'}
            </h2>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-600 dark:text-slate-400">
                {hi ? 'दैनिक लक्ष्य:' : 'Daily pace:'}
              </span>
              {[1, 2, 3].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={dailyGoalTarget === n}
                  onClick={() => onSelectGoal(appState.learningGoal ?? 'everyday', n)}
                  className={`min-h-[34px] rounded border px-2.5 text-xs font-semibold ${
                    dailyGoalTarget === n
                      ? 'border-sky-600 bg-sky-600 text-white dark:border-cyan-400 dark:bg-cyan-400 dark:text-slate-950'
                      : 'border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  {n}/d
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {LEARNING_JOURNEYS.map((j) => {
              const selected = (appState.learningGoal ?? 'everyday') === j.id;
              return (
                <button
                  key={j.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    onSelectGoal(j.id, dailyGoalTarget);
                    setGoalPickerOpen(false);
                  }}
                  className={`rounded-lg border p-3.5 text-start transition-colors ${
                    selected
                      ? 'border-sky-600 bg-sky-50/70 dark:border-cyan-400 dark:bg-cyan-950/35'
                      : 'border-slate-200 hover:border-sky-400 dark:border-slate-800'
                  }`}
                >
                  <p className="text-xs font-medium text-sky-700 dark:text-cyan-400">{j.audienceLabel[language]}</p>
                  <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-slate-50">{j.title[language]}</p>
                  <p className="mt-1 font-mono-code text-[11px] text-slate-500 dark:text-slate-400">
                    {j.courseIds.length} {hi ? 'कोर्स' : 'courses'} · ~{j.estimatedMinutes} {hi ? 'मिनट' : 'min'}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Primary Recommended Next Step Hero Card */}
      <section className="cs-hairline-card cs-hairline-card-featured mt-8 bg-sky-50/55 p-6 dark:bg-cyan-950/20">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-sky-800 dark:text-cyan-300">
              {journeySummary.journey.title[language]} · {journeySummary.percent}% {hi ? 'पूर्ण' : 'complete'}
            </p>
            <h2 className="mt-1.5 text-xl font-bold text-slate-900 sm:text-2xl dark:text-slate-50">
              {journeySummary.nextAction.itemTitle[language]}
            </h2>
            <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300">
              {journeySummary.nextAction.courseTitle[language]}
              {journeySummary.nextAction.durationMinutes
                ? ` · ${journeySummary.nextAction.durationMinutes} ${hi ? 'मिनट' : 'min'}`
                : ''}{' '}
              — {journeySummary.nextAction.reason[language]}
            </p>
          </div>
          <button
            type="button"
            onClick={handleNextActionClick}
            className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700 dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300"
          >
            {journeySummary.nextAction.kind === 'lesson'
              ? hi ? 'अगला पाठ खोलें' : 'Start Next Lesson'
              : journeySummary.nextAction.kind === 'quiz'
              ? hi ? 'मूल्यांकन दें' : 'Take Assessment'
              : journeySummary.nextAction.kind === 'lab'
              ? hi ? 'अभ्यास लैब खोलें' : 'Open Practice Lab'
              : hi ? 'अकादमी देखें' : 'Browse Academy'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Primary KPI row (derived strictly from real local state) */}
      <ScrollRevealSection staggerChildren className="mt-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div data-reveal-item>
            <Tilt3DCard className="h-full p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">{hi ? 'कुल XP एवं स्तर' : 'Total XP & Level'}</p>
              <p className="mt-1 font-mono-code text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                {formatLocalizedNumber(snapshot.xp, locale)} XP
              </p>
              <p className="mt-1 text-xs font-medium text-sky-700 dark:text-cyan-400">
                Lv.{snapshot.level} · {snapshot.levelTitle[language]}
              </p>
              <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div className="h-full bg-sky-600 dark:bg-cyan-400" style={{ width: `${progressPct}%` }} />
              </div>
            </Tilt3DCard>
          </div>

          <div data-reveal-item>
            <Tilt3DCard className="h-full p-5">
              <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Flame className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                {hi ? 'सीखने की निरंतरता' : 'Learning Streak'}
              </p>
              <p className="mt-1 font-mono-code text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                {formatLocalizedNumber(snapshot.streakDays, locale)}{' '}
                {hi ? 'दिन' : snapshot.streakDays === 1 ? 'day' : 'days'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {dailyGoalMet
                  ? hi ? `आज का लक्ष्य पूरा (${todayLessonsCount}/${dailyGoalTarget}) ✓` : `Daily goal met (${todayLessonsCount}/${dailyGoalTarget}) ✓`
                  : activeToday
                  ? hi ? `आज प्रगति: ${todayLessonsCount}/${dailyGoalTarget} पाठ` : `Today: ${todayLessonsCount}/${dailyGoalTarget} lessons`
                  : hi ? `दैनिक लक्ष्य: ${dailyGoalTarget} पाठ` : `Daily goal: ${dailyGoalTarget} lesson${dailyGoalTarget > 1 ? 's' : ''}`}
              </p>
            </Tilt3DCard>
          </div>

          <div data-reveal-item>
            <Tilt3DCard className="h-full p-5">
              <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Shield className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                {hi ? 'जागरूकता सूचकांक' : 'Awareness Index'}
              </p>
              <p className="mt-1 font-mono-code text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                {snapshot.safetyScore}/100
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {hi ? 'पूर्ण किए पाठ, लैब व चेकलिस्ट से' : 'Derived strictly from completed items'}
              </p>
            </Tilt3DCard>
          </div>

          <div data-reveal-item>
            <Tilt3DCard className="h-full p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {hi ? 'पूर्ण कार्य एवं बैज' : 'Completed Work & Badges'}
              </p>
              <p className="mt-1 font-mono-code text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                {appState.completedLessons.length}/{totalLessons}
              </p>
              <p className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                {unlockedBadgesCount}/{snapshot.badges.length} {hi ? 'बैज' : 'badges'} · {appState.certificates.length}{' '}
                {hi ? 'प्रमाण पत्र' : 'certs'}
              </p>
            </Tilt3DCard>
          </div>
        </div>
      </ScrollRevealSection>

      {/* Personalized Learning Journey + 8 Core Topic Mastery */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="cs-hairline-card p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-50">
              <Target className="h-5 w-5 text-sky-600 dark:text-cyan-400" aria-hidden="true" />
              {hi ? 'आपकी सीखने की यात्रा' : 'Your Learning Path'}
            </h2>
            <span className="font-mono-code text-xs font-semibold text-sky-700 dark:text-cyan-400">
              {journeySummary.percent}%
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {journeySummary.journey.title[language]} · {journeySummary.completedLessons}/{journeySummary.totalLessons}{' '}
            {hi ? 'पाठ' : 'lessons'} · {journeySummary.passedQuizzes}/{journeySummary.totalCourses}{' '}
            {hi ? 'मूल्यांकन उत्तीर्ण' : 'quizzes passed'}
          </p>

          <ol className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
            {journeySummary.courses.map((row, idx) => {
              const allDone = row.completedLessons === row.totalLessons;
              const pct = row.totalLessons > 0 ? Math.round((row.completedLessons / row.totalLessons) * 100) : 0;
              return (
                <li key={row.course.id} className="flex items-center justify-between gap-3 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {idx + 1}. {row.course.title[language]}
                    </p>
                    <p className="mt-0.5 font-mono-code text-xs text-slate-500 dark:text-slate-400">
                      {row.completedLessons}/{row.totalLessons} {hi ? 'पाठ' : 'lessons'}
                      {row.bestScore > 0 ? ` · ${hi ? 'क्विज़' : 'Quiz'}: ${row.bestScore}%` : ''}
                      {row.passed ? ' ✓' : ''}
                    </p>
                    <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className={`h-full ${row.passed ? 'bg-emerald-500' : 'bg-sky-600 dark:bg-cyan-400'}`}
                        style={{ width: `${row.passed ? 100 : pct}%` }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenCourse(
                        row.course.id,
                        row.nextLessonId,
                        row.nextLessonId ? 'lesson' : allDone && !row.passed ? 'quiz' : 'overview'
                      )
                    }
                    className="min-h-[38px] shrink-0 whitespace-nowrap rounded-md border border-slate-300 px-3 text-xs font-semibold text-slate-800 hover:border-sky-500 hover:text-sky-700 dark:border-slate-700 dark:text-slate-200 dark:hover:border-cyan-400"
                  >
                    {row.passed
                      ? hi ? 'देखें' : 'Review'
                      : allDone
                      ? hi ? 'क्विज़ दें' : 'Quiz'
                      : hi ? 'पढ़ें' : 'Continue'}
                  </button>
                </li>
              );
            })}
          </ol>
        </section>

        {/* 8 Core Cybersecurity Competency Domains (flattened single-elevation cells) */}
        <section className="cs-hairline-card p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-50">
              <BookOpen className="h-5 w-5 text-sky-600 dark:text-cyan-400" aria-hidden="true" />
              {hi ? '8 मुख्य सुरक्षा कौशल क्षेत्र' : '8 Core Cybersecurity Skill Areas'}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('academy')}
              className="text-xs font-semibold text-sky-700 hover:underline dark:text-cyan-400"
            >
              {hi ? 'सभी कोर्स देखें →' : 'All 16 courses →'}
            </button>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {hi
              ? 'प्रत्येक कौशल क्षेत्र की प्रगति संबंधित पाठ, मूल्यांकन, लैब और चेकलिस्ट से सीधे मापी जाती है।'
              : 'Measured strictly from matching lessons, passed quizzes, practice labs, and privacy checklists.'}
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {competencies.map((item) => (
              <div
                key={item.domain.id}
                className="cs-inset-tile flex flex-col justify-between p-4"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {item.domain.title[language]}
                    </p>
                    <span
                      className={`font-mono-code text-xs font-bold ${
                        item.status === 'mastered'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : item.status === 'in-progress'
                          ? 'text-sky-700 dark:text-cyan-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {item.percent}%
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {item.domain.description[language]}
                  </p>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className={`h-full transition-all ${
                        item.status === 'mastered'
                          ? 'bg-emerald-500'
                          : 'bg-sky-600 dark:bg-cyan-400'
                      }`}
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="font-mono-code text-[11px] text-slate-500 dark:text-slate-400">
                    {item.completedUnits}/{item.totalUnits} {hi ? 'इकाई' : 'steps'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenCourse(item.domain.primaryCourseId, undefined, 'overview')}
                    className="text-xs font-semibold text-sky-700 hover:underline dark:text-cyan-400"
                  >
                    {item.status === 'mastered'
                      ? hi ? 'दोहराएँ →' : 'Review →'
                      : hi ? 'अभ्यास करें →' : 'Practice →'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Operational Security Readiness Breakdown */}
      <section className="cs-hairline-card mt-8 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              {hi ? 'नियंत्रण एवं प्रतिक्रिया तैयारी स्थिति' : 'Control & Response Readiness'}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {hi
                ? 'व्यक्तिगत या छोटी टीम की तैयारी को चेकलिस्ट के वास्तविक प्रतिशत से ट्रैक करें।'
                : 'Track practical hygiene across checklists, playbooks, and training completions—updated live from local state.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-xs font-semibold">
            <button
              type="button"
              onClick={() => onNavigate('workbench')}
              className="inline-flex items-center gap-1 text-sky-700 hover:underline dark:text-cyan-400"
            >
              <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
              {hi ? 'कार्यशाला' : 'Workbench'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="inline-flex items-center gap-1 text-amber-700 hover:underline dark:text-amber-400"
            >
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              {hi ? 'रिपोर्टिंग केंद्र' : 'Report Center'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('solutions')}
              className="inline-flex items-center gap-1 text-slate-700 hover:underline dark:text-slate-300"
            >
              {hi ? 'आर्किटेक्चर व संस्करण' : 'Architecture & Plans'}
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {posturePillars.map((pillar) => {
            const pct = Math.round((pillar.done / Math.max(1, pillar.total)) * 100);
            return (
              <div
                key={pillar.id}
                className="cs-inset-tile flex flex-col justify-between p-4"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{pillar.label}</p>
                    <span className="font-mono-code text-xs font-bold text-slate-900 dark:text-slate-50">{pct}%</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className={`h-full transition-all ${
                        pct >= 80
                          ? 'bg-emerald-500'
                          : pct >= 30
                          ? 'bg-sky-600 dark:bg-cyan-400'
                          : 'bg-amber-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-2 font-mono-code text-[11px] text-slate-500 dark:text-slate-400">
                    {pillar.done} / {pillar.total} {hi ? 'पूर्ण' : 'completed'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(pillar.actionView)}
                  className="mt-3 self-start text-xs font-semibold text-sky-700 hover:underline dark:text-cyan-400"
                >
                  {pillar.actionLabel} →
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Achievements (10 Badges with Progress Counters) & Challenges */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="cs-hairline-card p-6 lg:col-span-7">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-50">
              <Award className="h-5 w-5 text-sky-600 dark:text-cyan-400" aria-hidden="true" />
              {hi ? 'उपलब्धियाँ और बैज' : 'Achievements & Badges'}
            </h2>
            <span className="font-mono-code text-xs tabular-nums text-slate-500 dark:text-slate-400">
              {unlockedBadgesCount}/{snapshot.badges.length} {hi ? 'अर्जित' : 'unlocked'}
            </span>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {snapshot.badges.map((b) => {
              const bpct = Math.round((b.progressCurrent / Math.max(1, b.progressTarget)) * 100);
              return (
                <div
                  key={b.id}
                  className={
                    b.unlocked
                      ? 'rounded-lg border border-emerald-300/80 bg-emerald-50/70 p-3.5 dark:border-emerald-800/80 dark:bg-emerald-950/30'
                      : 'cs-inset-tile p-3.5'
                  }
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {b.unlocked ? '✓ ' : ''}
                      {b.title[language]}
                    </p>
                    <span className="font-mono-code text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                      {b.progressCurrent}/{b.progressTarget}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{b.description[language]}</p>
                  <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className={`h-full ${b.unlocked ? 'bg-emerald-500' : 'bg-sky-600 dark:bg-cyan-400'}`}
                      style={{ width: `${bpct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Challenges + Recent Activity */}
        <div className="space-y-6 lg:col-span-5">
          <section className="cs-hairline-card p-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              {hi ? 'दैनिक एवं साप्ताहिक चुनौतियाँ' : 'Daily & Weekly Challenges'}
            </h2>
            <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
              {CHALLENGES.map((ch) => {
                const checked = appState.completedChallenges.includes(ch.id);
                return (
                  <label key={ch.id} className="flex cursor-pointer items-start gap-3 py-3">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleChallenge(ch.id)}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-sky-600"
                    />
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{ch.title[language]}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {ch.cadence === 'daily'
                          ? hi ? 'दैनिक' : 'Daily'
                          : ch.cadence === 'weekly'
                          ? hi ? 'साप्ताहिक' : 'Weekly'
                          : hi ? 'मासिक' : 'Monthly'}{' '}
                        · +25 XP
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('hub')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline dark:text-cyan-400"
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                {hi ? 'फ़्लैशकार्ड दोहराएँ' : 'Review Flashcards'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('labs')}
                className="text-xs font-semibold text-sky-700 hover:underline dark:text-cyan-400"
              >
                {hi ? 'लैब अभ्यास' : 'Practice Labs'}
              </button>
            </div>
          </section>

          <section className="cs-hairline-card p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-50">
              <Clock className="h-5 w-5 text-sky-600 dark:text-cyan-400" aria-hidden="true" />
              {hi ? 'हाल की गतिविधि' : 'Recent Activity'}
            </h2>
            {appState.recentActivities.length === 0 ? (
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
                {hi
                  ? 'अभी कोई गतिविधि दर्ज नहीं है। पहला पाठ या क्विज़ पूरा करके शुरुआत करें।'
                  : 'No recorded activity yet. Complete a lesson, lab, or quiz to track your progress here.'}
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-200 dark:divide-slate-800">
                {appState.recentActivities.slice(0, 6).map((act) => (
                  <li key={act.id} className="flex items-center justify-between gap-3 py-2 text-xs sm:text-sm">
                    <span className="truncate text-slate-800 dark:text-slate-200">{act.label}</span>
                    <span className="shrink-0 font-mono-code text-xs text-slate-500 dark:text-slate-400">
                      {formatLocalizedDate(act.timestamp, locale)}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {recordedQuizzes.length > 0 && (
              <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-800">
                <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {hi ? 'सर्वोत्तम क्विज़ परिणाम' : 'Best Quiz Results'}
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                  {recordedQuizzes.map((q) => (
                    <li key={q.id} className="flex items-center justify-between gap-2">
                      <span className="truncate">{q.title}</span>
                      <span className="font-mono-code font-semibold">{q.score}%</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
