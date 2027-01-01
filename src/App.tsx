import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { HomeView } from './components/HomeView';
import { LanguagePickerModal } from './components/LanguagePickerModal';
import { Navbar } from './components/Navbar';
import { COURSES } from './data/courses';
import { getLanguageMeta, resolveContentLanguage } from './lib/i18n';
import {
  clearAllAppData,
  DEFAULT_APP_STATE,
  getLocalIsoDate,
  loadAppState,
  saveAppState,
} from './lib/storage';
import type {
  ActivityEntry,
  AppView,
  IssuedCertificate,
  LearningGoal,
  RegionCode,
  StoredAppState,
  ToolId,
} from './types';

// Lazy-loaded feature views for faster initial load on older Android phones
const AmbientCyberField3D = lazy(() =>
  import('./components/AmbientCyberField3D').then((m) => ({ default: m.AmbientCyberField3D }))
);
const AcademyView = lazy(() => import('./components/AcademyView').then((m) => ({ default: m.AcademyView })));
const DashboardView = lazy(() => import('./components/DashboardView').then((m) => ({ default: m.DashboardView })));
const GlobalAwarenessView = lazy(() => import('./components/GlobalAwarenessView').then((m) => ({ default: m.GlobalAwarenessView })));
const InfoPagesView = lazy(() => import('./components/InfoPagesView').then((m) => ({ default: m.InfoPagesView })));
const LabsView = lazy(() => import('./components/LabsView').then((m) => ({ default: m.LabsView })));
const LearningHubView = lazy(() => import('./components/LearningHubView').then((m) => ({ default: m.LearningHubView })));
const ScamReportCenter = lazy(() => import('./components/ScamReportCenter').then((m) => ({ default: m.ScamReportCenter })));
const ScamsView = lazy(() => import('./components/ScamsView').then((m) => ({ default: m.ScamsView })));
const SecurityWorkbenchView = lazy(() => import('./components/SecurityWorkbenchView').then((m) => ({ default: m.SecurityWorkbenchView })));
const SolutionsView = lazy(() => import('./components/SolutionsView').then((m) => ({ default: m.SolutionsView })));
const ToolsView = lazy(() => import('./components/ToolsView').then((m) => ({ default: m.ToolsView })));
const ArticlesView = lazy(() => import('./components/SecondaryViews').then((m) => ({ default: m.ArticlesView })));
const CareersView = lazy(() => import('./components/SecondaryViews').then((m) => ({ default: m.CareersView })));
const CertificatesView = lazy(() => import('./components/SecondaryViews').then((m) => ({ default: m.CertificatesView })));
const PrivacyView = lazy(() => import('./components/SecondaryViews').then((m) => ({ default: m.PrivacyView })));
const TutorView = lazy(() => import('./components/SecondaryViews').then((m) => ({ default: m.TutorView })));

const VALID_VIEWS: AppView[] = [
  'home',
  'tools',
  'workbench',
  'academy',
  'labs',
  'scams',
  'report',
  'global',
  'solutions',
  'tutor',
  'careers',
  'certificates',
  'articles',
  'privacy',
  'dashboard',
  'hub',
  'about',
  'terms',
  'disclaimer',
  'accessibility',
  'security-policy',
  'sources',
  'changelog',
  'contact',
  'faq',
  'not-found',
];

const INFO_VIEWS: AppView[] = [
  'about',
  'terms',
  'disclaimer',
  'accessibility',
  'security-policy',
  'sources',
  'changelog',
  'contact',
  'faq',
  'not-found',
];

const VALID_TOOLS: ToolId[] = [
  'url',
  'phishing',
  'password',
  'website',
  'privacy-checkup',
  'browser',
  'deepfake',
  'scam-explainer',
];

const VIEW_TITLES: Record<AppView, { en: string; hi: string }> = {
  home: {
    en: 'CyberShield AI – Learn. Practice. Protect.',
    hi: 'CyberShield AI – सीखें। अभ्यास करें। सुरक्षित रहें।',
  },
  tools: {
    en: 'Safety Tools – CyberShield AI',
    hi: 'सुरक्षा टूल – CyberShield AI',
  },
  workbench: {
    en: 'Security Workbench & Incident Response – CyberShield AI',
    hi: 'सुरक्षा कार्यशाला एवं घटना प्रतिक्रिया – CyberShield AI',
  },
  academy: {
    en: 'Academy – CyberShield AI',
    hi: 'अकादमी – CyberShield AI',
  },
  labs: {
    en: 'Interactive Labs – CyberShield AI',
    hi: 'इंटरैक्टिव लैब – CyberShield AI',
  },
  scams: {
    en: 'Indian Scam Awareness – CyberShield AI',
    hi: 'साइबर ठगी जागरूकता – CyberShield AI',
  },
  report: {
    en: 'Smart Scam Reporting Center – CyberShield AI',
    hi: 'स्मार्ट ठगी रिपोर्टिंग केंद्र – CyberShield AI',
  },
  global: {
    en: 'Global Cybersecurity Awareness – CyberShield AI',
    hi: 'ग्लोबल साइबर सुरक्षा जागरूकता – CyberShield AI',
  },
  solutions: {
    en: 'Solutions, Architecture & Editions – CyberShield AI',
    hi: 'समाधान, आर्किटेक्चर एवं संस्करण – CyberShield AI',
  },
  tutor: {
    en: 'Offline Cyber Tutor – CyberShield AI',
    hi: 'ऑफ़लाइन साइबर ट्यूटर – CyberShield AI',
  },
  careers: {
    en: 'Career Roadmaps – CyberShield AI',
    hi: 'करियर रोडमैप – CyberShield AI',
  },
  certificates: {
    en: 'Certificates – CyberShield AI',
    hi: 'प्रमाण पत्र – CyberShield AI',
  },
  articles: {
    en: 'Educational Guides – CyberShield AI',
    hi: 'शैक्षिक मार्गदर्शिकाएँ – CyberShield AI',
  },
  privacy: {
    en: 'Privacy & Limitations – CyberShield AI',
    hi: 'गोपनीयता एवं सीमाएँ – CyberShield AI',
  },
  dashboard: {
    en: 'Security Readiness Dashboard – CyberShield AI',
    hi: 'सुरक्षा तैयारी डैशबोर्ड – CyberShield AI',
  },
  hub: {
    en: 'Resources & Learning Hub – CyberShield AI',
    hi: 'रिसोर्स एवं लर्निंग हब – CyberShield AI',
  },
  about: {
    en: 'About – CyberShield AI',
    hi: 'हमारे बारे में – CyberShield AI',
  },
  terms: {
    en: 'Terms of Use – CyberShield AI',
    hi: 'उपयोग की शर्तें – CyberShield AI',
  },
  disclaimer: {
    en: 'Disclaimer – CyberShield AI',
    hi: 'अस्वीकरण – CyberShield AI',
  },
  accessibility: {
    en: 'Accessibility Statement – CyberShield AI',
    hi: 'सुगम्यता वक्तव्य – CyberShield AI',
  },
  'security-policy': {
    en: 'Security Disclosure Policy – CyberShield AI',
    hi: 'सुरक्षा प्रकटीकरण नीति – CyberShield AI',
  },
  sources: {
    en: 'Sources & References – CyberShield AI',
    hi: 'स्रोत एवं संदर्भ – CyberShield AI',
  },
  changelog: {
    en: 'Changelog – CyberShield AI',
    hi: 'परिवर्तन लॉग – CyberShield AI',
  },
  contact: {
    en: 'Feedback & Contact – CyberShield AI',
    hi: 'सुझाव एवं संपर्क – CyberShield AI',
  },
  faq: {
    en: 'FAQ – CyberShield AI',
    hi: 'अक्सर पूछे जाने वाले प्रश्न – CyberShield AI',
  },
  'not-found': {
    en: 'Page Not Found – CyberShield AI',
    hi: 'पृष्ठ नहीं मिला – CyberShield AI',
  },
};

function todayIsoDate(): string {
  return getLocalIsoDate();
}

function addActiveDate(dates: string[]): string[] {
  const today = todayIsoDate();
  return dates.includes(today) ? dates : [...dates, today];
}

function pushActivity(
  list: ActivityEntry[],
  kind: ActivityEntry['kind'],
  label: string
): ActivityEntry[] {
  const entry: ActivityEntry = {
    id: `${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    kind,
    label,
    timestamp: new Date().toISOString(),
  };
  return [entry, ...list].slice(0, 16);
}

interface RouteState {
  view: AppView;
  tool: ToolId;
  courseId: string | null;
  lessonId: string | null;
  courseMode: 'overview' | 'lesson' | 'quiz';
  autostart: boolean;
}

function readInitialRoute(): RouteState {
  if (typeof window === 'undefined') {
    return { view: 'home', tool: 'url', courseId: null, lessonId: null, courseMode: 'overview', autostart: false };
  }
  const params = new URLSearchParams(window.location.search);
  const rawView = params.get('view')?.trim();
  const rawTool = params.get('tool') as ToolId | null;
  const rawCourse = params.get('course')?.trim() || null;
  const rawLesson = params.get('lesson')?.trim() || null;
  const rawMode = params.get('mode');
  const autostart = params.get('autostart') === '1';
  const pathname = window.location.pathname;
  const isRootPath = pathname === '/' || pathname === '/index.html';
  let view: AppView = 'home';
  if (!isRootPath) {
    view = 'not-found';
  } else if (rawView) {
    view = VALID_VIEWS.includes(rawView as AppView) ? (rawView as AppView) : 'not-found';
  }
  const validCourseId = rawCourse && COURSES.some((c) => c.id === rawCourse) ? rawCourse : null;
  const courseMode: 'overview' | 'lesson' | 'quiz' =
    rawMode === 'quiz' ? 'quiz' : rawMode === 'lesson' || rawLesson ? 'lesson' : 'overview';
  return {
    view,
    tool: rawTool && VALID_TOOLS.includes(rawTool) ? rawTool : 'url',
    courseId: validCourseId,
    lessonId: validCourseId ? rawLesson : null,
    courseMode,
    autostart,
  };
}

export default function App() {
  const initialRoute = useMemo(() => readInitialRoute(), []);
  const [appState, setAppState] = useState<StoredAppState>(() => {
    const loaded = loadAppState();
    return initialRoute.autostart ? { ...loaded, onboardingCompleted: true } : loaded;
  });
  const [activeView, setActiveView] = useState<AppView>(initialRoute.view);
  const [activeTool, setActiveTool] = useState<ToolId>(initialRoute.tool);
  const [courseContext, setCourseContext] = useState<{
    courseId: string | null;
    lessonId: string | null;
    mode: 'overview' | 'lesson' | 'quiz';
  }>({
    courseId: initialRoute.courseId,
    lessonId: initialRoute.lessonId,
    mode: initialRoute.courseMode,
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [langPickerOpen, setLangPickerOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);

  const totalLessonsCount = useMemo(
    () => COURSES.reduce((acc, c) => acc + c.lessons.length, 0),
    []
  );

  // Persist safe state locally
  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  // Sync theme, language, RTL dir, Easy Reading mode, and document title
  useEffect(() => {
    const html = document.documentElement;
    const meta = getLanguageMeta(appState.locale);
    html.lang = meta.code;
    html.dir = meta.dir;
    html.classList.toggle('dark', appState.theme === 'dark');
    html.classList.toggle('easy-reading', appState.easyReading);
    document.title = VIEW_TITLES[activeView][appState.language];
  }, [appState.locale, appState.language, appState.theme, appState.easyReading, activeView]);

  // Keyboard shortcuts for Global Search (Ctrl/Cmd+K and Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setLangPickerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Show Back-to-top button after scrolling
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Sync URL query params using pushState for working browser Back/Forward
  useEffect(() => {
    if (typeof window === 'undefined' || activeView === 'not-found') return;
    const params = new URLSearchParams();
    if (activeView !== 'home') {
      params.set('view', activeView);
    }
    if (activeView === 'tools' && activeTool !== 'url') {
      params.set('tool', activeTool);
    }
    if (activeView === 'academy' && courseContext.courseId) {
      params.set('course', courseContext.courseId);
      if (courseContext.lessonId && courseContext.mode === 'lesson') {
        params.set('lesson', courseContext.lessonId);
      } else if (courseContext.mode === 'quiz') {
        params.set('mode', 'quiz');
      }
    }
    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (nextUrl !== currentUrl) {
      window.history.pushState(null, '', nextUrl);
    }
  }, [activeView, activeTool, courseContext]);

  useEffect(() => {
    const onPopState = () => {
      const next = readInitialRoute();
      setActiveView(next.view);
      setActiveTool(next.tool);
      setCourseContext({
        courseId: next.courseId,
        lessonId: next.lessonId,
        mode: next.courseMode,
      });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (view: AppView) => {
    setActiveView(view);
    if (view !== 'academy') {
      setCourseContext({ courseId: null, lessonId: null, mode: 'overview' });
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openTool = (toolId: ToolId) => {
    setActiveTool(toolId);
    setActiveView('tools');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openCourse = (
    courseId: string,
    lessonId?: string,
    mode: 'overview' | 'lesson' | 'quiz' = 'overview'
  ) => {
    setCourseContext({ courseId, lessonId: lessonId ?? null, mode });
    setActiveView('academy');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleCompleteOnboarding = (
    goal: LearningGoal,
    dailyGoalLessons: number,
    openDashboard: boolean
  ) => {
    setAppState((prev) => ({
      ...prev,
      onboardingCompleted: true,
      learningGoal: goal,
      dailyGoalLessons,
    }));
    if (openDashboard) {
      navigate('dashboard');
    }
  };

  const handleDismissOnboarding = () => {
    setAppState((prev) => ({
      ...prev,
      onboardingCompleted: true,
      learningGoal: prev.learningGoal ?? 'everyday',
    }));
  };

  const handleSelectGoal = (goal: LearningGoal, dailyGoalLessons: number) => {
    setAppState((prev) => ({
      ...prev,
      onboardingCompleted: true,
      learningGoal: goal,
      dailyGoalLessons,
    }));
  };

  const toggleItem = (list: string[], id: string): string[] =>
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

  const handleSelectLocale = (code: string) => {
    const meta = getLanguageMeta(code);
    setAppState((prev) => ({
      ...prev,
      locale: meta.code,
      language: resolveContentLanguage(meta.code),
      region: prev.region,
    }));
  };

  const handleChangeRegion = (region: RegionCode) => {
    setAppState((prev) => ({ ...prev, region }));
  };

  const handleSaveRecentSearch = (q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setAppState((prev) => ({
      ...prev,
      recentSearches: [clean, ...prev.recentSearches.filter((x) => x !== clean)].slice(0, 8),
    }));
  };

  const handleClearRecentSearches = () => {
    setAppState((prev) => ({ ...prev, recentSearches: [] }));
  };

  const handleMarkLessonComplete = (lessonId: string) => {
    setAppState((prev) => {
      if (prev.completedLessons.includes(lessonId)) return prev;
      return {
        ...prev,
        completedLessons: [...prev.completedLessons, lessonId],
        activeDates: addActiveDate(prev.activeDates),
        recentActivities: pushActivity(
          prev.recentActivities,
          'lesson',
          prev.language === 'hi' ? `पाठ पूर्ण: ${lessonId}` : `Completed lesson: ${lessonId}`
        ),
      };
    });
  };

  const handleRecordQuizScore = (courseId: string, scorePercent: number) => {
    setAppState((prev) => ({
      ...prev,
      quizBestScores: {
        ...prev.quizBestScores,
        [courseId]: Math.max(prev.quizBestScores[courseId] ?? 0, scorePercent),
      },
      activeDates: addActiveDate(prev.activeDates),
      recentActivities: pushActivity(
        prev.recentActivities,
        'quiz',
        prev.language === 'hi' ? `क्विज़ स्कोर: ${scorePercent}% (${courseId})` : `Quiz scored ${scorePercent}% (${courseId})`
      ),
    }));
  };

  const handleMarkLabComplete = (labId: string) => {
    setAppState((prev) => {
      if (prev.completedLabs.includes(labId)) return prev;
      return {
        ...prev,
        completedLabs: [...prev.completedLabs, labId],
        activeDates: addActiveDate(prev.activeDates),
        recentActivities: pushActivity(
          prev.recentActivities,
          'lab',
          prev.language === 'hi' ? `लैब पूर्ण: ${labId}` : `Completed lab: ${labId}`
        ),
      };
    });
  };

  const handleToggleChallenge = (id: string) => {
    setAppState((prev) => {
      const next = toggleItem(prev.completedChallenges, id);
      const added = next.length > prev.completedChallenges.length;
      return {
        ...prev,
        completedChallenges: next,
        activeDates: added ? addActiveDate(prev.activeDates) : prev.activeDates,
        recentActivities: added
          ? pushActivity(prev.recentActivities, 'challenge', prev.language === 'hi' ? 'चुनौती पूर्ण की' : 'Completed daily/weekly challenge')
          : prev.recentActivities,
      };
    });
  };

  const handleToggleFlashcardMastered = (id: string) => {
    setAppState((prev) => {
      const next = toggleItem(prev.masteredFlashcards, id);
      const added = next.length > prev.masteredFlashcards.length;
      return {
        ...prev,
        masteredFlashcards: next,
        activeDates: added ? addActiveDate(prev.activeDates) : prev.activeDates,
        recentActivities: added
          ? pushActivity(prev.recentActivities, 'flashcard', prev.language === 'hi' ? 'फ़्लैशकार्ड याद किया' : 'Mastered flashcard')
          : prev.recentActivities,
      };
    });
  };

  const handleIssueCertificate = (cert: IssuedCertificate) => {
    setAppState((prev) => ({
      ...prev,
      certificates: [
        ...prev.certificates.filter((c) => c.courseId !== cert.courseId),
        cert,
      ],
      activeDates: addActiveDate(prev.activeDates),
      recentActivities: pushActivity(
        prev.recentActivities,
        'certificate',
        prev.language === 'hi' ? `प्रमाण पत्र जारी: ${cert.courseTitleHi}` : `Issued certificate: ${cert.courseTitleEn}`
      ),
    }));
  };

  const handleReportDraftCreated = (label: string) => {
    setAppState((prev) => ({
      ...prev,
      recentActivities: pushActivity(prev.recentActivities, 'report-draft', label),
    }));
  };

  const handleClearAllData = () => {
    clearAllAppData();
    setAppState({
      ...DEFAULT_APP_STATE,
      language: appState.language,
      locale: appState.locale,
      region: appState.region,
      theme: appState.theme,
      easyReading: appState.easyReading,
    });
  };

  const viewFallback = (
    <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-slate-500 dark:text-slate-400">
      {appState.language === 'hi' ? 'लोड हो रहा है...' : 'Loading section...'}
    </div>
  );

  return (
    <div className="cs-app-canvas relative flex min-h-screen flex-col">
      <Suspense fallback={null}>
        <AmbientCyberField3D theme={appState.theme} />
      </Suspense>

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-50 focus:rounded-md focus:bg-sky-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        {appState.language === 'hi' ? 'मुख्य सामग्री पर जाएँ' : 'Skip to main content'}
      </a>

      <Navbar
        activeView={activeView}
        onNavigate={navigate}
        locale={appState.locale}
        onOpenLanguagePicker={() => setLangPickerOpen(true)}
        theme={appState.theme}
        onToggleTheme={() =>
          setAppState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }))
        }
        easyReading={appState.easyReading}
        onToggleEasyReading={() =>
          setAppState((prev) => ({ ...prev, easyReading: !prev.easyReading }))
        }
        onOpenSearch={() => setSearchOpen(true)}
      />

      <main id="main-content" className="relative z-10 flex-1">
        <ErrorBoundary language={appState.language} onGoHome={() => navigate('home')}>
          {activeView === 'home' && (
            <HomeView
              language={appState.language}
              locale={appState.locale}
              appState={appState}
              completedLessonsCount={appState.completedLessons.length}
              totalLessonsCount={totalLessonsCount}
              onCompleteOnboarding={handleCompleteOnboarding}
              onDismissOnboarding={handleDismissOnboarding}
              onSwitchLanguage={(lang) => handleSelectLocale(lang)}
              onOpenCourse={openCourse}
              onNavigate={navigate}
              onOpenTool={openTool}
            />
          )}

          <Suspense fallback={viewFallback}>
            {activeView === 'tools' && (
              <ToolsView
                language={appState.language}
                activeTool={activeTool}
                onSelectTool={setActiveTool}
                privacyChecklistDone={appState.privacyChecklistDone}
                onTogglePrivacyItem={(id) =>
                  setAppState((prev) => ({
                    ...prev,
                    privacyChecklistDone: toggleItem(prev.privacyChecklistDone, id),
                  }))
                }
                websiteChecklistDone={appState.websiteChecklistDone}
                onToggleWebsiteItem={(id) =>
                  setAppState((prev) => ({
                    ...prev,
                    websiteChecklistDone: toggleItem(prev.websiteChecklistDone, id),
                  }))
                }
              />
            )}

            {activeView === 'workbench' && (
              <SecurityWorkbenchView
                language={appState.language}
                incidentStepsDone={appState.incidentStepsDone}
                onToggleIncidentStep={(id) =>
                  setAppState((prev) => ({
                    ...prev,
                    incidentStepsDone: toggleItem(prev.incidentStepsDone, id),
                  }))
                }
                onNavigate={navigate}
                onOpenTool={openTool}
              />
            )}

            {activeView === 'report' && (
              <ScamReportCenter
                language={appState.language}
                region={appState.region}
                onChangeRegion={handleChangeRegion}
                onDraftCreated={handleReportDraftCreated}
              />
            )}

            {activeView === 'global' && (
              <GlobalAwarenessView
                language={appState.language}
                region={appState.region}
                onChangeRegion={handleChangeRegion}
                onNavigate={navigate}
              />
            )}

            {activeView === 'solutions' && (
              <SolutionsView
                language={appState.language}
                onNavigate={navigate}
                onOpenTool={openTool}
              />
            )}

            {activeView === 'academy' && (
              <AcademyView
                language={appState.language}
                completedLessons={appState.completedLessons}
                quizBestScores={appState.quizBestScores}
                initialCourseId={courseContext.courseId}
                initialLessonId={courseContext.lessonId}
                initialMode={courseContext.mode}
                onCourseContextChange={setCourseContext}
                onMarkLessonComplete={handleMarkLessonComplete}
                onRecordQuizScore={handleRecordQuizScore}
                onGoToCertificates={() => navigate('certificates')}
              />
            )}

            {activeView === 'labs' && (
              <LabsView
                language={appState.language}
                completedLabs={appState.completedLabs}
                onMarkLabComplete={handleMarkLabComplete}
              />
            )}

            {activeView === 'scams' && <ScamsView language={appState.language} />}

            {activeView === 'tutor' && (
              <TutorView
                language={appState.language}
                onNavigate={navigate}
                onOpenTool={openTool}
              />
            )}

            {activeView === 'careers' && <CareersView language={appState.language} />}

            {activeView === 'certificates' && (
              <CertificatesView
                language={appState.language}
                completedLessons={appState.completedLessons}
                quizBestScores={appState.quizBestScores}
                certificates={appState.certificates}
                onIssueCertificate={handleIssueCertificate}
              />
            )}

            {activeView === 'articles' && <ArticlesView language={appState.language} />}

            {activeView === 'dashboard' && (
              <DashboardView
                language={appState.language}
                locale={appState.locale}
                appState={appState}
                totalLessons={totalLessonsCount}
                onToggleChallenge={handleToggleChallenge}
                onSelectGoal={handleSelectGoal}
                onOpenCourse={openCourse}
                onNavigate={navigate}
              />
            )}

            {activeView === 'hub' && (
              <LearningHubView
                language={appState.language}
                masteredFlashcards={appState.masteredFlashcards}
                onToggleFlashcardMastered={handleToggleFlashcardMastered}
              />
            )}

            {activeView === 'privacy' && (
              <PrivacyView
                language={appState.language}
                completedLessonsCount={appState.completedLessons.length}
                certificatesCount={appState.certificates.length}
                onClearAllData={handleClearAllData}
              />
            )}

            {INFO_VIEWS.includes(activeView) && (
              <InfoPagesView
                view={activeView}
                language={appState.language}
                onNavigate={navigate}
              />
            )}
          </Suspense>
        </ErrorBoundary>
      </main>

      <Footer language={appState.language} onNavigate={navigate} />

      <GlobalSearchModal
        open={searchOpen}
        language={appState.language}
        recentSearches={appState.recentSearches}
        onSaveRecentSearch={handleSaveRecentSearch}
        onClearRecentSearches={handleClearRecentSearches}
        onClose={() => setSearchOpen(false)}
        onNavigate={navigate}
        onOpenTool={openTool}
      />

      <LanguagePickerModal
        open={langPickerOpen}
        locale={appState.locale}
        region={appState.region}
        onClose={() => setLangPickerOpen(false)}
        onSelectLocale={handleSelectLocale}
        onSelectRegion={handleChangeRegion}
      />

      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label={appState.language === 'hi' ? 'शीर्ष पर लौटें' : 'Back to top'}
          className="no-print fixed end-5 bottom-5 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-800 shadow-md transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
