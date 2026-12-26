import type { Language, RegionCode } from '../types';

export type TranslationCoverage = 'full' | 'ui-core' | 'fallback';

export interface LanguageMeta {
  code: string;
  nativeName: string;
  englishName: string;
  dir: 'ltr' | 'rtl';
  coverage: TranslationCoverage;
  defaultRegion: RegionCode;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  { code: 'en', nativeName: 'English', englishName: 'English', dir: 'ltr', coverage: 'full', defaultRegion: 'GLOBAL' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', dir: 'ltr', coverage: 'full', defaultRegion: 'IN' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish', dir: 'ltr', coverage: 'ui-core', defaultRegion: 'GLOBAL' },
  { code: 'fr', nativeName: 'Français', englishName: 'French', dir: 'ltr', coverage: 'ui-core', defaultRegion: 'EU' },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German', dir: 'ltr', coverage: 'ui-core', defaultRegion: 'EU' },
  { code: 'pt', nativeName: 'Português', englishName: 'Portuguese', dir: 'ltr', coverage: 'ui-core', defaultRegion: 'GLOBAL' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', dir: 'rtl', coverage: 'ui-core', defaultRegion: 'GLOBAL' },
  { code: 'zh', nativeName: '中文', englishName: 'Chinese', dir: 'ltr', coverage: 'ui-core', defaultRegion: 'GLOBAL' },
  { code: 'ja', nativeName: '日本語', englishName: 'Japanese', dir: 'ltr', coverage: 'ui-core', defaultRegion: 'GLOBAL' },
  { code: 'ko', nativeName: '한국어', englishName: 'Korean', dir: 'ltr', coverage: 'fallback', defaultRegion: 'GLOBAL' },
  { code: 'ru', nativeName: 'Русский', englishName: 'Russian', dir: 'ltr', coverage: 'fallback', defaultRegion: 'GLOBAL' },
  { code: 'it', nativeName: 'Italiano', englishName: 'Italian', dir: 'ltr', coverage: 'fallback', defaultRegion: 'EU' },
  { code: 'nl', nativeName: 'Nederlands', englishName: 'Dutch', dir: 'ltr', coverage: 'fallback', defaultRegion: 'EU' },
  { code: 'tr', nativeName: 'Türkçe', englishName: 'Turkish', dir: 'ltr', coverage: 'fallback', defaultRegion: 'GLOBAL' },
  { code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali', dir: 'ltr', coverage: 'ui-core', defaultRegion: 'IN' },
  { code: 'ur', nativeName: 'اردو', englishName: 'Urdu', dir: 'rtl', coverage: 'ui-core', defaultRegion: 'GLOBAL' },
  { code: 'pa', nativeName: 'ਪੰਜਾਬੀ', englishName: 'Punjabi', dir: 'ltr', coverage: 'fallback', defaultRegion: 'IN' },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil', dir: 'ltr', coverage: 'fallback', defaultRegion: 'IN' },
  { code: 'te', nativeName: 'తెలుగు', englishName: 'Telugu', dir: 'ltr', coverage: 'fallback', defaultRegion: 'IN' },
  { code: 'mr', nativeName: 'मराठी', englishName: 'Marathi', dir: 'ltr', coverage: 'fallback', defaultRegion: 'IN' },
  { code: 'gu', nativeName: 'ગુજરાતી', englishName: 'Gujarati', dir: 'ltr', coverage: 'fallback', defaultRegion: 'IN' },
  { code: 'kn', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada', dir: 'ltr', coverage: 'fallback', defaultRegion: 'IN' },
  { code: 'ml', nativeName: 'മലയാളം', englishName: 'Malayalam', dir: 'ltr', coverage: 'fallback', defaultRegion: 'IN' },
  { code: 'th', nativeName: 'ไทย', englishName: 'Thai', dir: 'ltr', coverage: 'fallback', defaultRegion: 'GLOBAL' },
  { code: 'vi', nativeName: 'Tiếng Việt', englishName: 'Vietnamese', dir: 'ltr', coverage: 'fallback', defaultRegion: 'GLOBAL' },
  { code: 'id', nativeName: 'Bahasa Indonesia', englishName: 'Indonesian', dir: 'ltr', coverage: 'fallback', defaultRegion: 'GLOBAL' },
  { code: 'ms', nativeName: 'Bahasa Melayu', englishName: 'Malay', dir: 'ltr', coverage: 'fallback', defaultRegion: 'SG' },
  { code: 'tl', nativeName: 'Filipino', englishName: 'Filipino', dir: 'ltr', coverage: 'fallback', defaultRegion: 'GLOBAL' },
  { code: 'sw', nativeName: 'Kiswahili', englishName: 'Swahili', dir: 'ltr', coverage: 'fallback', defaultRegion: 'GLOBAL' },
  { code: 'fa', nativeName: 'فارسی', englishName: 'Persian', dir: 'rtl', coverage: 'fallback', defaultRegion: 'GLOBAL' },
  { code: 'he', nativeName: 'עברית', englishName: 'Hebrew', dir: 'rtl', coverage: 'ui-core', defaultRegion: 'GLOBAL' },
  { code: 'pl', nativeName: 'Polski', englishName: 'Polish', dir: 'ltr', coverage: 'fallback', defaultRegion: 'EU' },
  { code: 'uk', nativeName: 'Українська', englishName: 'Ukrainian', dir: 'ltr', coverage: 'fallback', defaultRegion: 'EU' },
  { code: 'el', nativeName: 'Ελληνικά', englishName: 'Greek', dir: 'ltr', coverage: 'fallback', defaultRegion: 'EU' },
  { code: 'ro', nativeName: 'Română', englishName: 'Romanian', dir: 'ltr', coverage: 'fallback', defaultRegion: 'EU' },
  { code: 'cs', nativeName: 'Čeština', englishName: 'Czech', dir: 'ltr', coverage: 'fallback', defaultRegion: 'EU' },
  { code: 'sv', nativeName: 'Svenska', englishName: 'Swedish', dir: 'ltr', coverage: 'fallback', defaultRegion: 'EU' },
  { code: 'no', nativeName: 'Norsk', englishName: 'Norwegian', dir: 'ltr', coverage: 'fallback', defaultRegion: 'EU' },
  { code: 'da', nativeName: 'Dansk', englishName: 'Danish', dir: 'ltr', coverage: 'fallback', defaultRegion: 'EU' },
  { code: 'fi', nativeName: 'Suomi', englishName: 'Finnish', dir: 'ltr', coverage: 'fallback', defaultRegion: 'EU' },
];

export interface UiStrings {
  tagline: string;
  navTools: string;
  navAcademy: string;
  navLabs: string;
  navReport: string;
  navCertificates: string;
  navDashboard: string;
  navHub: string;
  navGlobal: string;
  navTutor: string;
  navScams: string;
  navCareers: string;
  navArticles: string;
  navPrivacy: string;
  search: string;
  easyReading: string;
  startLearning: string;
  exploreTools: string;
  heroTitle: string;
  heroSubtitle: string;
  scamReportCta: string;
  fallbackNotice: string;
}

const EN_UI: UiStrings = {
  tagline: 'Learn. Practice. Protect.',
  navTools: 'Tools',
  navAcademy: 'Academy',
  navLabs: 'Labs',
  navReport: 'Report',
  navCertificates: 'Certificates',
  navDashboard: 'Dashboard',
  navHub: 'Learning Hub',
  navGlobal: 'Global Center',
  navTutor: 'Cyber Tutor',
  navScams: 'Scams',
  navCareers: 'Careers',
  navArticles: 'Guides',
  navPrivacy: 'Privacy',
  search: 'Search',
  easyReading: 'Easy Reading',
  startLearning: 'Start Learning',
  exploreTools: 'Explore Tools',
  heroTitle: 'Your Digital World. Protected Smarter.',
  heroSubtitle:
    'Check suspicious links, messages, and phone numbers privately in your browser, prepare official scam report drafts, explore 16 courses, and practice safe defensive labs—free.',
  scamReportCta: 'Scam Detection & Reporting',
  fallbackNotice: 'Full lessons use English fallback for languages outside English and Hindi.',
};

const CORE_TRANSLATIONS: Record<string, Partial<UiStrings>> = {
  en: EN_UI,
  hi: {
    tagline: 'सीखें। अभ्यास करें। सुरक्षित रहें।',
    navTools: 'टूल',
    navAcademy: 'अकादमी',
    navLabs: 'लैब',
    navReport: 'रिपोर्ट केंद्र',
    navCertificates: 'प्रमाण पत्र',
    navDashboard: 'डैशबोर्ड',
    navHub: 'लर्निंग हब',
    navGlobal: 'ग्लोबल केंद्र',
    navTutor: 'साइबर ट्यूटर',
    navScams: 'ठगी बचाव',
    navCareers: 'करियर',
    navArticles: 'मार्गदर्शिका',
    navPrivacy: 'गोपनीयता',
    search: 'खोजें',
    easyReading: 'आसान पठन',
    startLearning: 'सीखना शुरू करें',
    exploreTools: 'टूल देखें',
    heroTitle: 'आपकी डिजिटल दुनिया। अधिक स्मार्ट सुरक्षा।',
    heroSubtitle:
      'संदिग्ध लिंक, संदेश और नंबर अपने ब्राउज़र में निजी रूप से जाँचें, आधिकारिक शिकायत ड्राफ्ट तैयार करें, 16 द्विभाषी कोर्स पढ़ें और सुरक्षित अभ्यास लैब आज़माएँ।',
    scamReportCta: 'ठगी पहचान और रिपोर्टिंग',
    fallbackNotice: '',
  },
  es: {
    tagline: 'Aprende. Practica. Protege.',
    navTools: 'Herramientas',
    navAcademy: 'Academia',
    navLabs: 'Laboratorios',
    navReport: 'Reportar',
    navCertificates: 'Certificados',
    navDashboard: 'Panel',
    navHub: 'Recursos',
    navGlobal: 'Centro Global',
    navTutor: 'Tutor Ciber',
    navScams: 'Estafas',
    navCareers: 'Carreras',
    navArticles: 'Guías',
    navPrivacy: 'Privacidad',
    search: 'Buscar',
    easyReading: 'Lectura fácil',
    startLearning: 'Empezar a aprender',
    exploreTools: 'Explorar herramientas',
    heroTitle: 'Tu mundo digital. Protegido con inteligencia.',
    scamReportCta: 'Detección y reporte de estafas',
    fallbackNotice: 'Mostrando interfaz principal en español; los cursos completos usan respaldo en inglés.',
  },
  fr: {
    tagline: 'Apprendre. Pratiquer. Protéger.',
    navTools: 'Outils',
    navAcademy: 'Académie',
    navLabs: 'Labos',
    navReport: 'Signaler',
    navCertificates: 'Certificats',
    navDashboard: 'Tableau',
    navHub: 'Ressources',
    navGlobal: 'Centre Mondial',
    navTutor: 'Tuteur Cyber',
    navScams: 'Arnaques',
    navCareers: 'Carrières',
    navArticles: 'Guides',
    navPrivacy: 'Confidentialité',
    search: 'Rechercher',
    easyReading: 'Lecture facile',
    startLearning: 'Commencer',
    exploreTools: 'Explorer les outils',
    heroTitle: 'Votre monde numérique. Mieux protégé.',
    scamReportCta: 'Détection et signalement',
    fallbackNotice: 'Interface principale en français ; les leçons complètes utilisent l’anglais en repli.',
  },
  de: {
    tagline: 'Lernen. Üben. Schützen.',
    navTools: 'Werkzeuge',
    navAcademy: 'Akademie',
    navLabs: 'Labore',
    navReport: 'Melden',
    navCertificates: 'Zertifikate',
    navDashboard: 'Übersicht',
    navHub: 'Lernhub',
    navGlobal: 'Globales Zentrum',
    navTutor: 'Cyber-Tutor',
    navScams: 'Betrug',
    navCareers: 'Karriere',
    navArticles: 'Leitfäden',
    navPrivacy: 'Datenschutz',
    search: 'Suchen',
    easyReading: 'Leicht lesen',
    startLearning: 'Lernen starten',
    exploreTools: 'Tools erkunden',
    heroTitle: 'Ihre digitale Welt. Intelligenter geschützt.',
    scamReportCta: 'Betrugserkennung & Meldung',
    fallbackNotice: 'Kernoberfläche auf Deutsch; vollständige Kurse nutzen Englisch als Fallback.',
  },
  pt: {
    tagline: 'Aprenda. Pratique. Proteja.',
    navTools: 'Ferramentas',
    navAcademy: 'Academia',
    navLabs: 'Laboratórios',
    navReport: 'Denunciar',
    navCertificates: 'Certificados',
    navDashboard: 'Painel',
    navHub: 'Central',
    navGlobal: 'Centro Global',
    navTutor: 'Tutor Ciber',
    navScams: 'Golpes',
    navCareers: 'Carreiras',
    navArticles: 'Guias',
    navPrivacy: 'Privacidade',
    search: 'Pesquisar',
    easyReading: 'Leitura fácil',
    startLearning: 'Começar a aprender',
    exploreTools: 'Explorar ferramentas',
    heroTitle: 'Seu mundo digital. Protegido melhor.',
    scamReportCta: 'Detecção e denúncia',
    fallbackNotice: 'Interface principal em português; lições completas usam inglês como alternativa.',
  },
  ar: {
    tagline: 'تعلّم. تدرّب. احمِ نفسك.',
    navTools: 'الأدوات',
    navAcademy: 'الأكاديمية',
    navLabs: 'المختبرات',
    navReport: 'الإبلاغ',
    navCertificates: 'الشهادات',
    navDashboard: 'لوحة التعلم',
    navHub: 'الموارد',
    navGlobal: 'المركز العالمي',
    navTutor: 'المرشد السيبراني',
    navScams: 'الاحتيال',
    navCareers: 'المسارات',
    navArticles: 'الأدلة',
    navPrivacy: 'الخصوصية',
    search: 'بحث',
    easyReading: 'قراءة مريحة',
    startLearning: 'ابدأ التعلم',
    exploreTools: 'استكشف الأدوات',
    heroTitle: 'عالمك الرقمي. حماية أذكى.',
    scamReportCta: 'كشف الاحتيال والإبلاغ',
    fallbackNotice: 'الواجهة الأساسية بالعربية مع دعم RTL؛ الدروس التفصيلية بالإنجليزية احتياطياً.',
  },
  zh: {
    tagline: '学习。实践。保护。',
    navTools: '工具',
    navAcademy: '学院',
    navLabs: '实验室',
    navReport: '举报中心',
    navCertificates: '证书',
    navDashboard: '仪表盘',
    navHub: '学习中心',
    navGlobal: '全球中心',
    navTutor: '安全导师',
    navScams: '诈骗识别',
    navCareers: '职业发展',
    navArticles: '指南',
    navPrivacy: '隐私',
    search: '搜索',
    easyReading: '易读模式',
    startLearning: '开始学习',
    exploreTools: '浏览工具',
    heroTitle: '您的数字世界，更智能的守护。',
    scamReportCta: '诈骗检测与举报',
    fallbackNotice: '已翻译核心界面；完整课程暂以英文回退显示。',
  },
  ja: {
    tagline: '学ぶ。実践する。守る。',
    navTools: 'ツール',
    navAcademy: 'アカデミー',
    navLabs: 'ラボ',
    navReport: '報告センター',
    navCertificates: '修了証',
    navDashboard: 'ダッシュボード',
    navHub: '学習ハブ',
    navGlobal: 'グローバル',
    navTutor: 'チューター',
    navScams: '詐欺対策',
    navCareers: 'キャリア',
    navArticles: 'ガイド',
    navPrivacy: 'プライバシー',
    search: '検索',
    easyReading: '読みやすい表示',
    startLearning: '学習を始める',
    exploreTools: 'ツールを見る',
    heroTitle: 'デジタルの世界を、より賢く守る。',
    scamReportCta: '詐欺検知と報告',
    fallbackNotice: '主要UIは日本語対応済みです。詳細レッスンは英語フォールバックを使用します。',
  },
  bn: {
    tagline: 'শিখুন। অনুশীলন করুন। সুরক্ষিত থাকুন।',
    navTools: 'টুলস',
    navAcademy: 'একাডেমি',
    navLabs: 'ল্যাব',
    navReport: 'রিপোর্ট',
    navCertificates: 'সার্টিফিকেট',
    navDashboard: 'ড্যাশবোর্ড',
    navHub: 'রিসোর্স হাব',
    navGlobal: 'গ্লোবাল সেন্টার',
    navTutor: 'সাইবার টিউটর',
    navScams: 'প্রতারণা',
    navCareers: 'ক্যারিয়ার',
    navArticles: 'গাইড',
    navPrivacy: 'গোপনীয়তা',
    search: 'খুঁজুন',
    easyReading: 'সহজ পঠন',
    startLearning: 'শেখা শুরু করুন',
    exploreTools: 'টুলস দেখুন',
    heroTitle: 'আপনার ডিজিটাল জগৎ। আরও স্মার্ট সুরক্ষা।',
    scamReportCta: 'প্রতারণা শনাক্তকরণ ও রিপোর্ট',
    fallbackNotice: 'মূল ইন্টারফেস বাংলায়; পূর্ণ পাঠ ইংরেজিতে ফলব্যাক হিসেবে দেখানো হয়।',
  },
  ur: {
    tagline: 'سیکھیں۔ مشق کریں۔ محفوظ رہیں۔',
    navTools: 'ٹولز',
    navAcademy: 'اکیڈمی',
    navLabs: 'لیبز',
    navReport: 'رپورٹ کریں',
    navCertificates: 'سرٹیفکیٹس',
    navDashboard: 'ڈیش بورڈ',
    navHub: 'وسائل',
    navGlobal: 'عالمی مرکز',
    navTutor: 'سائبر ٹیوٹر',
    navScams: 'دھوکہ دہی',
    navCareers: 'کیریئر',
    navArticles: 'رہنما',
    navPrivacy: 'رازداری',
    search: 'تلاش کریں',
    easyReading: 'آسان مطالعہ',
    startLearning: 'سیکھنا شروع کریں',
    exploreTools: 'ٹولز دیکھیں',
    heroTitle: 'آپ کی ڈیجیٹل دنیا۔ زیادہ ذہین تحفظ۔',
    scamReportCta: 'فراڈ کی شناخت اور رپورٹ',
    fallbackNotice: 'بنیادی انٹرفیس اردو (RTL) میں؛ تفصیلی اسباق انگریزی میں دستیاب ہیں۔',
  },
  he: {
    tagline: 'למדו. תרגלו. הגנו.',
    navTools: 'כלים',
    navAcademy: 'אקדמיה',
    navLabs: 'מעבדות',
    navReport: 'דיווח',
    navCertificates: 'תעודות',
    navDashboard: 'לוח בקרה',
    navHub: 'משאבים',
    navGlobal: 'מרכז גלובלי',
    navTutor: 'מדריך סייבר',
    navScams: 'הונאות',
    navCareers: 'קריירה',
    navArticles: 'מדריכים',
    navPrivacy: 'פרטיות',
    search: 'חיפוש',
    easyReading: 'קריאה נוחה',
    startLearning: 'התחילו ללמוד',
    exploreTools: 'גלו כלים',
    heroTitle: 'העולם הדיגיטלי שלכם. מוגן חכם יותר.',
    scamReportCta: 'זיהוי ודיווח הונאות',
    fallbackNotice: 'ממשק ראשי בעברית (RTL); שיעורים מלאים מוצגים באנגלית כגיבוי.',
  },
};

export function getLanguageMeta(locale: string): LanguageMeta {
  const normalized = (locale || 'en').toLowerCase();
  const exact = SUPPORTED_LANGUAGES.find((l) => l.code === normalized);
  if (exact) return exact;
  const base = normalized.split('-')[0];
  return SUPPORTED_LANGUAGES.find((l) => l.code === base) ?? SUPPORTED_LANGUAGES[0];
}

export function getUiStrings(locale: string): UiStrings {
  const meta = getLanguageMeta(locale);
  const override = CORE_TRANSLATIONS[meta.code];
  if (!override) {
    return {
      ...EN_UI,
      fallbackNotice: `${meta.nativeName} (${meta.englishName}) is registered in the language directory with English fallback until verified community translations are added.`,
    };
  }
  return { ...EN_UI, ...override };
}

export function resolveContentLanguage(locale: string): Language {
  return getLanguageMeta(locale).code === 'hi' ? 'hi' : 'en';
}

export function formatLocalizedDate(isoDate: string, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale || 'en', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(isoDate));
  } catch {
    return isoDate.slice(0, 10);
  }
}

export function formatLocalizedNumber(value: number, locale: string): string {
  try {
    return new Intl.NumberFormat(locale || 'en').format(value);
  } catch {
    return String(value);
  }
}

export interface RegionalResource {
  region: RegionCode;
  label: string;
  agency: string;
  portalUrl: string;
  helpline?: string;
  privacyLaw: string;
  note: string;
}

export const REGIONAL_RESOURCES: RegionalResource[] = [
  {
    region: 'IN',
    label: 'India',
    agency: 'National Cyber Crime Reporting Portal & Sanchar Saathi (Chakshu)',
    portalUrl: 'https://cybercrime.gov.in/',
    helpline: '1930',
    privacyLaw: 'Digital Personal Data Protection (DPDP) Act, 2023',
    note: 'Use Sanchar Saathi / Chakshu (sancharsaathi.gov.in) for suspicious calls/SMS/WhatsApp before money loss; dial 1930 and file on cybercrime.gov.in for financial fraud.',
  },
  {
    region: 'US',
    label: 'United States',
    agency: 'FBI IC3 & FTC ReportFraud',
    portalUrl: 'https://reportfraud.ftc.gov/',
    privacyLaw: 'State privacy laws (e.g., CCPA/CPRA in California)',
    note: 'Report scams to FTC ReportFraud and internet-enabled crimes to ic3.gov.',
  },
  {
    region: 'GB',
    label: 'United Kingdom',
    agency: 'Action Fraud / NCSC',
    portalUrl: 'https://www.actionfraud.police.uk/',
    privacyLaw: 'UK GDPR & Data Protection Act 2018',
    note: 'Forward suspicious emails to report@phishing.gov.uk or report fraud in Scotland via Police Scotland (101).',
  },
  {
    region: 'EU',
    label: 'European Union',
    agency: 'Europol — Report Cybercrime Directory',
    portalUrl: 'https://www.europol.europa.eu/report-a-crime/report-cybercrime-online',
    privacyLaw: 'General Data Protection Regulation (GDPR)',
    note: 'Select your EU member state national police cybercrime portal via Europol’s official directory.',
  },
  {
    region: 'CA',
    label: 'Canada',
    agency: 'Canadian Anti-Fraud Centre (CAFC)',
    portalUrl: 'https://antifraudcentre-centreantifraude.ca/',
    privacyLaw: 'PIPEDA & provincial privacy laws',
    note: 'Always notify your local police and financial institution if money or identity documents were shared.',
  },
  {
    region: 'AU',
    label: 'Australia',
    agency: 'ACSC ReportCyber & Scamwatch',
    portalUrl: 'https://www.cyber.gov.au/report-and-recover/report',
    privacyLaw: 'Australian Privacy Act 1988',
    note: 'Report cyber incidents via cyber.gov.au and scams via scamwatch.gov.au.',
  },
  {
    region: 'SG',
    label: 'Singapore',
    agency: 'Singapore Police Force ScamShield',
    portalUrl: 'https://www.scamshield.gov.sg/',
    helpline: '1799',
    privacyLaw: 'Personal Data Protection Act (PDPA)',
    note: 'Check suspected scams via official ScamShield resources before transferring money.',
  },
  {
    region: 'GLOBAL',
    label: 'International / Other',
    agency: 'Your National CERT / Local Law Enforcement',
    portalUrl: 'https://www.first.org/members/teams/',
    privacyLaw: 'Applicable local data protection regulations',
    note: 'Reporting workflows vary by country. Verify official government websites before submitting sensitive information.',
  },
];

export function getRegionalResource(region: RegionCode): RegionalResource {
  return REGIONAL_RESOURCES.find((r) => r.region === region) ?? REGIONAL_RESOURCES[0];
}
