import type { ActivityEntry, Language, RegionCode, StoredAppState } from '../types';

export const STORAGE_KEY = 'cybershield_ai_state_v1';

const VALID_REGIONS: RegionCode[] = ['IN', 'US', 'GB', 'EU', 'CA', 'AU', 'SG', 'GLOBAL'];

export const DEFAULT_APP_STATE: StoredAppState = {
  language: 'en',
  locale: 'en',
  region: 'IN',
  theme: 'dark',
  easyReading: false,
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

function detectDefaultLocale(): string {
  if (typeof navigator === 'undefined') return 'en';
  const raw = navigator.language?.toLowerCase() ?? 'en';
  if (raw.startsWith('hi')) return 'hi';
  const base = raw.split('-')[0];
  return base || 'en';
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
    const parsed = JSON.parse(raw) as Partial<StoredAppState>;
    const strArr = (v: unknown) =>
      Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
    const locale = typeof parsed.locale === 'string' && parsed.locale.trim()
      ? parsed.locale.trim().toLowerCase()
      : parsed.language === 'hi'
      ? 'hi'
      : 'en';
    const language: Language = locale === 'hi' || parsed.language === 'hi' && !parsed.locale ? 'hi' : 'en';
    const region: RegionCode =
      parsed.region && VALID_REGIONS.includes(parsed.region) ? parsed.region : 'IN';
    const recentActivities: ActivityEntry[] = Array.isArray(parsed.recentActivities)
      ? parsed.recentActivities
          .filter(
            (a): a is ActivityEntry =>
              Boolean(a) &&
              typeof a.id === 'string' &&
              typeof a.kind === 'string' &&
              typeof a.label === 'string' &&
              typeof a.timestamp === 'string'
          )
          .slice(0, 12)
      : [];

    return {
      language,
      locale,
      region,
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      easyReading: Boolean(parsed.easyReading),
      completedLessons: strArr(parsed.completedLessons),
      quizBestScores:
        parsed.quizBestScores && typeof parsed.quizBestScores === 'object'
          ? parsed.quizBestScores
          : {},
      completedLabs: strArr(parsed.completedLabs),
      privacyChecklistDone: strArr(parsed.privacyChecklistDone),
      websiteChecklistDone: strArr(parsed.websiteChecklistDone),
      incidentStepsDone: strArr(parsed.incidentStepsDone),
      certificates: Array.isArray(parsed.certificates) ? parsed.certificates : [],
      activeDates: strArr(parsed.activeDates),
      masteredFlashcards: strArr(parsed.masteredFlashcards),
      completedChallenges: strArr(parsed.completedChallenges),
      skillSelfAssessment:
        parsed.skillSelfAssessment && typeof parsed.skillSelfAssessment === 'object'
          ? parsed.skillSelfAssessment
          : {},
      recentSearches: strArr(parsed.recentSearches).slice(0, 8),
      recentActivities,
    };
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
