import { ArrowRight, Award, CheckCircle2, Clock, Download, FileJson, Flame, Shield, ShieldAlert, Wrench } from 'lucide-react';
import { COURSES } from '../data/courses';
import { CHALLENGES } from '../data/educationalExtras';
import { INCIDENT_PLAYBOOKS } from '../data/incidentPlaybooks';
import { PRIVACY_CHECKLIST, WEBSITE_CHECKLIST } from '../data/scamsAndLabs';
import { buildProgressReportText, calculateProgressSnapshot } from '../lib/gamification';
import { formatLocalizedDate, formatLocalizedNumber } from '../lib/i18n';
import type { AppView, Language, StoredAppState } from '../types';

interface DashboardViewProps {
  language: Language;
  locale: string;
  appState: StoredAppState;
  totalLessons: number;
  onToggleChallenge: (id: string) => void;
  onNavigate: (view: AppView) => void;
}

export function DashboardView({
  language,
  locale,
  appState,
  totalLessons,
  onToggleChallenge,
  onNavigate,
}: DashboardViewProps) {
  const hi = language === 'hi';
  const snapshot = calculateProgressSnapshot(appState, totalLessons);
  const progressPct = Math.min(100, Math.round((snapshot.xpIntoLevel / Math.max(1, snapshot.xpForNextLevel)) * 100));

  const todayIso = new Date().toISOString().slice(0, 10);
  const activeToday = appState.activeDates.includes(todayIso);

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

  // Real recommended next uncompleted lessons from catalog
  const recommendedLessons = COURSES.flatMap((course) =>
    course.lessons
      .filter((lesson) => !appState.completedLessons.includes(lesson.id))
      .map((lesson) => ({ courseTitle: course.title[language], lessonTitle: lesson.title[language], duration: lesson.durationMinutes }))
  ).slice(0, 4);

  // Real quiz best scores recorded locally
  const recordedQuizzes = Object.entries(appState.quizBestScores).map(([courseId, score]) => {
    const course = COURSES.find((c) => c.id === courseId);
    return {
      id: courseId,
      title: course ? course.title[language] : courseId,
      score,
    };
  });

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
      schema: 'local-readiness-snapshot-v1',
      exportedAt: new Date().toISOString(),
      source: 'browser-local-state-only',
      note: 'Contains no passwords, pasted messages, or uploaded files.',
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
      quizBestScores: appState.quizBestScores,
      unlockedBadges: snapshot.badges.filter((b) => b.unlocked).map((b) => b.id),
    };
    triggerDownload(
      `CyberShield-AI-Readiness-${todayIso}.json`,
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8'
    );
  };

  return (
    <div className="animate-view-enter mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="font-mono-code text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-cyan-400">
            {hi ? 'सुरक्षा तैयारी एवं शिक्षण कंसोल' : 'Security Posture & Learning Console'}
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {hi ? 'सुरक्षा तैयारी डैशबोर्ड' : 'Security Readiness Dashboard'}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {hi
              ? 'यह पूरा डैशबोर्ड केवल आपके इस ब्राउज़र में सहेजी गई वास्तविक प्रगति पर आधारित है—कोई काल्पनिक आँकड़े या सार्वजनिक ट्रैकिंग नहीं।'
              : 'Computed strictly from your persisted browser-local activity—zero fabricated telemetry, zero external syncing, and no public leaderboards.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportJsonSnapshot}
            className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            <FileJson className="h-4 w-4" aria-hidden="true" />
            {hi ? 'JSON निर्यात' : 'Export JSON'}
          </button>
          <button
            type="button"
            onClick={handleDownloadReport}
            className="inline-flex items-center gap-2 rounded-md bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {hi ? 'प्रगति रिपोर्ट (.txt)' : 'Download Report (.txt)'}
          </button>
        </div>
      </div>

      {/* Primary KPI row (derived strictly from real local state) */}
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111A26]">
          <p className="text-xs text-slate-500 dark:text-slate-400">{hi ? 'कुल XP एवं स्तर' : 'Total XP & Level'}</p>
          <p className="mt-1 font-mono-code text-2xl font-bold text-slate-900 dark:text-slate-50">
            {formatLocalizedNumber(snapshot.xp, locale)} XP
          </p>
          <p className="mt-1 text-xs font-medium text-sky-700 dark:text-cyan-400">
            Lv.{snapshot.level} · {snapshot.levelTitle[language]}
          </p>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div className="h-full bg-sky-600 dark:bg-cyan-400" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111A26]">
          <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Flame className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
            {hi ? 'सीखने की निरंतरता' : 'Learning Streak'}
          </p>
          <p className="mt-1 font-mono-code text-2xl font-bold text-slate-900 dark:text-slate-50">
            {formatLocalizedNumber(snapshot.streakDays, locale)} {hi ? 'दिन' : snapshot.streakDays === 1 ? 'day' : 'days'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {activeToday
              ? hi ? 'आज का दैनिक लक्ष्य सक्रिय ✓' : 'Today’s goal active ✓'
              : hi ? 'आज 1 पाठ या चुनौती पूरी करें' : 'Complete 1 lesson or task today'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111A26]">
          <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Shield className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
            {hi ? 'जागरूकता सूचकांक' : 'Awareness Index'}
          </p>
          <p className="mt-1 font-mono-code text-2xl font-bold text-slate-900 dark:text-slate-50">
            {snapshot.safetyScore}/100
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {hi ? 'केवल पूर्ण किए पाठ, लैब व चेकलिस्ट से' : 'Derived strictly from completed items'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111A26]">
          <p className="text-xs text-slate-500 dark:text-slate-400">{hi ? 'पूर्ण कार्य एवं प्रमाण पत्र' : 'Completed Work & Certs'}</p>
          <p className="mt-1 font-mono-code text-2xl font-bold text-slate-900 dark:text-slate-50">
            {appState.completedLessons.length}/{totalLessons}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {appState.completedLabs.length} {hi ? 'लैब' : 'labs'} · {appState.certificates.length}/{COURSES.length} {hi ? 'प्रमाण पत्र' : 'certs'}
          </p>
        </div>
      </div>

      {/* Operational Security Readiness Breakdown */}
      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]">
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
                className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50"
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

      {/* Recommended Next Lessons & Recent Activity */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
            {hi ? 'अनुशंसित अगले पाठ' : 'Recommended Next Lessons'}
          </h2>
          {recommendedLessons.length === 0 ? (
            <p className="mt-3 text-sm text-emerald-700 dark:text-emerald-400">
              {hi ? 'आपने सभी उपलब्ध पाठ पूरे कर लिए हैं!' : 'You have completed every available lesson!'}
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
              {recommendedLessons.map((item) => (
                <li key={`${item.courseTitle}-${item.lessonTitle}`} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{item.lessonTitle}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.courseTitle} · {item.duration} {hi ? 'मिनट' : 'min'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('academy')}
                    className="whitespace-nowrap text-xs font-semibold text-sky-700 hover:underline dark:text-cyan-400"
                  >
                    {hi ? 'खोलें' : 'Open'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-50">
            <Clock className="h-5 w-5 text-sky-600 dark:text-cyan-400" aria-hidden="true" />
            {hi ? 'हाल की गतिविधि' : 'Recent Activity'}
          </h2>
          {appState.recentActivities.length === 0 ? (
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
              {hi
                ? 'अभी कोई गतिविधि दर्ज नहीं है। कोई पाठ, लैब या क्विज़ पूरा करके शुरुआत करें।'
                : 'No recorded activity yet. Complete a lesson, lab, quiz, or report draft to see history here.'}
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
              {appState.recentActivities.slice(0, 6).map((act) => (
                <li key={act.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="truncate text-slate-800 dark:text-slate-200">{act.label}</span>
                  <span className="shrink-0 font-mono-code text-xs text-slate-500 dark:text-slate-400">
                    {formatLocalizedDate(act.timestamp, locale)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {recordedQuizzes.length > 0 && (
            <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                {hi ? 'सर्वोत्तम क्विज़ परिणाम' : 'Best Quiz Results'}
              </h3>
              <ul className="mt-2 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                {recordedQuizzes.map((q) => (
                  <li key={q.id} className="flex justify-between gap-2">
                    <span className="truncate">{q.title}</span>
                    <span className="font-mono-code font-semibold">{q.score}%</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Achievement Badges */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-50">
            <Award className="h-5 w-5 text-sky-600 dark:text-cyan-400" aria-hidden="true" />
            {hi ? 'उपलब्धि बैज' : 'Achievement Badges'}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {snapshot.badges.map((b) => (
              <div
                key={b.id}
                className={`rounded-lg border p-3.5 ${
                  b.unlocked
                    ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/40'
                    : 'border-slate-200 bg-slate-50/60 opacity-75 dark:border-slate-800 dark:bg-slate-900/50'
                }`}
              >
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {b.unlocked ? '✓ ' : ''}
                  {b.title[language]}
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{b.description[language]}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Daily / Weekly / Monthly Challenges */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
            {hi ? 'दैनिक, साप्ताहिक एवं मासिक चुनौतियाँ' : 'Daily, Weekly & Monthly Challenges'}
          </h2>
          <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
            {CHALLENGES.map((ch) => {
              const checked = appState.completedChallenges.includes(ch.id);
              return (
                <label key={ch.id} className="flex cursor-pointer items-start gap-3 py-3.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleChallenge(ch.id)}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-sky-600"
                  />
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{ch.title[language]}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {ch.cadence === 'daily' ? (hi ? 'दैनिक' : 'Daily') : ch.cadence === 'weekly' ? (hi ? 'साप्ताहिक' : 'Weekly') : hi ? 'मासिक' : 'Monthly'} · +25 XP
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={() => onNavigate('academy')} className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline dark:text-cyan-400">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {hi ? 'अकादमी खोलें' : 'Continue Academy'}
            </button>
            <button type="button" onClick={() => onNavigate('hub')} className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline dark:text-cyan-400">
              {hi ? 'फ़्लैशकार्ड दोहराएँ' : 'Review Flashcards'}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
