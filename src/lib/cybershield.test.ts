import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeUrl } from './urlAnalyzer';
import { analyzePhishingMessage } from './phishingAnalyzer';
import { analyzePassword, generateSafeSamplePassphrase } from './passwordAnalyzer';
import { defangUrl, getSafeExternalHref } from './safeUrl';
import {
  buildIssuedCertificate,
  calculateCourseCompletion,
  CERTIFICATE_PASS_THRESHOLD,
  filterCourses,
  generateCertificateId,
  gradeQuiz,
} from './academyLogic';
import { matchTutorTopic } from './tutorMatcher';
import { buildPdfFromJpegBytes } from './certificatePdf';
import { COURSES } from '../data/courses';
import { INDIAN_SCAM_CATEGORIES, CAREER_ROADMAPS } from '../data/scamsAndLabs';
import {
  buildProgressReportText,
  calculateProgressSnapshot,
  calculateStreakDays,
} from './gamification';
import { DEFAULT_APP_STATE, getLocalIsoDate, hydrateAppState } from './storage';
import {
  buildQuizFeedbackSummary,
  calculateCompetencyProgress,
  calculateJourneyProgress,
  COMPETENCY_DOMAINS,
  LEARNING_JOURNEYS,
} from './learningJourneys';
import {
  formatLocalizedNumber,
  getLanguageMeta,
  getRegionalResource,
  getUiStrings,
  SUPPORTED_LANGUAGES,
} from './i18n';
import {
  analyzePhonePattern,
  analyzeScamIncident,
  buildComplaintDraft,
  INCIDENT_TYPES,
} from './scamReporter';
import { buildSearchIndex, searchPlatform } from './searchEngine';
import {
  analyzeQrPayload,
  auditDnsEmailAuth,
  auditHttpHeaders,
  computeHashes,
  detectMagicByteType,
  inspectSuspiciousFile,
} from './securityAuditors';
import { INCIDENT_PLAYBOOKS } from '../data/incidentPlaybooks';
import {
  ARCHITECTURE_LAYERS,
  AUDIENCE_SOLUTIONS,
  PLATFORM_CAPABILITIES,
  PRICING_PLANS,
  TRUST_COMMITMENTS,
} from '../data/enterpriseContent';

test('URL analyzer flags empty, dangerous scheme, and lookalike phishing URLs', () => {
  assert.equal(analyzeUrl('').riskLevel, 'invalid');
  assert.equal(analyzeUrl('javascript:alert(1)').riskLevel, 'high');

  const scamUrl = analyzeUrl('http://sbi-kyc-verify.alert-demo.xyz/update.apk');
  assert.equal(scamUrl.valid, true);
  assert.equal(scamUrl.riskLevel, 'high');
  assert.ok(scamUrl.riskScore >= 50);

  const safeUrl = analyzeUrl('https://cybercrime.gov.in/');
  assert.equal(safeUrl.valid, true);
  assert.equal(safeUrl.riskLevel, 'low');
});

test('URL analyzer catches @ authority confusion and raw IP addresses', () => {
  const atTrick = analyzeUrl('https://google.com@evil-demo.xyz/login');
  assert.equal(atTrick.riskLevel, 'high');

  const ipUrl = analyzeUrl('http://192.168.10.25/login');
  assert.ok(ipUrl.signals.some((s) => s.id === 'ip-address'));
});

test('Phishing message detector catches Indian KYC, OTP, digital arrest, and QR scams', () => {
  assert.equal(analyzePhishingMessage('   ').riskLevel, 'empty');

  const kycScam = analyzePhishingMessage(
    'URGENT: Dear customer, your bank KYC is suspended today. Share your OTP and install AnyDesk via bit.ly/demo-kyc.'
  );
  assert.equal(kycScam.riskLevel, 'high');
  assert.ok(kycScam.matches.length >= 3);

  const hiArrest = analyzePhishingMessage(
    'आपके आधार पर अवैध पार्सल मिला है, डिजिटल अरेस्ट से बचने के लिए तुरंत कॉल करें।'
  );
  assert.ok(hiArrest.riskLevel === 'suspicious' || hiArrest.riskLevel === 'high');

  const benign = analyzePhishingMessage('Hi team, lunch is at 1 PM near the library today.');
  assert.equal(benign.riskLevel, 'low');
});

test('Password analyzer rejects common weak passwords and rewards long passphrases', () => {
  assert.equal(analyzePassword('').level, 'empty');
  assert.equal(analyzePassword('password123').level, 'weak');
  assert.equal(analyzePassword('12345678').level, 'weak');

  const strong = analyzePassword('Mango-River-Cloud-47!Bicycle');
  assert.ok(strong.level === 'strong' || strong.level === 'very-strong');
  assert.ok(strong.entropyBits >= 80);

  const hiPass = analyzePassword('नीला-बादल-सूरज-84!नदी');
  assert.ok(hiPass.entropyBits > 50);
});

test('Academy quiz grading and certificate eligibility enforce 80% threshold', () => {
  const course = COURSES[0];
  const perfectAnswers: Record<string, number> = {};
  for (const q of course.finalQuiz) {
    perfectAnswers[q.id] = q.correctIndex;
  }
  const passed = gradeQuiz(course.finalQuiz, perfectAnswers);
  assert.equal(passed.scorePercent, 100);
  assert.equal(passed.passed, true);

  const partial = gradeQuiz(course.finalQuiz, { [course.finalQuiz[0].id]: course.finalQuiz[0].correctIndex });
  assert.equal(partial.passed, false);
  assert.ok(partial.scorePercent < CERTIFICATE_PASS_THRESHOLD);

  const allLessons = course.lessons.map((l) => l.id);
  const compEligible = calculateCourseCompletion(course, allLessons, 80);
  assert.equal(compEligible.certificateEligible, true);

  const compMissingQuiz = calculateCourseCompletion(course, allLessons, 60);
  assert.equal(compMissingQuiz.certificateEligible, false);

  const certId = generateCertificateId(new Date('2026-01-01'));
  assert.match(certId, /^CSAI-2026-[A-Z2-9]{6}$/);

  const anonCert = buildIssuedCertificate(course, 100, '   ');
  assert.equal(anonCert.learnerName, 'CyberShield Learner');
});

test('Course filter supports English, Hindi, and category filtering', () => {
  assert.equal(filterCourses(COURSES, '', 'all', 'en').length, 16);
  assert.ok(filterCourses(COURSES, '', 'scams', 'en').length >= 1);
  assert.ok(filterCourses(COURSES, '', 'careers', 'en').length >= 1);
  assert.ok(filterCourses(COURSES, 'गोपनीयता', 'all', 'hi').length >= 1);
});

test('Expanded catalogs include 16 courses, 10 Indian scam guides, and at least 7 career roadmaps', () => {
  assert.equal(COURSES.length, 16);
  assert.equal(INDIAN_SCAM_CATEGORIES.length, 10);
  assert.ok(CAREER_ROADMAPS.length >= 7);
});

test('Streak calculation handles empty, consecutive, duplicate, and broken streaks', () => {
  assert.equal(calculateStreakDays([], '2026-12-26'), 0);
  assert.equal(calculateStreakDays(['2026-12-26', '2026-12-25', '2026-12-24'], '2026-12-26'), 3);
  assert.equal(calculateStreakDays(['2026-12-25', '2026-12-25', '2026-12-24'], '2026-12-26'), 2);
  assert.equal(calculateStreakDays(['2026-12-20', '2026-12-19'], '2026-12-26'), 0);
});

test('Progress snapshot computes XP, level, transparent awareness index, badges, and report text', () => {
  const state = {
    ...DEFAULT_APP_STATE,
    completedLessons: ['l1', 'l2', 'l3', 'l4', 'l5'],
    completedLabs: ['lab1'],
    quizBestScores: { 'c1': 90 },
    privacyChecklistDone: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8'],
    websiteChecklistDone: ['w1', 'w2'],
    masteredFlashcards: ['f1', 'f2'],
    completedChallenges: ['ch1'],
    activeDates: ['2026-12-26', '2026-12-25'],
  };
  const snap = calculateProgressSnapshot(state, 40, '2026-12-26');
  assert.equal(snap.xp, 5 * 40 + 60 + 100 + 8 * 15 + 2 * 10 + 2 * 15 + 25);
  assert.ok(snap.level >= 2);
  assert.equal(snap.streakDays, 2);
  assert.ok(snap.safetyScore > 0 && snap.safetyScore <= 100);
  assert.equal(snap.badges.find((b) => b.id === 'first-lesson')?.unlocked, true);
  assert.equal(snap.badges.find((b) => b.id === 'five-lessons')?.unlocked, true);
  assert.equal(snap.badges.find((b) => b.id === 'privacy-ready')?.unlocked, true);
  assert.equal(snap.badges.find((b) => b.id === 'cert-holder')?.unlocked, false);

  const reportEn = buildProgressReportText(state, snap, 'en');
  const reportHi = buildProgressReportText(state, snap, 'hi');
  assert.ok(reportEn.includes(`Total XP: ${snap.xp}`));
  assert.ok(reportHi.includes(`कुल XP: ${snap.xp}`));
});

test('Offline Cyber Tutor matches known topics and falls back honestly', () => {
  const hit = matchTutorTopic('What should I do if someone asks for my UPI QR pin?');
  assert.equal(hit.matched, true);
  if (hit.matched) {
    assert.equal(hit.topic.id, 'upi-qr');
  }

  const miss = matchTutorTopic('What is the weather on Mars tomorrow?');
  assert.equal(miss.matched, false);
  assert.ok(miss.suggestions.length > 0);
});

test('Certificate PDF builder outputs valid PDF 1.4 structure', () => {
  const dummyJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0xff, 0xd9]);
  const pdfBytes = buildPdfFromJpegBytes(dummyJpeg);
  const text = new TextDecoder().decode(pdfBytes);
  assert.ok(text.startsWith('%PDF-1.4'));
  assert.ok(text.includes('/Subtype /Image'));
  assert.ok(text.includes('%%EOF'));
});

test('i18n registry lists 40 languages with RTL detection and honest fallbacks', () => {
  assert.ok(SUPPORTED_LANGUAGES.length >= 38);
  assert.equal(getLanguageMeta('ar').dir, 'rtl');
  assert.equal(getLanguageMeta('ur').dir, 'rtl');
  assert.equal(getLanguageMeta('he').dir, 'rtl');
  assert.equal(getLanguageMeta('hi').coverage, 'full');
  assert.equal(getLanguageMeta('en').coverage, 'full');
  assert.ok(getUiStrings('es').fallbackNotice.length > 0);
  assert.equal(getUiStrings('hi').fallbackNotice, '');
  assert.equal(getRegionalResource('IN').helpline, '1930');
  assert.ok(formatLocalizedNumber(1250, 'en').includes('1,250'));
});

test('Smart Scam Reporter routes calls to Sanchar Saathi, financial loss to 1930, and never invents complaint IDs', () => {
  assert.equal(INCIDENT_TYPES.length, 12);

  const phoneCheck = analyzePhonePattern('+91 9876543210');
  assert.equal(phoneCheck.validFormat, true);
  assert.ok(phoneCheck.clues.some((c) => c.toLowerCase().includes('never proves fraud')));

  const callIncident = analyzeScamIncident({
    type: 'sms',
    phoneNumber: '+91 9876543210',
    url: 'http://sbi-kyc.verify-demo.xyz',
    senderHandle: '',
    messageText: 'URGENT KYC suspended share OTP today',
    moneyLost: false,
    amountLost: '',
    dateObserved: '2026-12-26',
    region: 'IN',
  });
  assert.equal(callIncident.riskLevel, 'high');
  assert.equal(callIncident.primaryDestination.id, 'sanchar-saathi');

  const lossIncident = analyzeScamIncident({
    type: 'whatsapp',
    phoneNumber: '+91 9876543210',
    url: '',
    senderHandle: 'scam_group',
    messageText: 'Pay first to unlock VIP guaranteed profit',
    moneyLost: true,
    amountLost: '₹5,000',
    dateObserved: '2026-12-26',
    region: 'IN',
  });
  assert.equal(lossIncident.primaryDestination.id, 'cybercrime-1930');

  const draft = buildComplaintDraft(
    {
      type: 'whatsapp',
      phoneNumber: '+91 9876543210',
      url: '',
      senderHandle: 'scam_group',
      messageText: 'Pay first to unlock VIP guaranteed profit',
      moneyLost: true,
      amountLost: '₹5,000',
      dateObserved: '2026-12-26',
      region: 'IN',
    },
    lossIncident
  );
  assert.ok(draft.includes('No complaint ID has been generated'));
  assert.ok(draft.includes('₹5,000'));
  assert.ok(!/CSAI-/.test(draft));
});

test('Global Search Engine indexes all platform entities and supports typo tolerance', () => {
  const index = buildSearchIndex();
  assert.ok(index.length >= 60);
  const typoHit = searchPlatform(index, 'phishng', 'all', 'en');
  assert.ok(typoHit.length > 0);
  assert.ok(typoHit.some((r) => r.titleEn.toLowerCase().includes('phishing')));
  const reportHit = searchPlatform(index, 'sanchar saathi', 'all', 'en');
  assert.ok(reportHit.some((r) => r.view === 'report'));
  const onlyLabs = searchPlatform(index, '', 'lab', 'en');
  assert.ok(onlyLabs.length > 0 && onlyLabs.every((r) => r.category === 'lab'));
  const shaHit = searchPlatform(index, 'sha256', 'all', 'en');
  assert.ok(shaHit.some((r) => r.view === 'workbench'));
  const dmarcHit = searchPlatform(index, 'dmarc', 'all', 'en');
  assert.ok(dmarcHit.some((r) => r.view === 'workbench'));
});

test('URL analyzer flags mixed-script homograph domains and unusual ports without duplicates', () => {
  const homograph = analyzeUrl('https://p\u0430ypal.com:4444/signin');
  assert.ok(homograph.signals.some((s) => s.id === 'mixed-script'));
  assert.ok(homograph.signals.some((s) => s.id === 'unusual-port'));
  assert.equal(homograph.riskLevel, 'high');
  const ids = homograph.signals.map((s) => s.id);
  assert.equal(ids.length, new Set(ids).size);
});

test('File inspector catches RTLO spoofing, double extensions, and magic-byte mismatches', async () => {
  const peHeader = new Uint8Array([0x4d, 0x5a, 0x90, 0x00]);
  assert.equal(detectMagicByteType(peHeader), 'windows-pe');

  const spoofedPdf = inspectSuspiciousFile('invoice.pdf', peHeader, 2048);
  assert.equal(spoofedPdf.riskLevel, 'high');
  assert.ok(spoofedPdf.findings.length > 0);

  const doubleExt = inspectSuspiciousFile('statement.pdf.exe', peHeader, 1024);
  assert.equal(doubleExt.riskLevel, 'high');

  const rtloName = 'report\u202Efdp.exe';
  const rtloCheck = inspectSuspiciousFile(rtloName, peHeader, 512);
  assert.equal(rtloCheck.riskLevel, 'high');

  const cleanTxt = inspectSuspiciousFile('notes.txt', new TextEncoder().encode('hello'), 5);
  assert.equal(cleanTxt.riskLevel, 'low');

  const abcBytes = new TextEncoder().encode('abc');
  const hashes = await computeHashes(abcBytes.buffer);
  assert.equal(
    hashes.sha256,
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
  );
  assert.equal(hashes.sha1.length, 40);
});

test('HTTP security header auditor distinguishes weak vs strong configurations', () => {
  const weak = auditHttpHeaders('X-Frame-Options: ALLOWALL');
  assert.ok(weak.grade === 'C' || weak.grade === 'D');
  assert.ok(weak.score < 50);

  const strong = auditHttpHeaders(
    [
      "Content-Security-Policy: default-src 'self'",
      'Strict-Transport-Security: max-age=31536000; includeSubDomains',
      'X-Content-Type-Options: nosniff',
      'X-Frame-Options: DENY',
      'Referrer-Policy: strict-origin-when-cross-origin',
      'Permissions-Policy: camera=(), microphone=()',
    ].join('\n')
  );
  assert.equal(strong.grade, 'A');
  assert.equal(strong.score, 100);
});

test('DNS SPF/DMARC auditor evaluates permissive vs strict email auth policies', () => {
  const badSpf = auditDnsEmailAuth('v=spf1 +all');
  assert.equal(badSpf.protocol, 'spf');
  assert.equal(badSpf.status, 'danger');

  const goodSpf = auditDnsEmailAuth('v=spf1 include:_spf.example.com -all');
  assert.equal(goodSpf.protocol, 'spf');
  assert.equal(goodSpf.status, 'strong');

  const badDmarc = auditDnsEmailAuth('v=DMARC1; p=none');
  assert.equal(badDmarc.protocol, 'dmarc');
  assert.equal(badDmarc.status, 'danger');

  const goodDmarc = auditDnsEmailAuth('v=DMARC1; p=reject; rua=mailto:dmarc@example.com');
  assert.equal(goodDmarc.protocol, 'dmarc');
  assert.equal(goodDmarc.status, 'strong');
});

test('QR payload analyzer flags pre-filled UPI pay requests and dangerous URI schemes', () => {
  const upi = analyzeQrPayload('upi://pay?pa=demo@upi&pn=RefundDesk&am=4500');
  assert.equal(upi.kind, 'upi-payment');
  assert.ok(upi.riskLevel === 'caution' || upi.riskLevel === 'high');

  const jsQr = analyzeQrPayload('javascript:alert(1)');
  assert.equal(jsQr.riskLevel, 'high');

  const plainQr = analyzeQrPayload('Welcome to CyberShield AI workshop');
  assert.equal(plainQr.riskLevel, 'low');
});

test('Incident response playbooks include 6 bilingual time-ordered guides', () => {
  assert.equal(INCIDENT_PLAYBOOKS.length, 6);
  for (const pb of INCIDENT_PLAYBOOKS) {
    assert.ok(pb.steps.length >= 3);
    assert.ok(pb.title.en.length > 0 && pb.title.hi.length > 0);
  }
});

test('Enterprise positioning data is complete, bilingual, and discoverable via search', () => {
  assert.equal(PLATFORM_CAPABILITIES.length, 6);
  assert.equal(AUDIENCE_SOLUTIONS.length, 4);
  assert.deepEqual(
    AUDIENCE_SOLUTIONS.map((a) => a.id),
    ['businesses', 'startups', 'developers', 'individuals']
  );
  assert.equal(ARCHITECTURE_LAYERS.length, 4);
  assert.equal(PRICING_PLANS.length, 3);
  assert.equal(PRICING_PLANS[0].priceDisplay.en, '₹0 / Forever');
  assert.ok(TRUST_COMMITMENTS.length >= 5);

  for (const cap of PLATFORM_CAPABILITIES) {
    assert.ok(cap.title.en.length > 0 && cap.title.hi.length > 0);
    assert.ok(cap.highlights.length >= 3);
  }

  const index = buildSearchIndex();
  const pricingHit = searchPlatform(index, 'pricing', 'all', 'en');
  assert.ok(pricingHit.some((r) => r.view === 'solutions'));
  const archHit = searchPlatform(index, 'architecture', 'all', 'en');
  assert.ok(archHit.some((r) => r.view === 'solutions'));
});

test('Learning journeys and 8 competency domains compute accurate progress and next actions', () => {
  const courseIds = new Set(COURSES.map((c) => c.id));
  assert.equal(LEARNING_JOURNEYS.length, 4);
  for (const j of LEARNING_JOURNEYS) {
    assert.ok(j.courseIds.length >= 4);
    for (const cid of j.courseIds) {
      assert.ok(courseIds.has(cid), `Unknown courseId ${cid} in journey ${j.id}`);
    }
  }

  assert.equal(COMPETENCY_DOMAINS.length, 8);
  assert.deepEqual(
    COMPETENCY_DOMAINS.map((d) => d.id),
    [
      'phishing',
      'online-scams',
      'passwords',
      'social-engineering',
      'digital-privacy',
      'safe-browsing',
      'account-protection',
      'ai-deepfakes',
    ]
  );

  // Fresh state -> recommends first lesson of first course
  const fresh = calculateJourneyProgress('everyday', DEFAULT_APP_STATE, COURSES);
  assert.equal(fresh.nextAction.kind, 'lesson');
  assert.equal(fresh.nextAction.courseId, 'foundations');
  assert.equal(fresh.percent, 0);

  // All lessons of first course completed, quiz not passed -> recommends quiz
  const foundationsCourse = COURSES.find((c) => c.id === 'foundations')!;
  const afterLessonsState = {
    ...DEFAULT_APP_STATE,
    completedLessons: foundationsCourse.lessons.map((l) => l.id),
  };
  const quizStep = calculateJourneyProgress('everyday', afterLessonsState, COURSES);
  assert.equal(quizStep.nextAction.kind, 'quiz');
  assert.equal(quizStep.nextAction.courseId, 'foundations');

  // All journey courses + quizzes done, lab pending -> recommends lab
  const everyday = LEARNING_JOURNEYS.find((j) => j.id === 'everyday')!;
  const allJourneyLessons = COURSES.filter((c) => everyday.courseIds.includes(c.id)).flatMap((c) =>
    c.lessons.map((l) => l.id)
  );
  const allJourneyQuizzes = Object.fromEntries(everyday.courseIds.map((id) => [id, 90]));
  const labStep = calculateJourneyProgress(
    'everyday',
    { ...DEFAULT_APP_STATE, completedLessons: allJourneyLessons, quizBestScores: allJourneyQuizzes },
    COURSES
  );
  assert.equal(labStep.nextAction.kind, 'lab');

  // Recommended lab done too -> complete
  const doneStep = calculateJourneyProgress(
    'everyday',
    {
      ...DEFAULT_APP_STATE,
      completedLessons: allJourneyLessons,
      quizBestScores: allJourneyQuizzes,
      completedLabs: [everyday.recommendedLabId],
    },
    COURSES
  );
  assert.equal(doneStep.nextAction.kind, 'complete');
  assert.equal(doneStep.percent, 100);

  // Competency domain mastery reflects course lessons + quiz + checklists
  const aiCourse = COURSES.find((c) => c.id === 'ai-cybersecurity')!;
  const competencies = calculateCompetencyProgress(
    {
      ...DEFAULT_APP_STATE,
      completedLessons: aiCourse.lessons.map((l) => l.id),
      quizBestScores: { 'ai-cybersecurity': 100 },
    },
    COURSES
  );
  const aiDomain = competencies.find((c) => c.domain.id === 'ai-deepfakes')!;
  assert.equal(aiDomain.percent, 100);
  assert.equal(aiDomain.status, 'mastered');
});

test('buildQuizFeedbackSummary produces missed-question review and recommended lesson', () => {
  const course = COURSES[0];
  const wrongAnswers: Record<string, number> = {};
  course.finalQuiz.forEach((q, idx) => {
    wrongAnswers[q.id] = idx === 0 ? (q.correctIndex + 1) % q.options.length : q.correctIndex;
  });
  const feedback = buildQuizFeedbackSummary(course.finalQuiz, wrongAnswers, course.lessons.length);
  assert.equal(feedback.missedQuestions.length, 1);
  assert.equal(feedback.missedQuestions[0].index, 1);
  assert.equal(feedback.recommendedLessonIndex, 0);
  assert.ok(feedback.missedQuestions[0].explanation.en.length > 0);
  assert.ok(feedback.missedQuestions[0].explanation.hi.length > 0);
});

test('hydrateAppState validates malformed payloads and clamps numeric fields', () => {
  assert.deepEqual(hydrateAppState(null), DEFAULT_APP_STATE);
  assert.deepEqual(hydrateAppState(['not', 'an', 'object']), DEFAULT_APP_STATE);

  const hydrated = hydrateAppState({
    language: 'hi',
    locale: 'invalid-locale',
    region: 'MARS',
    learningGoal: 'unknown-goal',
    dailyGoalLessons: 99,
    completedLessons: ['l1', 'l1', '', 123],
    quizBestScores: { good: 88.4, over: 150, under: -12, bad: NaN, str: '90' },
    activeDates: ['2026-12-30', 'not-a-date'],
    certificates: [
      { id: 'broken' },
      {
        id: 'CSAI-2026-ABC234',
        courseId: 'foundations',
        courseTitleEn: 'Core Foundations',
        courseTitleHi: 'मूल नींव',
        learnerName: 'Asha',
        scorePercent: 95,
        issuedAt: '2026-12-30',
      },
    ],
    recentActivities: [
      { id: '1', kind: 'invalid-kind', label: 'bad', timestamp: '2026-12-30' },
      { id: '2', kind: 'lesson', label: 'Done', timestamp: '2026-12-30' },
    ],
  });

  assert.equal(hydrated.locale, 'en');
  assert.equal(hydrated.region, 'IN');
  assert.equal(hydrated.learningGoal, null);
  assert.equal(hydrated.dailyGoalLessons, 5);
  assert.deepEqual(hydrated.completedLessons, ['l1']);
  assert.deepEqual(hydrated.quizBestScores, { good: 88, over: 100, under: 0 });
  assert.deepEqual(hydrated.activeDates, ['2026-12-30']);
  assert.equal(hydrated.certificates.length, 1);
  assert.equal(hydrated.recentActivities.length, 1);
  assert.equal(hydrated.onboardingCompleted, true);
  assert.match(getLocalIsoDate(new Date(2026, 0, 5)), /^2026-01-05$/);
});

test('Gamification exposes 10 badges with progress counters and unlocks new domain badges', () => {
  const aiCourse = COURSES.find((c) => c.id === 'ai-cybersecurity')!;
  const state = {
    ...DEFAULT_APP_STATE,
    completedLabs: ['inbox-lab', 'url-lab'],
    completedLessons: ['scams-1', ...aiCourse.lessons.map((l) => l.id)],
    quizBestScores: { 'ai-cybersecurity': 85 },
    incidentStepsDone: ['s1', 's2', 's3', 's4', 's5'],
    activeDates: ['2026-12-26', '2026-12-25', '2026-12-24'],
  };
  const snap = calculateProgressSnapshot(state, 40, '2026-12-26');
  assert.equal(snap.badges.length, 10);
  assert.equal(snap.badges.find((b) => b.id === 'scam-spotter')?.unlocked, true);
  assert.equal(snap.badges.find((b) => b.id === 'deepfake-aware')?.unlocked, true);
  assert.equal(snap.badges.find((b) => b.id === 'streak-3')?.unlocked, true);
  assert.equal(snap.badges.find((b) => b.id === 'playbook-ready')?.unlocked, true);
  for (const badge of snap.badges) {
    assert.ok(badge.progressTarget >= 1);
    assert.ok(badge.progressCurrent <= badge.progressTarget);
  }
});

test('Security auditors catch weakened policies, anchored DNS prefixes, and UPI mandates', () => {
  const weakPolicies = auditHttpHeaders(
    [
      'Content-Security-Policy: upgrade-insecure-requests',
      'X-Content-Type-Options: nosniff-extra',
      'Referrer-Policy: no-referrer-when-downgrade',
      'Permissions-Policy: camera=*',
    ].join('\n')
  );
  const byName = new Map(weakPolicies.items.map((f) => [f.header, f.status]));
  assert.equal(byName.get('Content-Security-Policy'), 'weak');
  assert.equal(byName.get('X-Content-Type-Options'), 'weak');
  assert.equal(byName.get('Referrer-Policy'), 'weak');
  assert.equal(byName.get('Permissions-Policy'), 'weak');

  const prefixedSpf = auditDnsEmailAuth('note: v=spf1 -all');
  assert.equal(prefixedSpf.status, 'invalid');

  const missingP = auditDnsEmailAuth('v=DMARC1; rua=mailto:sec@example.com');
  assert.equal(missingP.status, 'invalid');

  const mandate = analyzeQrPayload('upi://mandate?pa=demo@upi&am=1500');
  assert.equal(mandate.kind, 'upi-payment');
  assert.ok(mandate.riskLevel === 'caution' || mandate.riskLevel === 'high');
});

test('Tutor keyword matcher uses word boundaries to avoid false substring hits', () => {
  const laptopMiss = matchTutorTopic('How do I clean my laptop screen?');
  assert.equal(laptopMiss.matched, false);

  const shoppingMiss = matchTutorTopic('I went shopping yesterday');
  assert.equal(shoppingMiss.matched, false);
});

test('Scam Reporter localizes assessments to Hindi and scopes India phone checks to IN region', () => {
  const usPhone = analyzePhonePattern('+1 555-234-5678', 'US');
  assert.ok(!usPhone.clues.some((c) => c.includes('140') || c.includes('TRAI')));

  const incident = {
    type: 'sms' as const,
    phoneNumber: '+91 9876543210',
    url: 'http://sbi-kyc.verify-demo.xyz',
    senderHandle: '',
    messageText: 'URGENT KYC suspended share OTP today',
    moneyLost: false,
    amountLost: '',
    dateObserved: '2026-12-26',
    region: 'IN' as const,
  };
  const hiAnalysis = analyzeScamIncident(incident, 'hi');
  assert.ok(hiAnalysis.reasons.some((r) => /[\u0900-\u097F]/.test(r)));
  const hiDraft = buildComplaintDraft(incident, hiAnalysis, 'hi');
  assert.ok(/[\u0900-\u097F]/.test(hiDraft));
  assert.ok(!/CSAI-/.test(hiDraft));
});

test('safeUrl blocks dangerous schemes and defangs suspicious URLs for safe sharing', () => {
  assert.equal(getSafeExternalHref('javascript:alert(1)'), null);
  assert.equal(getSafeExternalHref('data:text/html,<script>alert(1)</script>'), null);
  assert.equal(getSafeExternalHref('vbscript:msgbox(1)'), null);
  assert.equal(getSafeExternalHref('file:///etc/passwd'), null);
  assert.equal(getSafeExternalHref('not a valid url'), null);
  assert.equal(getSafeExternalHref('https://cybercrime.gov.in/'), 'https://cybercrime.gov.in/');
  assert.equal(getSafeExternalHref('http://example.com/path'), 'http://example.com/path');

  const defanged = defangUrl('https://sbi-kyc.example.xyz/login?a=1');
  assert.equal(defanged, 'hxxps://sbi-kyc[.]example[.]xyz/login?a=1');
  assert.equal(defangUrl('http://evil.test'), 'hxxp://evil[.]test');
});

test('Advanced URL analyzer parses multi-part TLDs, obfuscated IPs, hidden Unicode, homoglyphs, and open redirects', () => {
  const gov = analyzeUrl('https://portal.cybercrime.gov.in/report');
  assert.equal(gov.analysisEngine, 'rule-based');
  assert.equal(gov.anatomy?.registeredDomain, 'cybercrime.gov.in');
  assert.equal(gov.anatomy?.subdomain, 'portal');
  assert.equal(gov.defangedUrl, 'hxxps://portal[.]cybercrime[.]gov[.]in/report');
  assert.equal(gov.riskLevel, 'low');

  const hexIp = analyzeUrl('http://0x7f000001/login');
  assert.ok(hexIp.signals.some((s) => s.id === 'obfuscated-ip'));

  const zeroWidth = analyzeUrl('https://exam\u200Bple.com/verify');
  assert.ok(zeroWidth.signals.some((s) => s.id === 'hidden-unicode'));

  const homoglyph = analyzeUrl('https://paypa1-secure.example.xyz/signin');
  assert.ok(homoglyph.signals.some((s) => s.id.startsWith('brand-lookalike')));

  const redirect = analyzeUrl('https://example.com/auth?redirect=https://evil-demo.xyz/phish');
  assert.ok(redirect.signals.some((s) => s.id === 'open-redirect-param'));

  const oversized = analyzeUrl(`https://example.com/${'a'.repeat(2100)}`);
  assert.equal(oversized.riskLevel, 'caution');
  assert.ok(oversized.signals.some((s) => s.id === 'excessive-length'));
});

test('Phishing message analyzer supports channels, new scam rules, and embedded defanged URL findings', () => {
  const job = analyzePhishingMessage(
    'Part-time job work from home earn Rs 5000 daily! Forwarded many times — join our WhatsApp group now and visit http://task-vip.verify-demo.xyz/pay',
    'whatsapp'
  );
  assert.equal(job.analysisEngine, 'rule-based');
  assert.equal(job.channel, 'whatsapp');
  assert.equal(job.riskLevel, 'high');
  assert.ok(job.urlFindings.length === 1);
  assert.ok(job.urlFindings[0].defangedUrl.startsWith('hxxp://'));

  const invest = analyzePhishingMessage(
    'Guaranteed double profit crypto trading group! Deposit USDT today for 100% return.',
    'general'
  );
  assert.ok(invest.matches.some((m) => m.id === 'investment-crypto-scam'));

  const emergency = analyzePhishingMessage(
    'Hi mom I am in the hospital, lost my phone, send money urgently to this new number.',
    'sms'
  );
  assert.ok(emergency.matches.some((m) => m.id === 'family-emergency-impersonation'));

  const extortion = analyzePhishingMessage(
    'I recorded your webcam video and will leak your private photos unless you pay ransom now.',
    'email'
  );
  assert.ok(extortion.matches.some((m) => m.id === 'blackmail-extortion'));
});

test('Password analyzer flags leet-speak, phone numbers, and generates strong sample passphrases', () => {
  assert.equal(analyzePassword('p@ssw0rd123').analysisEngine, 'local-math');
  assert.equal(analyzePassword('p@ssw0rd123').level, 'weak');
  assert.equal(analyzePassword('1ndia@123').level, 'weak');

  const withPhone = analyzePassword('MyCode9876543210!');
  assert.ok(withPhone.warningsEn.some((w) => w.toLowerCase().includes('phone')));

  const sample = generateSafeSamplePassphrase(4);
  assert.ok(sample.length >= 18);
  const sampleEval = analyzePassword(sample);
  assert.ok(sampleEval.level === 'strong' || sampleEval.level === 'very-strong');
});

test('Scam reporter includes upi-qr category, evidence checklist, and defangs URLs in drafts', () => {
  assert.ok(INCIDENT_TYPES.some((t) => t.id === 'upi-qr'));

  const incident = {
    type: 'upi-qr' as const,
    phoneNumber: '+91 9876543210',
    url: 'http://upi-refund.alert-demo.xyz/claim',
    senderHandle: '@refund_desk',
    messageText: 'Scan this QR code and enter your UPI PIN to receive refund',
    moneyLost: true,
    amountLost: '₹2,500',
    dateObserved: '2026-12-30',
    region: 'IN' as const,
    evidence: {
      screenshots: true,
      utrNoted: true,
      senderSaved: false,
      bankNotified: true,
    },
  };
  const assessment = analyzeScamIncident(incident, 'en');
  assert.equal(assessment.analysisEngine, 'rule-based');
  assert.equal(assessment.primaryDestination.id, 'cybercrime-1930');

  const draftEn = buildComplaintDraft(incident, assessment, 'en');
  assert.ok(draftEn.includes('hxxp://upi-refund[.]alert-demo[.]xyz/claim'));
  assert.ok(draftEn.includes('Evidence Ready'));
  assert.ok(draftEn.includes('[x] Screenshots'));
  assert.ok(!draftEn.includes('Call log / phone number / sender handle saved'));
  assert.ok(draftEn.includes('Not AI'));

  const draftHi = buildComplaintDraft(incident, assessment, 'hi');
  assert.ok(draftHi.includes('hxxp://upi-refund[.]alert-demo[.]xyz/claim'));
  assert.ok(draftHi.includes('संकलित साक्ष्य'));
});

