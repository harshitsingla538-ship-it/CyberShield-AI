import type {
  ActivityEntry,
  IssuedCertificate,
  Language,
  LearningGoal,
  RegionCode,
  StoredAppState,
} from '../types';
import { SUPPORTED_LANGUAGES } from './i18n';

export const STORAGE_KEY = 'cybershield_ai_state_v1';

const VALID_REGIONS: RegionCode[] = ['IN', 'US', 'GB', 'EU', 'CA', 'AU', 'SG', 'GLOBAL'];
const VALID_GOALS: LearningGoal[] = ['everyday', 'student', 'family', 'builder'];
const VALID_ACTIVITY_KINDS: ActivityEntry['kind'][] = [
  'lesson',
  'quiz',
  'lab',
  'challenge',
  'flashcard',
  'certificate',
  'report-draft',
];
const SUPPORTED_LOCALE_CODES = new Set(SUPPORTED_LANGUAGES.map((l) => l.code));

export function getLocalIsoDate(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const DEFAULT_APP_STATE: StoredAppState = {
  language: 'en',
  locale: 'en',
  region: 'IN',
  theme: 'dark',
  easyReading: false,
  onboardingCompleted: false,
  learningGoal: null,
  dailyGoalLessons: 1,
  completedLessons: [],
  quizBestScores: {},
  completedLabs: [],
  privacyChecklistDone: [],
  websiteChecklistDone: [],
  incidentStepsDone: [],
  certificates: [],
  activeDates: [],
  masteredFlashcards: [],
  completedChallenges: [],
  skillSelfAssessment: {},
  recentSearches: [],
  recentActivities: [],
};

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
}

function sanitizeScoreRecord(v: unknown): Record<string, number> {
  if (!isPlainObject(v)) return {};
  const result: Record<string, number> = {};
  for (const [key, val] of Object.entries(v)) {
    if (key.length > 0 && key.length <= 80 && typeof val === 'number' && Number.isFinite(val)) {
      result[key] = Math.max(0, Math.min(100, Math.round(val)));
    }
  }
  return result;
}

function sanitizeCertificates(v: unknown): IssuedCertificate[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((item): item is IssuedCertificate => {
      if (!isPlainObject(item)) return false;
      return (
        typeof item.id === 'string' &&
        item.id.length > 0 &&
        item.id.length <= 64 &&
        typeof item.courseId === 'string' &&
        item.courseId.length > 0 &&
        typeof item.courseTitleEn === 'string' &&
        typeof item.courseTitleHi === 'string' &&
        typeof item.learnerName === 'string' &&
        typeof item.scorePercent === 'number' &&
        Number.isFinite(item.scorePercent) &&
        item.scorePercent >= 0 &&
        item.scorePercent <= 100 &&
        typeof item.issuedAt === 'string'
      );
    })
    .slice(0, 50);
}

function detectDefaultLocale(): string {
  if (typeof navigator === 'undefined') return 'en';
  const raw = navigator.language?.toLowerCase() ?? 'en';
  if (raw.startsWith('hi')) return 'hi';
  const base = raw.split('-')[0];
  return base && SUPPORTED_LOCALE_CODES.has(base) ? base : 'en';
}

export function hydrateAppState(parsed: unknown): StoredAppState {
  if (!isPlainObject(parsed)) {
    return DEFAULT_APP_STATE;
  }
  const strArr = (v: unknown) =>
    Array.isArray(v)
      ? Array.from(new Set(v.filter((x): x is string => typeof x === 'string' && x.length > 0 && x.length <= 120)))
      : [];

  const rawLocale =
    typeof parsed.locale === 'string' && parsed.locale.trim()
      ? parsed.locale.trim().toLowerCase()
      : parsed.language === 'hi'
      ? 'hi'
      : 'en';
  const locale = SUPPORTED_LOCALE_CODES.has(rawLocale) ? rawLocale : 'en';
  const language: Language =
    locale === 'hi' || (parsed.language === 'hi' && !parsed.locale) ? 'hi' : 'en';
  const region: RegionCode =
    typeof parsed.region === 'string' && VALID_REGIONS.includes(parsed.region as RegionCode)
      ? (parsed.region as RegionCode)
      : 'IN';
  const learningGoal: LearningGoal | null =
    typeof parsed.learningGoal === 'string' && VALID_GOALS.includes(parsed.learningGoal as LearningGoal)
      ? (parsed.learningGoal as LearningGoal)
      : null;
  const rawDailyGoal = parsed.dailyGoalLessons;
  const dailyGoalLessons =
    typeof rawDailyGoal === 'number' && Number.isFinite(rawDailyGoal)
      ? Math.max(1, Math.min(5, Math.round(rawDailyGoal)))
      : 1;

  const recentActivities: ActivityEntry[] = Array.isArray(parsed.recentActivities)
    ? parsed.recentActivities
        .filter((a): a is ActivityEntry => {
          if (!isPlainObject(a)) return false;
          return (
            typeof a.id === 'string' &&
            typeof a.kind === 'string' &&
            VALID_ACTIVITY_KINDS.includes(a.kind as ActivityEntry['kind']) &&
            typeof a.label === 'string' &&
            a.label.length <= 200 &&
            typeof a.timestamp === 'string'
          );
        })
        .slice(0, 16)
    : [];

  const completedLessons = strArr(parsed.completedLessons);

  return {
    language,
    locale,
    region,
    theme: parsed.theme === 'light' ? 'light' : 'dark',
    easyReading: Boolean(parsed.easyReading),
    onboardingCompleted:
      typeof parsed.onboardingCompleted === 'boolean'
        ? parsed.onboardingCompleted
        : completedLessons.length > 0,
    learningGoal,
    dailyGoalLessons,
    completedLessons,
    quizBestScores: sanitizeScoreRecord(parsed.quizBestScores),
    completedLabs: strArr(parsed.completedLabs),
    privacyChecklistDone: strArr(parsed.privacyChecklistDone),
    websiteChecklistDone: strArr(parsed.websiteChecklistDone),
    incidentStepsDone: strArr(parsed.incidentStepsDone),
    certificates: sanitizeCertificates(parsed.certificates),
    activeDates: strArr(parsed.activeDates).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)),
    masteredFlashcards: strArr(parsed.masteredFlashcards),
    completedChallenges: strArr(parsed.completedChallenges),
    skillSelfAssessment: sanitizeScoreRecord(parsed.skillSelfAssessment),
    recentSearches: strArr(parsed.recentSearches).slice(0, 8),
    recentActivities,
  };
}

export function loadAppState(): StoredAppState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return DEFAULT_APP_STATE;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const detected = detectDefaultLocale();
      const coreLang: Language = detected === 'hi' ? 'hi' : 'en';
      return { ...DEFAULT_APP_STATE, language: coreLang, locale: detected };
    }
    return hydrateAppState(JSON.parse(raw));
  } catch {
    return DEFAULT_APP_STATE;
  }
}

export function saveAppState(state: StoredAppState): boolean {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearAllAppData(): boolean {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

export function getStoredSizeBytes(): number {
  if (typeof window === 'undefined' || !window.localStorage) {
    return 0;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) ?? '';
    return new Blob([raw]).size;
  } catch {
    return 0;
  }
}
