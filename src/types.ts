export type Language = 'en' | 'hi';

export type RegionCode = 'IN' | 'US' | 'GB' | 'EU' | 'CA' | 'AU' | 'SG' | 'GLOBAL';

export type ThemeMode = 'dark' | 'light';

export type AppView =
  | 'home'
  | 'tools'
  | 'workbench'
  | 'academy'
  | 'labs'
  | 'scams'
  | 'report'
  | 'global'
  | 'solutions'
  | 'tutor'
  | 'dashboard'
  | 'hub'
  | 'careers'
  | 'certificates'
  | 'articles'
  | 'privacy'
  | 'about'
  | 'terms'
  | 'disclaimer'
  | 'accessibility'
  | 'security-policy'
  | 'sources'
  | 'changelog'
  | 'contact'
  | 'faq'
  | 'not-found';

export type ToolId =
  | 'url'
  | 'phishing'
  | 'password'
  | 'website'
  | 'privacy-checkup'
  | 'browser'
  | 'deepfake'
  | 'scam-explainer';

export interface BilingualText {
  en: string;
  hi: string;
}

export interface QuizQuestion {
  id: string;
  question: BilingualText;
  options: BilingualText[];
  correctIndex: number;
  explanation: BilingualText;
}

export interface Lesson {
  id: string;
  title: BilingualText;
  durationMinutes: number;
  summary: BilingualText;
  keyTakeaways: BilingualText[];
  bodyParagraphs: BilingualText[];
  exampleBox?: {
    label: BilingualText;
    content: BilingualText;
  };
  miniCheck: {
    question: BilingualText;
    options: BilingualText[];
    correctIndex: number;
    explanation: BilingualText;
  };
}

export interface Course {
  id: string;
  slug: string;
  category: 'foundations' | 'scams' | 'privacy' | 'defense' | 'careers';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  title: BilingualText;
  description: BilingualText;
  outcomes: BilingualText[];
  lessons: Lesson[];
  finalQuiz: QuizQuestion[];
}

export interface IssuedCertificate {
  id: string;
  courseId: string;
  courseTitleEn: string;
  courseTitleHi: string;
  learnerName: string;
  scorePercent: number;
  issuedAt: string;
}

export interface ActivityEntry {
  id: string;
  kind: 'lesson' | 'quiz' | 'lab' | 'challenge' | 'flashcard' | 'certificate' | 'report-draft';
  label: string;
  timestamp: string;
}

export type LearningGoal = 'everyday' | 'student' | 'family' | 'builder';

export interface StoredAppState {
  language: Language;
  locale: string;
  region: RegionCode;
  theme: ThemeMode;
  easyReading: boolean;
  onboardingCompleted: boolean;
  learningGoal: LearningGoal | null;
  dailyGoalLessons: number;
  completedLessons: string[];
  quizBestScores: Record<string, number>;
  completedLabs: string[];
  privacyChecklistDone: string[];
  websiteChecklistDone: string[];
  incidentStepsDone: string[];
  certificates: IssuedCertificate[];
  activeDates: string[];
  masteredFlashcards: string[];
  completedChallenges: string[];
  skillSelfAssessment: Record<string, number>;
  recentSearches: string[];
  recentActivities: ActivityEntry[];
}
