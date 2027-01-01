import { COURSES } from '../data/courses';
import type {
  BilingualText,
  Course,
  LearningGoal,
  QuizQuestion,
  StoredAppState,
} from '../types';
import { CERTIFICATE_PASS_THRESHOLD } from './academyLogic';

export interface JourneyDefinition {
  id: LearningGoal;
  title: BilingualText;
  audienceLabel: BilingualText;
  description: BilingualText;
  estimatedMinutes: number;
  courseIds: string[];
  recommendedLabId: string;
}

export interface CompetencyDomain {
  id:
    | 'phishing'
    | 'online-scams'
    | 'passwords'
    | 'social-engineering'
    | 'digital-privacy'
    | 'safe-browsing'
    | 'account-protection'
    | 'ai-deepfakes';
  title: BilingualText;
  description: BilingualText;
  courseIds: string[];
  checklistIds?: string[];
  labIds?: string[];
  primaryCourseId: string;
}

export interface CompetencyProgress {
  domain: CompetencyDomain;
  percent: number;
  completedUnits: number;
  totalUnits: number;
  status: 'mastered' | 'in-progress' | 'not-started';
}

export interface NextRecommendedAction {
  kind: 'lesson' | 'quiz' | 'lab' | 'complete';
  courseId?: string;
  courseTitle: BilingualText;
  lessonId?: string;
  lessonIndex?: number;
  itemTitle: BilingualText;
  durationMinutes?: number;
  reason: BilingualText;
}

export interface JourneyProgressSummary {
  journey: JourneyDefinition;
  completedLessons: number;
  totalLessons: number;
  passedQuizzes: number;
  totalCourses: number;
  percent: number;
  courses: {
    course: Course;
    completedLessons: number;
    totalLessons: number;
    bestScore: number;
    passed: boolean;
    nextLessonId?: string;
  }[];
  nextAction: NextRecommendedAction;
}

export interface QuizFeedbackSummary {
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  passed: boolean;
  headline: BilingualText;
  guidance: BilingualText;
  missedQuestions: {
    id: string;
    index: number;
    question: BilingualText;
    chosenOption: BilingualText | null;
    correctOption: BilingualText;
    explanation: BilingualText;
  }[];
  recommendedLessonIndex: number | null;
}

export const LEARNING_JOURNEYS: JourneyDefinition[] = [
  {
    id: 'everyday',
    title: { en: 'Everyday Digital Safety', hi: 'दैनिक डिजिटल सुरक्षा' },
    audienceLabel: { en: 'Everyday Citizen', hi: 'सामान्य नागरिक' },
    description: {
      en: 'Build calm, practical habits to spot fake calls, phishing texts, UPI QR traps, and account takeovers.',
      hi: 'नकली कॉल, फ़िशिंग संदेश, UPI QR जाल और खाता हैक से बचने की सरल, व्यावहारिक आदतें सीखें।',
    },
    estimatedMinutes: 45,
    courseIds: ['foundations', 'scams', 'online-fraud-prevention', 'privacy', 'ai-cybersecurity'],
    recommendedLabId: 'inbox-lab',
  },
  {
    id: 'student',
    title: { en: 'Student & Career Foundation', hi: 'छात्र एवं करियर आधार' },
    audienceLabel: { en: 'Student / Beginner', hi: 'छात्र / शुरुआती' },
    description: {
      en: 'Move systematically from core browsing hygiene to defense concepts and realistic cybersecurity career paths.',
      hi: 'सुरक्षित ब्राउज़िंग से शुरू करके रक्षात्मक सुरक्षा अवधारणाओं और साइबर सुरक्षा करियर मार्गों तक क्रमबद्ध रूप से बढ़ें।',
    },
    estimatedMinutes: 70,
    courseIds: ['foundations', 'safe-browsing', 'social-engineering', 'defense', 'cybersecurity-careers'],
    recommendedLabId: 'url-lab',
  },
  {
    id: 'family',
    title: { en: 'Family & Senior Protection', hi: 'परिवार एवं वरिष्ठ जन सुरक्षा' },
    audienceLabel: { en: 'Family Protector', hi: 'परिवार रक्षक' },
    description: {
      en: 'Help parents, kids, and seniors stay safe from digital arrest scares, cloned voices, and risky mobile apps.',
      hi: 'माता-पिता, बच्चों और वरिष्ठ सदस्यों को डिजिटल अरेस्ट धमकी, नकली आवाज़ और संदिग्ध मोबाइल ऐप से बचाएँ।',
    },
    estimatedMinutes: 40,
    courseIds: ['scams', 'social-engineering', 'mobile-security', 'digital-privacy', 'ai-cybersecurity'],
    recommendedLabId: 'call-lab',
  },
  {
    id: 'builder',
    title: { en: 'Developer & Team Defense', hi: 'डेवलपर एवं टीम सुरक्षा' },
    audienceLabel: { en: 'Developer / Builder', hi: 'डेवलपर / निर्माता' },
    description: {
      en: 'Strengthen web apps, networks, cloud storage, and incident readiness with practical defensive principles.',
      hi: 'व्यावहारिक रक्षात्मक सिद्धांतों से वेब ऐप, नेटवर्क, क्लाउड स्टोरेज और घटना प्रतिक्रिया तैयारी मज़बूत करें।',
    },
    estimatedMinutes: 65,
    courseIds: ['web-security', 'network-security', 'cloud-security', 'digital-forensics', 'defense'],
    recommendedLabId: 'incident-lab',
  },
];

export const COMPETENCY_DOMAINS: CompetencyDomain[] = [
  {
    id: 'phishing',
    title: { en: 'Phishing Awareness', hi: 'फ़िशिंग जागरूकता' },
    description: {
      en: 'Identify fake links, urgent alerts, and spoofed sender domains.',
      hi: 'नकली लिंक, जल्दबाज़ी भरे संदेश और फ़र्ज़ी डोमेन पहचानें।',
    },
    courseIds: ['scams'],
    labIds: ['inbox-lab', 'url-lab'],
    primaryCourseId: 'scams',
  },
  {
    id: 'online-scams',
    title: { en: 'Online Scam Prevention', hi: 'ऑनलाइन ठगी रोकथाम' },
    description: {
      en: 'Spot UPI QR traps, task scams, fake refunds, and reporting steps.',
      hi: 'UPI QR जाल, टास्क ठगी, नकली रिफ़ंड और रिपोर्टिंग कदम समझें।',
    },
    courseIds: ['online-fraud-prevention', 'scams'],
    labIds: ['call-lab'],
    primaryCourseId: 'online-fraud-prevention',
  },
  {
    id: 'passwords',
    title: { en: 'Password Security', hi: 'पासवर्ड सुरक्षा' },
    description: {
      en: 'Use unique passphrases, password managers, and safer lock codes.',
      hi: 'अनोखे पासफ़्रेज़, पासवर्ड मैनेजर और सुरक्षित स्क्रीन लॉक अपनाएँ।',
    },
    courseIds: ['privacy'],
    checklistIds: ['p1', 'p2'],
    primaryCourseId: 'privacy',
  },
  {
    id: 'social-engineering',
    title: { en: 'Social Engineering', hi: 'सोशल इंजीनियरिंग' },
    description: {
      en: 'Resist urgency, fear, authority impersonation, and manipulation tactics.',
      hi: 'डर, जल्दबाज़ी, नकली अधिकारी और मानसिक दबाव की चालों से बचें।',
    },
    courseIds: ['social-engineering'],
    labIds: ['call-lab'],
    primaryCourseId: 'social-engineering',
  },
  {
    id: 'digital-privacy',
    title: { en: 'Digital Privacy', hi: 'डिजिटल गोपनीयता' },
    description: {
      en: 'Minimize personal data exposure, tracking, and risky app permissions.',
      hi: 'व्यक्तिगत डेटा जोखिम, ट्रैकिंग और अनावश्यक ऐप अनुमतियाँ सीमित करें।',
    },
    courseIds: ['digital-privacy', 'mobile-security'],
    checklistIds: ['p3', 'p4', 'p5', 'p6'],
    primaryCourseId: 'digital-privacy',
  },
  {
    id: 'safe-browsing',
    title: { en: 'Safe Browsing', hi: 'सुरक्षित ब्राउज़िंग' },
    description: {
      en: 'Understand HTTPS limits, downloads, public Wi-Fi risks, and safe links.',
      hi: 'HTTPS की सीमाएँ, डाउनलोड सुरक्षा, पब्लिक Wi-Fi और सुरक्षित लिंक समझें।',
    },
    courseIds: ['safe-browsing', 'foundations'],
    primaryCourseId: 'safe-browsing',
  },
  {
    id: 'account-protection',
    title: { en: 'Account Protection', hi: 'खाता सुरक्षा' },
    description: {
      en: 'Enable 2FA/passkeys, review logged-in devices, and prepare backups.',
      hi: '2FA/पासकी चालू करें, लॉग-इन डिवाइस जाँचें और बैकअप रखें।',
    },
    courseIds: ['privacy', 'mobile-security'],
    checklistIds: ['p7', 'p8'],
    primaryCourseId: 'privacy',
  },
  {
    id: 'ai-deepfakes',
    title: { en: 'AI Scams & Deepfakes', hi: 'AI ठगी व डीपफेक' },
    description: {
      en: 'Verify synthetic voice notes, AI phishing messages, and cloned videos.',
      hi: 'नकली आवाज़, AI फ़िशिंग संदेश और डीपफेक वीडियो की स्वतंत्र पुष्टि करें।',
    },
    courseIds: ['ai-cybersecurity'],
    primaryCourseId: 'ai-cybersecurity',
  },
];

export function getJourneyDefinition(goal: LearningGoal | null | undefined): JourneyDefinition {
  return LEARNING_JOURNEYS.find((j) => j.id === goal) ?? LEARNING_JOURNEYS[0];
}

export function calculateCompetencyProgress(
  state: StoredAppState,
  courses: Course[] = COURSES
): CompetencyProgress[] {
  const courseMap = new Map(courses.map((c) => [c.id, c]));
  const completedSet = new Set(state.completedLessons);
  const labSet = new Set(state.completedLabs);
  const checklistSet = new Set(state.privacyChecklistDone);

  return COMPETENCY_DOMAINS.map((domain) => {
    let totalUnits = 0;
    let completedUnits = 0;

    for (const cid of domain.courseIds) {
      const course = courseMap.get(cid);
      if (!course) continue;
      totalUnits += course.lessons.length + 1; // lessons + passing final quiz
      completedUnits += course.lessons.filter((l) => completedSet.has(l.id)).length;
      if ((state.quizBestScores[cid] ?? 0) >= CERTIFICATE_PASS_THRESHOLD) {
        completedUnits += 1;
      }
    }

    if (domain.labIds) {
      totalUnits += domain.labIds.length;
      completedUnits += domain.labIds.filter((lid) => labSet.has(lid)).length;
    }

    if (domain.checklistIds) {
      totalUnits += domain.checklistIds.length;
      completedUnits += domain.checklistIds.filter((pid) => checklistSet.has(pid)).length;
    }

    const percent = totalUnits > 0 ? Math.min(100, Math.round((completedUnits / totalUnits) * 100)) : 0;
    const status: CompetencyProgress['status'] =
      percent >= 80 ? 'mastered' : percent > 0 ? 'in-progress' : 'not-started';

    return { domain, percent, completedUnits, totalUnits, status };
  });
}

export function calculateJourneyProgress(
  goal: LearningGoal | null | undefined,
  state: StoredAppState,
  courses: Course[] = COURSES
): JourneyProgressSummary {
  const journey = getJourneyDefinition(goal);
  const courseMap = new Map(courses.map((c) => [c.id, c]));
  const completedSet = new Set(state.completedLessons);

  const trackedCourses = journey.courseIds
    .map((id) => courseMap.get(id))
    .filter((c): c is Course => Boolean(c));

  let totalLessons = 0;
  let completedLessons = 0;
  let passedQuizzes = 0;
  let nextAction: NextRecommendedAction | null = null;

  const courseRows = trackedCourses.map((course) => {
    const done = course.lessons.filter((l) => completedSet.has(l.id)).length;
    const bestScore = state.quizBestScores[course.id] ?? 0;
    const passed = bestScore >= CERTIFICATE_PASS_THRESHOLD;
    const nextLessonIdx = course.lessons.findIndex((l) => !completedSet.has(l.id));
    const nextLesson = nextLessonIdx >= 0 ? course.lessons[nextLessonIdx] : undefined;

    totalLessons += course.lessons.length;
    completedLessons += done;
    if (passed) passedQuizzes += 1;

    if (!nextAction && nextLesson) {
      nextAction = {
        kind: 'lesson',
        courseId: course.id,
        courseTitle: course.title,
        lessonId: nextLesson.id,
        lessonIndex: nextLessonIdx,
        itemTitle: nextLesson.title,
        durationMinutes: nextLesson.durationMinutes,
        reason: {
          en: `Next step in your ${journey.title.en} journey.`,
          hi: `आपकी '${journey.title.hi}' यात्रा का अगला कदम।`,
        },
      };
    } else if (!nextAction && !passed) {
      nextAction = {
        kind: 'quiz',
        courseId: course.id,
        courseTitle: course.title,
        itemTitle: {
          en: `Final Assessment (${CERTIFICATE_PASS_THRESHOLD}% to pass)`,
          hi: `अंतिम मूल्यांकन (${CERTIFICATE_PASS_THRESHOLD}% लक्ष्य)`,
        },
        reason: {
          en: 'All lessons in this course are done—verify mastery to unlock the certificate.',
          hi: 'इस कोर्स के सभी पाठ पूरे हो गए हैं—प्रमाण पत्र के लिए मूल्यांकन दें।',
        },
      };
    }

    return {
      course,
      completedLessons: done,
      totalLessons: course.lessons.length,
      bestScore,
      passed,
      nextLessonId: nextLesson?.id,
    };
  });

  if (!nextAction && !state.completedLabs.includes(journey.recommendedLabId)) {
    nextAction = {
      kind: 'lab',
      courseTitle: journey.title,
      itemTitle: {
        en: 'Practice a matching defensive lab',
        hi: 'संबंधित रक्षात्मक लैब का अभ्यास करें',
      },
      reason: {
        en: 'Reinforce what you learned through a safe, fictional hands-on scenario.',
        hi: 'एक सुरक्षित काल्पनिक अभ्यास द्वारा सीखी गई बातों को पक्का करें।',
      },
    };
  }

  if (!nextAction) {
    nextAction = {
      kind: 'complete',
      courseTitle: journey.title,
      itemTitle: {
        en: 'Journey Complete — Explore More Courses',
        hi: 'यात्रा पूर्ण — अन्य कोर्स देखें',
      },
      reason: {
        en: 'You completed every lesson, quiz, and recommended lab in this journey.',
        hi: 'आपने इस यात्रा के सभी पाठ, मूल्यांकन और अनुशंसित लैब पूरे कर लिए हैं।',
      },
    };
  }

  const totalUnits = totalLessons + trackedCourses.length;
  const completedUnits = completedLessons + passedQuizzes;
  const percent = totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0;

  return {
    journey,
    completedLessons,
    totalLessons,
    passedQuizzes,
    totalCourses: trackedCourses.length,
    percent,
    courses: courseRows,
    nextAction,
  };
}

export function buildQuizFeedbackSummary(
  questions: QuizQuestion[],
  selectedIndices: Record<string, number>,
  lessonCount: number
): QuizFeedbackSummary {
  const totalQuestions = questions.length;
  if (totalQuestions === 0) {
    return {
      totalQuestions: 0,
      correctCount: 0,
      scorePercent: 0,
      passed: false,
      headline: { en: 'No questions available', hi: 'कोई प्रश्न उपलब्ध नहीं' },
      guidance: { en: '', hi: '' },
      missedQuestions: [],
      recommendedLessonIndex: null,
    };
  }

  let correctCount = 0;
  const missedQuestions: QuizFeedbackSummary['missedQuestions'] = [];

  questions.forEach((q, idx) => {
    const chosenIdx = selectedIndices[q.id];
    if (chosenIdx === q.correctIndex) {
      correctCount += 1;
    } else {
      missedQuestions.push({
        id: q.id,
        index: idx + 1,
        question: q.question,
        chosenOption: typeof chosenIdx === 'number' && q.options[chosenIdx] ? q.options[chosenIdx] : null,
        correctOption: q.options[q.correctIndex],
        explanation: q.explanation,
      });
    }
  });

  const scorePercent = Math.round((correctCount / totalQuestions) * 100);
  const passed = scorePercent >= CERTIFICATE_PASS_THRESHOLD;

  let headline: BilingualText;
  let guidance: BilingualText;
  if (scorePercent === 100) {
    headline = { en: 'Excellent — Every answer is spot on', hi: 'उत्कृष्ट — सभी उत्तर बिल्कुल सही हैं' };
    guidance = {
      en: 'You demonstrated strong recognition across all concepts in this module. Your certificate is ready once all lessons are checked off.',
      hi: 'आपने इस मॉड्यूल की सभी अवधारणाओं पर मज़बूत समझ दिखाई है। सभी पाठ पूर्ण होते ही आपका प्रमाण पत्र तैयार है।',
    };
  } else if (passed) {
    headline = { en: 'Passed — Ready for the next step', hi: 'उत्तीर्ण — अगले कदम के लिए तैयार' };
    guidance = {
      en: 'Review the brief explanation for any missed item below so you stay sharp against subtle real-world tricks.',
      hi: 'नीचे दिए गए छूटे हुए प्रश्नों की व्याख्या एक बार अवश्य पढ़ें ताकि वास्तविक जीवन में कोई चूक न हो।',
    };
  } else if (scorePercent >= 50) {
    headline = { en: 'Almost there — Review missed concepts', hi: 'काफ़ी क़रीब — छूटे हुए विषय दोहराएँ' };
    guidance = {
      en: 'Read the explanations for the missed questions below, revisit the suggested lesson, and retry when ready.',
      hi: 'नीचे गलत हुए प्रश्नों की व्याख्या पढ़ें, सुझाए गए पाठ को दोहराएँ और फिर प्रयास करें।',
    };
  } else {
    headline = { en: 'Good practice run — Revisit the core lesson', hi: 'अच्छा अभ्यास — मुख्य पाठ फिर से देखें' };
    guidance = {
      en: 'Take a calm look at each explanation below and re-read the course lesson before taking the assessment again.',
      hi: 'नीचे प्रत्येक व्याख्या को आराम से समझें और मूल्यांकन दोबारा देने से पहले पाठ एक बार फिर पढ़ें।',
    };
  }

  const recommendedLessonIndex =
    missedQuestions.length > 0 && lessonCount > 0
      ? (missedQuestions[0].index - 1) % lessonCount
      : null;

  return {
    totalQuestions,
    correctCount,
    scorePercent,
    passed,
    headline,
    guidance,
    missedQuestions,
    recommendedLessonIndex,
  };
}
