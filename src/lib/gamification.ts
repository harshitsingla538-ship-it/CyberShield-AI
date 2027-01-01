import type { BilingualText, StoredAppState } from '../types';
import { getLocalIsoDate } from './storage';

export interface BadgeDef {
  id: string;
  title: BilingualText;
  description: BilingualText;
  unlocked: boolean;
  progressCurrent: number;
  progressTarget: number;
}

export interface ProgressSnapshot {
  xp: number;
  level: number;
  levelTitle: BilingualText;
  xpIntoLevel: number;
  xpForNextLevel: number;
  streakDays: number;
  safetyScore: number; // transparent educational awareness index (0-100) from real completed items
  badges: BadgeDef[];
}

const LEVELS: { minXp: number; title: BilingualText }[] = [
  { minXp: 0, title: { en: 'Digital Explorer', hi: 'डिजिटल अन्वेषक' } },
  { minXp: 150, title: { en: 'Aware Citizen', hi: 'जागरूक नागरिक' } },
  { minXp: 350, title: { en: 'Scam Spotter', hi: 'ठगी पहचानकर्ता' } },
  { minXp: 650, title: { en: 'Privacy Guardian', hi: 'गोपनीयता रक्षक' } },
  { minXp: 1000, title: { en: 'Cyber Defender', hi: 'साइबर रक्षक' } },
  { minXp: 1500, title: { en: 'Safety Mentor', hi: 'सुरक्षा मार्गदर्शक' } },
];

export function calculateStreakDays(activeDates: string[], todayIso = getLocalIsoDate()): number {
  if (activeDates.length === 0) return 0;
  const uniqueSorted = Array.from(new Set(activeDates)).sort().reverse();
  const today = new Date(`${todayIso}T00:00:00Z`).getTime();
  const latest = new Date(`${uniqueSorted[0]}T00:00:00Z`).getTime();
  const dayMs = 86400000;
  if (Math.round((today - latest) / dayMs) > 1) {
    return 0;
  }
  let streak = 1;
  for (let i = 1; i < uniqueSorted.length; i += 1) {
    const prev = new Date(`${uniqueSorted[i - 1]}T00:00:00Z`).getTime();
    const curr = new Date(`${uniqueSorted[i]}T00:00:00Z`).getTime();
    if (Math.round((prev - curr) / dayMs) === 1) {
      streak += 1;
    } else if (prev !== curr) {
      break;
    }
  }
  return streak;
}

export function calculateProgressSnapshot(
  state: StoredAppState,
  totalLessons: number,
  todayIso = getLocalIsoDate()
): ProgressSnapshot {
  const passedQuizzes = Object.values(state.quizBestScores).filter((s) => s >= 80).length;
  const xp =
    state.completedLessons.length * 40 +
    state.completedLabs.length * 60 +
    passedQuizzes * 100 +
    state.privacyChecklistDone.length * 15 +
    state.websiteChecklistDone.length * 10 +
    state.masteredFlashcards.length * 15 +
    state.completedChallenges.length * 25;

  let levelIdx = 0;
  for (let i = 0; i < LEVELS.length; i += 1) {
    if (xp >= LEVELS[i].minXp) levelIdx = i;
  }
  const currentMin = LEVELS[levelIdx].minXp;
  const nextMin = LEVELS[levelIdx + 1]?.minXp ?? currentMin + 500;
  const streakDays = calculateStreakDays(state.activeDates, todayIso);

  // Transparent awareness score strictly derived from completed checklists, lessons, labs & passed quizzes
  const lessonRatio = totalLessons > 0 ? Math.min(1, state.completedLessons.length / Math.min(12, totalLessons)) : 0;
  const checklistRatio = Math.min(1, (state.privacyChecklistDone.length + state.websiteChecklistDone.length) / 14);
  const labRatio = Math.min(1, state.completedLabs.length / 4);
  const quizRatio = Math.min(1, passedQuizzes / 2);
  const safetyScore = Math.round(lessonRatio * 35 + checklistRatio * 30 + labRatio * 20 + quizRatio * 15);

  const hasAiLesson = state.completedLessons.includes('ai-1') || (state.quizBestScores['ai-cybersecurity'] ?? 0) >= 80;
  const hasScamDefense =
    state.completedLessons.some((id) => id.startsWith('scams-') || id === 'of-1') &&
    (state.completedLabs.includes('inbox-lab') || state.completedLabs.includes('call-lab'));

  const badges: BadgeDef[] = [
    {
      id: 'first-lesson',
      title: { en: 'First Step', hi: 'पहला कदम' },
      description: { en: 'Complete your first Academy lesson.', hi: 'अकादमी का पहला पाठ पूरा करें।' },
      unlocked: state.completedLessons.length >= 1,
      progressCurrent: Math.min(1, state.completedLessons.length),
      progressTarget: 1,
    },
    {
      id: 'five-lessons',
      title: { en: 'Dedicated Learner', hi: 'समर्पित शिक्षार्थी' },
      description: { en: 'Complete 5 Academy lessons.', hi: '5 अकादमी पाठ पूरे करें।' },
      unlocked: state.completedLessons.length >= 5,
      progressCurrent: Math.min(5, state.completedLessons.length),
      progressTarget: 5,
    },
    {
      id: 'first-lab',
      title: { en: 'Lab Practitioner', hi: 'लैब अभ्यासी' },
      description: { en: 'Complete at least one defensive lab.', hi: 'कम से कम एक रक्षात्मक लैब पूरी करें।' },
      unlocked: state.completedLabs.length >= 1,
      progressCurrent: Math.min(1, state.completedLabs.length),
      progressTarget: 1,
    },
    {
      id: 'quiz-ace',
      title: { en: '80%+ Achiever', hi: '80%+ उत्तीर्ण' },
      description: { en: 'Pass any course final assessment with 80% or higher.', hi: 'किसी भी अंतिम मूल्यांकन में 80% या अधिक प्राप्त करें।' },
      unlocked: passedQuizzes >= 1,
      progressCurrent: Math.min(1, passedQuizzes),
      progressTarget: 1,
    },
    {
      id: 'privacy-ready',
      title: { en: 'Privacy Checked', hi: 'गोपनीयता तैयार' },
      description: { en: 'Finish all 8 Privacy Checkup items.', hi: 'गोपनीयता चेकअप के सभी 8 बिंदु पूरे करें।' },
      unlocked: state.privacyChecklistDone.length >= 8,
      progressCurrent: Math.min(8, state.privacyChecklistDone.length),
      progressTarget: 8,
    },
    {
      id: 'scam-spotter',
      title: { en: 'Scam Spotter', hi: 'ठगी पहचानकर्ता' },
      description: { en: 'Complete a scam lesson and a phishing/call lab.', hi: 'ठगी पाठ और फ़िशिंग/कॉल लैब पूरा करें।' },
      unlocked: hasScamDefense,
      progressCurrent:
        (state.completedLessons.some((id) => id.startsWith('scams-') || id === 'of-1') ? 1 : 0) +
        (state.completedLabs.includes('inbox-lab') || state.completedLabs.includes('call-lab') ? 1 : 0),
      progressTarget: 2,
    },
    {
      id: 'deepfake-aware',
      title: { en: 'Deepfake Aware', hi: 'डीपफेक जागरूक' },
      description: { en: 'Complete the AI & Cybersecurity awareness module.', hi: 'AI एवं साइबर सुरक्षा जागरूकता मॉड्यूल पूरा करें।' },
      unlocked: hasAiLesson,
      progressCurrent: hasAiLesson ? 1 : 0,
      progressTarget: 1,
    },
    {
      id: 'streak-3',
      title: { en: '3-Day Habit', hi: '3-दिन की आदत' },
      description: { en: 'Stay active for 3 consecutive days.', hi: 'लगातार 3 दिन सक्रिय रहें।' },
      unlocked: streakDays >= 3,
      progressCurrent: Math.min(3, streakDays),
      progressTarget: 3,
    },
    {
      id: 'playbook-ready',
      title: { en: 'Incident Ready', hi: 'प्रतिक्रिया तैयार' },
      description: { en: 'Check off 5 incident response playbook steps.', hi: 'घटना प्रतिक्रिया प्लेबुक के 5 कदम पूरे करें।' },
      unlocked: state.incidentStepsDone.length >= 5,
      progressCurrent: Math.min(5, state.incidentStepsDone.length),
      progressTarget: 5,
    },
    {
      id: 'cert-holder',
      title: { en: 'Certified Learner', hi: 'प्रमाणित शिक्षार्थी' },
      description: { en: 'Generate an independent CyberShield AI certificate.', hi: 'एक स्वतंत्र CyberShield AI प्रमाण पत्र प्राप्त करें।' },
      unlocked: state.certificates.length >= 1,
      progressCurrent: Math.min(1, state.certificates.length),
      progressTarget: 1,
    },
  ];

  return {
    xp,
    level: levelIdx + 1,
    levelTitle: LEVELS[levelIdx].title,
    xpIntoLevel: xp - currentMin,
    xpForNextLevel: nextMin - currentMin,
    streakDays,
    safetyScore,
    badges,
  };
}

export function buildProgressReportText(state: StoredAppState, snapshot: ProgressSnapshot, lang: 'en' | 'hi'): string {
  const dateStr = getLocalIsoDate();
  const unlockedCount = snapshot.badges.filter((b) => b.unlocked).length;
  if (lang === 'hi') {
    return [
      'CyberShield AI — व्यक्तिगत सीखने की प्रगति रिपोर्ट',
      `दिनांक: ${dateStr}`,
      `चयनित लक्ष्य: ${state.learningGoal ?? 'अभी चयनित नहीं'}`,
      `स्तर: ${snapshot.level} (${snapshot.levelTitle.hi})`,
      `कुल XP: ${snapshot.xp}`,
      `लगातार सक्रिय दिन (Streak): ${snapshot.streakDays}`,
      `पूर्ण पाठ: ${state.completedLessons.length}`,
      `पूर्ण लैब: ${state.completedLabs.length}`,
      `अर्जित बैज: ${unlockedCount}/${snapshot.badges.length}`,
      `अर्जित प्रमाण पत्र: ${state.certificates.length}`,
      `व्यक्तिगत जागरूकता सूचकांक: ${snapshot.safetyScore}/100 (केवल पूर्ण किए गए कार्यों पर आधारित)`,
      '',
      'नोट: यह रिपोर्ट केवल आपके स्थानीय ब्राउज़र में सहेजे गए डेटा से तैयार की गई है।',
    ].join('\n');
  }
  return [
    'CyberShield AI — Personal Learning Progress Report',
    `Date: ${dateStr}`,
    `Learning Goal: ${state.learningGoal ?? 'Not selected yet'}`,
    `Level: ${snapshot.level} (${snapshot.levelTitle.en})`,
    `Total XP: ${snapshot.xp}`,
    `Active Streak: ${snapshot.streakDays} day(s)`,
    `Completed Lessons: ${state.completedLessons.length}`,
    `Completed Labs: ${state.completedLabs.length}`,
    `Badges Unlocked: ${unlockedCount}/${snapshot.badges.length}`,
    `Local Certificates Issued: ${state.certificates.length}`,
    `Personal Awareness Index: ${snapshot.safetyScore}/100 (derived solely from completed items)`,
    '',
    'Note: Generated locally from your browser storage. No personal data leaves your device.',
  ].join('\n');
}
