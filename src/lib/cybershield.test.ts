import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeUrl } from './urlAnalyzer';
import { analyzePhishingMessage } from './phishingAnalyzer';
import { analyzePassword } from './passwordAnalyzer';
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
import { DEFAULT_APP_STATE } from './storage';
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
  assert.equal(INCIDENT_TYPES.length, 11);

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
