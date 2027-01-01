import { useState } from 'react';
import { ArrowRight, Compass, X } from 'lucide-react';
import { LEARNING_JOURNEYS } from '../lib/learningJourneys';
import type { Language, LearningGoal } from '../types';

interface OnboardingBannerProps {
  language: Language;
  currentGoal: LearningGoal | null;
  currentDailyGoal: number;
  onComplete: (goal: LearningGoal, dailyGoalLessons: number, openDashboard: boolean) => void;
  onDismiss: () => void;
  onSwitchLanguage: (lang: Language) => void;
}

export function OnboardingBanner({
  language,
  currentGoal,
  currentDailyGoal,
  onComplete,
  onDismiss,
  onSwitchLanguage,
}: OnboardingBannerProps) {
  const hi = language === 'hi';
  const [selectedGoal, setSelectedGoal] = useState<LearningGoal>(currentGoal ?? 'everyday');
  const [dailyPace, setDailyPace] = useState<number>(currentDailyGoal || 1);

  const activeJourney = LEARNING_JOURNEYS.find((j) => j.id === selectedGoal) ?? LEARNING_JOURNEYS[0];

  return (
    <section
      aria-labelledby="onboarding-title"
      className="mx-auto max-w-6xl px-4 pt-6 sm:px-6"
    >
      <div className="cs-hairline-card cs-hairline-card-featured p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-cyan-400">
              <Compass className="h-4 w-4" aria-hidden="true" />
              {hi ? 'व्यक्तिगत शुरुआत · कोई खाता आवश्यक नहीं' : 'Quick Setup · No Account Needed'}
            </p>
            <h2
              id="onboarding-title"
              className="mt-1.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-50"
            >
              {hi
                ? 'आप CyberShield AI का उपयोग किस लक्ष्य के लिए करना चाहते हैं?'
                : 'Personalize your cybersecurity learning journey'}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
              {hi
                ? 'अपना मुख्य लक्ष्य चुनें ताकि हम आपके लिए सही क्रम में पाठ, अभ्यास लैब और दैनिक लक्ष्य सुझा सकें।'
                : 'Pick what matters most right now so we can arrange lessons, safe labs, and a realistic daily pace based strictly on your progress.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label={hi ? 'भाषा चुनें' : 'Choose language'}
              className="inline-flex rounded-md border border-slate-300 p-0.5 dark:border-slate-700"
            >
              <button
                type="button"
                aria-pressed={!hi}
                onClick={() => onSwitchLanguage('en')}
                className={`min-h-[34px] rounded px-2.5 text-xs font-semibold transition-colors ${
                  !hi
                    ? 'bg-sky-600 text-white dark:bg-cyan-400 dark:text-slate-950'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                English
              </button>
              <button
                type="button"
                aria-pressed={hi}
                onClick={() => onSwitchLanguage('hi')}
                className={`min-h-[34px] rounded px-2.5 text-xs font-semibold transition-colors ${
                  hi
                    ? 'bg-sky-600 text-white dark:bg-cyan-400 dark:text-slate-950'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                हिन्दी
              </button>
            </div>

            <button
              type="button"
              onClick={onDismiss}
              aria-label={hi ? 'सेटअप छोड़ें' : 'Skip onboarding setup'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Goal Cards */}
        <div
          role="radiogroup"
          aria-label={hi ? 'सीखने का लक्ष्य' : 'Learning goal'}
          className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {LEARNING_JOURNEYS.map((journey) => {
            const active = selectedGoal === journey.id;
            return (
              <button
                key={journey.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setSelectedGoal(journey.id)}
                className={`flex flex-col items-start rounded-xl border p-4 text-start transition-colors ${
                  active
                    ? 'border-sky-600 bg-sky-50/70 dark:border-cyan-400 dark:bg-cyan-950/35'
                    : 'cs-inset-tile hover:border-sky-400 dark:hover:border-cyan-500/60'
                }`}
              >
                <span className="text-xs font-medium text-sky-700 dark:text-cyan-400">
                  {journey.audienceLabel[language]}
                </span>
                <span className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-50">
                  {journey.title[language]}
                </span>
                <span className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {journey.description[language]}
                </span>
                <span className="mt-2 font-mono-code text-[11px] text-slate-500 dark:text-slate-400">
                  {journey.courseIds.length} {hi ? 'कोर्स' : 'courses'} · ~{journey.estimatedMinutes}{' '}
                  {hi ? 'मिनट' : 'min'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Pace + Primary CTA */}
        <div className="mt-6 flex flex-col gap-4 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {hi ? 'दैनिक लक्ष्य:' : 'Daily pace:'}
            </span>
            <div className="flex gap-1.5" role="group" aria-label={hi ? 'प्रतिदिन पाठ लक्ष्य' : 'Daily lesson target'}>
              {[1, 2, 3].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={dailyPace === n}
                  onClick={() => setDailyPace(n)}
                  className={`min-h-[38px] whitespace-nowrap rounded-md border px-3 text-xs font-semibold transition-colors ${
                    dailyPace === n
                      ? 'border-sky-600 bg-sky-600 text-white dark:border-cyan-400 dark:bg-cyan-400 dark:text-slate-950'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {n} {hi ? 'पाठ / दिन' : n === 1 ? 'lesson / day' : 'lessons / day'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onDismiss}
              className="min-h-[42px] whitespace-nowrap rounded-md px-3 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            >
              {hi ? 'बाद में चुनें' : 'Explore freely first'}
            </button>
            <button
              type="button"
              onClick={() => onComplete(selectedGoal, dailyPace, true)}
              className="cs-btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap px-5 py-2.5 text-sm font-semibold"
            >
              {hi
                ? `मेरा डैशबोर्ड बनाएँ (${activeJourney.title.hi})`
                : `Build My Journey`}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
