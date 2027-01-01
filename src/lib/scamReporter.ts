import { analyzePhishingMessage } from './phishingAnalyzer';
import { analyzeUrl } from './urlAnalyzer';
import { defangUrl } from './safeUrl';
import type { Language, RegionCode } from '../types';
import { getRegionalResource } from './i18n';

export type IncidentType =
  | 'mobile-number'
  | 'whatsapp'
  | 'sms'
  | 'call'
  | 'upi-qr'
  | 'website'
  | 'phishing-link'
  | 'customer-support'
  | 'shopping'
  | 'job-internship'
  | 'investment'
  | 'impersonation';

export interface IncidentTypeOption {
  id: IncidentType;
  en: string;
  hi: string;
  communicationChannel: boolean;
}

export const INCIDENT_TYPES: IncidentTypeOption[] = [
  { id: 'mobile-number', en: 'Suspicious mobile number', hi: 'संदिग्ध मोबाइल नंबर', communicationChannel: true },
  { id: 'whatsapp', en: 'WhatsApp message', hi: 'WhatsApp संदेश', communicationChannel: true },
  { id: 'sms', en: 'SMS message', hi: 'SMS संदेश', communicationChannel: true },
  { id: 'call', en: 'Suspicious call', hi: 'संदिग्ध कॉल', communicationChannel: true },
  { id: 'upi-qr', en: 'UPI / QR code fraud', hi: 'UPI / QR कोड ठगी', communicationChannel: false },
  { id: 'website', en: 'Fraudulent website', hi: 'फ़र्ज़ी वेबसाइट', communicationChannel: false },
  { id: 'phishing-link', en: 'Phishing link', hi: 'फ़िशिंग लिंक', communicationChannel: false },
  { id: 'customer-support', en: 'Fake customer support message', hi: 'नकली कस्टमर सपोर्ट संदेश', communicationChannel: true },
  { id: 'shopping', en: 'Online shopping scam', hi: 'ऑनलाइन शॉपिंग ठगी', communicationChannel: false },
  { id: 'job-internship', en: 'Job or internship scam', hi: 'नौकरी / इंटर्नशिप ठगी', communicationChannel: false },
  { id: 'investment', en: 'Investment / trading scam', hi: 'निवेश / ट्रेडिंग ठगी', communicationChannel: false },
  { id: 'impersonation', en: 'Impersonation (police/bank/family)', hi: 'नकली अधिकारी / परिजन बनकर ठगी', communicationChannel: true },
];

export interface ScamEvidenceChecklist {
  screenshots?: boolean;
  utrNoted?: boolean;
  senderSaved?: boolean;
  bankNotified?: boolean;
}

export interface ScamIncidentInput {
  type: IncidentType;
  phoneNumber: string;
  url: string;
  senderHandle: string;
  messageText: string;
  moneyLost: boolean;
  amountLost: string;
  dateObserved: string;
  region: RegionCode;
  evidence?: ScamEvidenceChecklist;
}

export interface ReportingDestination {
  id: 'sanchar-saathi' | 'cybercrime-1930' | 'regional';
  name: string;
  url: string;
  helpline?: string;
  reasonEn: string;
  reasonHi: string;
}

export interface ScamAssessment {
  riskLevel: 'low' | 'suspicious' | 'high';
  riskScore: number;
  analysisEngine: 'rule-based';
  patterns: string[];
  reasons: string[];
  safetyRecommendations: string[];
  destinations: ReportingDestination[];
  primaryDestination: ReportingDestination;
  disclaimer: string;
}

const CONTEXT_PATTERNS: {
  id: string;
  re: RegExp;
  labelEn: string;
  labelHi: string;
  weight: number;
  phishingCategoryHint?: string;
}[] = [
  {
    id: 'fee-upfront',
    re: /\b(registration fee|deposit first|prepaid task|processing fee|clearance fee|security deposit|pay first)\b/i,
    labelEn: 'Requests an upfront fee or deposit',
    labelHi: 'अग्रिम शुल्क या जमा राशि की माँग',
    weight: 28,
    phishingCategoryHint: 'payment',
  },
  {
    id: 'guaranteed-return',
    re: /\b(guaranteed profit|double your money|daily return|risk[- ]?free|100% return|vip group|ipo allotment)\b/i,
    labelEn: 'Promises guaranteed or unrealistic returns',
    labelHi: 'गारंटीड या अवास्तविक मुनाफ़े का वादा',
    weight: 28,
    phishingCategoryHint: 'reward',
  },
  {
    id: 'fake-support',
    re: /\b(customer care|helpline number|refund link|cashback claim|anydesk|teamviewer|rustdesk|quicksupport)\b/i,
    labelEn: 'Impersonates support or asks for remote-access apps',
    labelHi: 'नकली सपोर्ट या रिमोट-एक्सेस ऐप की माँग',
    weight: 30,
    phishingCategoryHint: 'remote',
  },
  {
    id: 'shopping-deal',
    re: /\b(90% off|cod unavailable|limited stock|free iphone|pay advance|delivery fee)\b/i,
    labelEn: 'High-pressure shopping or advance-payment lure',
    labelHi: 'शॉपिंग या अग्रिम भुगतान का दबाव भरा प्रलोभन',
    weight: 22,
  },
  {
    id: 'impersonation-id',
    re: /\b(cbi|police|customs|narcotics|aadhaar blocked|pan suspend|electricity disconnect|digital arrest)\b/i,
    labelEn: 'Impersonation or legal/service threat',
    labelHi: 'नकली अधिकारी या कानूनी/सेवा बंद करने की धमकी',
    weight: 32,
    phishingCategoryHint: 'threat',
  },
  {
    id: 'apk-file',
    re: /\.apk\b|\b(install app|update file|wedding card|e[- ]?challan)\b/i,
    labelEn: 'Mentions sideloaded APK or suspicious file download',
    labelHi: 'संदिग्ध APK या अनजान फ़ाइल डाउनलोड का ज़िक्र',
    weight: 26,
    phishingCategoryHint: 'apk',
  },
];

export function analyzePhonePattern(
  rawPhone: string,
  region: RegionCode = 'IN',
  language: Language = 'en'
): { validFormat: boolean; clues: string[]; weight: number } {
  const cleaned = rawPhone.replace(/[\s\-()]/g, '');
  if (!cleaned) return { validFormat: false, clues: [], weight: 0 };

  const hi = language === 'hi';
  const clues: string[] = [];
  let weight = 0;

  if (!/^\+?\d{7,15}$/.test(cleaned)) {
    clues.push(
      hi
        ? 'नंबर का प्रारूप असामान्य या अधूरा है; कॉल बैक करने से पहले पुष्टि करें।'
        : 'Number format is unusual or incomplete; verify before calling back.'
    );
    weight += 12;
    return { validFormat: false, clues, weight };
  }

  const digitsOnly = cleaned.replace(/\D/g, '');
  if (region === 'IN') {
    if (/^140\d{7,}$/.test(digitsOnly)) {
      clues.push(
        hi
          ? 'यह भारत में 140-श्रृंखला का टेलीमार्केटिंग नंबर है; असली बैंक OTP या केवाईसी के लिए इस तरह कॉल नहीं करते।'
          : 'Uses 140-series telemarketing prefix in India; legitimate banks generally notify via registered SMS headers, not unsolicited calls demanding OTPs.'
      );
      weight += 10;
    } else if (cleaned.startsWith('+') && !cleaned.startsWith('+91')) {
      clues.push(
        hi
          ? 'अंतरराष्ट्रीय देश कोड का उपयोग हुआ है; अनपेक्षित बैंक, पुलिस या कूरियर दावों से सावधान रहें।'
          : 'Uses an international country code; treat unexpected banking, police, or courier claims cautiously.'
      );
      weight += 16;
    } else if (/^(\+91)?[6-9]\d{9}$/.test(cleaned)) {
      clues.push(
        hi
          ? 'यह सामान्य 10 अंकों का निजी मोबाइल नंबर है — बैंक या सरकारी विभाग निजी नंबर से OTP या शुल्क नहीं माँगते।'
          : 'Matches standard 10-digit personal mobile format — banks, utilities, and government agencies rarely ask for OTPs or fees from personal numbers.'
      );
      weight += 14;
    }
  } else {
    clues.push(
      hi
        ? 'अपेक्षित क्षेत्र से बाहर के अनपेक्षित बैंक या सरकारी कॉल की पुष्टि हमेशा आधिकारिक वेबसाइट पर दिए नंबर से करें।'
        : 'Verify unexpected banking, tax, or law-enforcement calls using the official number published on the organization’s website.'
    );
    weight += 6;
  }

  clues.push(
    hi
      ? 'यहाँ कोई लाइव टेलीकॉम डेटाबेस जाँच नहीं होती। केवल नंबर प्रारूप से धोखाधड़ी साबित नहीं होती।'
      : 'No live telecom database check is performed here. A number format alone never proves fraud without verified evidence.'
  );
  return { validFormat: true, clues, weight };
}

export function selectReportingDestinations(
  input: ScamIncidentInput
): ReportingDestination[] {
  if (input.region !== 'IN') {
    const reg = getRegionalResource(input.region);
    return [
      {
        id: 'regional',
        name: reg.agency,
        url: reg.portalUrl,
        helpline: reg.helpline,
        reasonEn: reg.note,
        reasonHi: reg.note,
      },
    ];
  }

  const sanchar: ReportingDestination = {
    id: 'sanchar-saathi',
    name: 'Sanchar Saathi / Chakshu (Department of Telecommunications)',
    url: 'https://sancharsaathi.gov.in/',
    reasonEn: 'Recommended for suspected spam/fraud calls, SMS, WhatsApp messages, and suspicious mobile numbers (especially before money is lost).',
    reasonHi: 'संदिग्ध कॉल, SMS, WhatsApp संदेश और मोबाइल नंबर की रिपोर्ट (विशेषकर पैसे जाने से पहले) के लिए उपयुक्त।',
  };

  const cyber1930: ReportingDestination = {
    id: 'cybercrime-1930',
    name: 'National Cyber Crime Reporting Portal',
    url: 'https://cybercrime.gov.in/',
    helpline: '1930',
    reasonEn: 'Recommended for financial cyber fraud, phishing links, fake shopping/investment/job scams, impersonation, or whenever money or account data was lost.',
    reasonHi: 'वित्तीय ठगी, फ़िशिंग लिंक, नकली शॉपिंग/निवेश/जॉब ठगी या पैसे/खाते की हानि होने पर तुरंत 1930 और इस पोर्टल का उपयोग करें।',
  };

  const typeMeta = INCIDENT_TYPES.find((t) => t.id === input.type);
  if (input.moneyLost) {
    return [cyber1930, sanchar];
  }
  if (typeMeta?.communicationChannel) {
    return [sanchar, cyber1930];
  }
  return [cyber1930, sanchar];
}

export function analyzeScamIncident(
  input: ScamIncidentInput,
  language: Language = 'en'
): ScamAssessment {
  const hi = language === 'hi';
  const patterns: string[] = [];
  const reasons: string[] = [];
  let score = 0;

  if (input.moneyLost) {
    score += 45;
    patterns.push(hi ? 'उपयोगकर्ता द्वारा वित्तीय हानि दर्ज' : 'Financial loss reported by user');
    reasons.push(
      hi
        ? 'आपने पैसे जाने की संभावना बताई है—तुरंत अपने बैंक और आधिकारिक रिपोर्टिंग माध्यमों से संपर्क करें।'
        : 'You indicated money may have been lost—act quickly with your bank and official reporting channels.'
    );
  }

  if (input.url.trim()) {
    const urlRes = analyzeUrl(input.url.trim());
    if (urlRes.riskLevel === 'high' || urlRes.riskLevel === 'caution') {
      score += Math.min(45, urlRes.riskScore);
      for (const s of urlRes.signals.slice(0, 4)) {
        patterns.push(`URL: ${hi ? s.titleHi : s.titleEn}`);
      }
      reasons.push(
        hi
          ? `दिए गए लिंक में ${urlRes.signals.length} संरचनात्मक चेतावनी संकेत मिले।`
          : `The submitted link triggered ${urlRes.signals.length} structural warning indicator(s).`
      );
    }
  }

  if (input.messageText.trim()) {
    const msgRes = analyzePhishingMessage(input.messageText);
    const matchedCategoriesText = msgRes.matches.map((m) => m.categoryEn.toLowerCase()).join(' ');

    if (msgRes.riskLevel === 'high' || msgRes.riskLevel === 'suspicious') {
      score += Math.min(45, msgRes.score);
      for (const m of msgRes.matches.slice(0, 4)) {
        patterns.push(`${hi ? 'संदेश' : 'Message'}: ${hi ? m.categoryHi : m.categoryEn}`);
      }
      reasons.push(
        hi
          ? `संदेश टेक्स्ट में ${msgRes.matches.length} सामान्य दबाव/छल पैटर्न मिले।`
          : `Message text matched ${msgRes.matches.length} common manipulation pattern(s).`
      );
    }

    // Deduplicate overlapping signal weights with phishingAnalyzer so the same phrase is not counted twice
    for (const cp of CONTEXT_PATTERNS) {
      if (cp.re.test(input.messageText)) {
        const label = hi ? cp.labelHi : cp.labelEn;
        if (!patterns.includes(label)) {
          patterns.push(label);
        }
        const alreadyScored =
          Boolean(cp.phishingCategoryHint) &&
          matchedCategoriesText.includes(cp.phishingCategoryHint!);
        if (!alreadyScored) {
          score += Math.min(cp.weight, 22);
        }
      }
    }
  }

  if (input.phoneNumber.trim()) {
    const phoneRes = analyzePhonePattern(input.phoneNumber, input.region, language);
    score += phoneRes.weight;
    for (const c of phoneRes.clues) {
      reasons.push(c);
    }
  }

  if (
    ['impersonation', 'investment', 'job-internship', 'customer-support'].includes(input.type) &&
    !input.messageText.trim() &&
    !input.url.trim() &&
    !input.phoneNumber.trim()
  ) {
    score += 18;
    reasons.push(
      hi
        ? 'अधिक स्पष्ट पैटर्न विश्लेषण के लिए संदेश टेक्स्ट, लिंक या मोबाइल नंबर जोड़ें।'
        : 'Add message text, a link, or a phone number to get a clearer pattern-based assessment.'
    );
  }

  const boundedScore = Math.min(100, score);
  const riskLevel: ScamAssessment['riskLevel'] =
    boundedScore >= 50 ? 'high' : boundedScore >= 22 ? 'suspicious' : 'low';

  if (patterns.length === 0) {
    reasons.push(
      hi
        ? 'स्थानीय रूप से कोई गंभीर जोखिम संकेत नहीं मिला। फिर भी आधिकारिक ऐप या नंबर से स्वतंत्र पुष्टि अवश्य करें।'
        : 'No strong high-risk keywords or malformed URL signals were matched locally. Still verify independently through official apps or phone numbers.'
    );
  }

  const safetyRecommendations = hi
    ? [
        'कभी भी OTP, UPI पिन, CVV, पासवर्ड या रिमोट-एक्सेस कोड साझा न करें।',
        'अनपेक्षित संदेशों में दिए नंबर पर कॉल बैक या लिंक पर क्लिक न करें।',
        'ब्लॉक करने से पहले स्क्रीनशॉट, कॉल लॉग, चैट और बैंक UTR संख्या सुरक्षित रखें।',
        'दावों की पुष्टि सीधे आधिकारिक ऐप, बैंक कार्ड पर दिए नंबर या सरकारी पोर्टल से करें।',
      ]
    : [
        'Never share OTPs, UPI PINs, CVVs, passwords, or remote-access codes.',
        'Do not call back numbers or click links contained inside unexpected alerts.',
        'Save screenshots, call logs, chat text, and bank UTR/transaction references before blocking.',
        'Verify claims directly using the official app, bank card number, or government portal.',
      ];

  if (input.moneyLost) {
    safetyRecommendations.unshift(
      hi
        ? 'तुरंत अपने बैंक/पेमेंट ऐप की फ़्रॉड डेस्क से संपर्क करके खाता या लेनदेन फ़्रीज़ करने का अनुरोध करें।'
        : 'Contact your bank/payment app fraud desk immediately to request a freeze or dispute.'
    );
  }

  const destinations = selectReportingDestinations(input);

  return {
    riskLevel,
    riskScore: boundedScore,
    analysisEngine: 'rule-based',
    patterns,
    reasons,
    safetyRecommendations,
    destinations,
    primaryDestination: destinations[0],
    disclaimer: hi
      ? 'यह केवल शैक्षिक व पैटर्न-आधारित आकलन है। CyberShield AI लाइव टेलीकॉम/पुलिस डेटाबेस की जाँच नहीं करता, बिना प्रमाण किसी नंबर को धोखेबाज़ घोषित नहीं करता और आपकी ओर से शिकायत दर्ज नहीं करता।'
      : 'Educational heuristic assessment only. CyberShield AI never checks live telecom/police registries, never declares a phone number definitively fraudulent without verified evidence, and never submits complaints on your behalf.',
  };
}

export function buildComplaintDraft(
  input: ScamIncidentInput,
  assessment: ScamAssessment,
  language: Language = 'en'
): string {
  const hi = language === 'hi';
  const typeObj = INCIDENT_TYPES.find((t) => t.id === input.type);
  const typeLabel = typeObj ? typeObj[language] : input.type;

  const safeDefangedUrl = input.url.trim() ? defangUrl(input.url.trim()) : '';
  const ev = input.evidence;
  const evidenceLinesHi: string[] = [];
  const evidenceLinesEn: string[] = [];
  if (ev?.screenshots) {
    evidenceLinesHi.push('- [✓] संदेश / प्रोफ़ाइल के स्क्रीनशॉट सुरक्षित किए गए');
    evidenceLinesEn.push('- [x] Screenshots of messages / profile saved');
  }
  if (ev?.utrNoted) {
    evidenceLinesHi.push('- [✓] बैंक UTR / लेन-देन संख्या नोट की गई');
    evidenceLinesEn.push('- [x] Bank UTR / transaction reference ID noted');
  }
  if (ev?.senderSaved) {
    evidenceLinesHi.push('- [✓] कॉल लॉग / मोबाइल नंबर / हैंडल सुरक्षित किया गया');
    evidenceLinesEn.push('- [x] Call log / phone number / sender handle saved');
  }
  if (ev?.bankNotified) {
    evidenceLinesHi.push('- [✓] बैंक या पेमेंट ऐप को सूचित किया गया');
    evidenceLinesEn.push('- [x] Bank or payment provider notified');
  }

  if (hi) {
    return [
      '=== संदिग्ध साइबर ठगी रिपोर्ट ड्राफ्ट (समीक्षा हेतु) ===',
      `घटना श्रेणी: ${typeLabel}`,
      `देखी गई तिथि: ${input.dateObserved || '[सही तिथि व समय दर्ज करें]'}`,
      `अनुशंसित आधिकारिक पोर्टल: ${assessment.primaryDestination.name} (${assessment.primaryDestination.url})`,
      '',
      '--- उपयोगकर्ता द्वारा दिए गए विवरण ---',
      `संदिग्ध मोबाइल नंबर: ${input.phoneNumber.trim() || '[दर्ज नहीं]'}`,
      `भेजने वाले का हैंडल / नाम: ${input.senderHandle.trim() || '[दर्ज नहीं]'}`,
      `संदिग्ध लिंक (असुरक्षित क्लिक रोकने हेतु सुरक्षित रूप में): ${safeDefangedUrl || '[दर्ज नहीं]'}`,
      `वित्तीय हानि: ${input.moneyLost ? `हाँ (${input.amountLost.trim() || 'राशि स्वयं भरें'})` : 'नहीं'}`,
      '',
      '--- संदेश / कॉल सारांश ---',
      input.messageText.trim() || '[यहाँ SMS/WhatsApp टेक्स्ट या कॉल सारांश पेस्ट करें]',
      '',
      '--- नियम-आधारित स्थानीय संकेत (AI नहीं — जमा करने से पहले जाँचें) ---',
      assessment.patterns.length > 0
        ? assessment.patterns.map((p) => `- ${p}`).join('\n')
        : '- [कोई स्वचालित संकेत नहीं मिला; संदेह का कारण स्वयं लिखें]',
      ...(evidenceLinesHi.length > 0 ? ['', '--- संकलित साक्ष्य (उपयोगकर्ता द्वारा चिह्नित) ---', ...evidenceLinesHi] : []),
      '',
      '--- व्यक्तिगत रूप से जमा करने से पहले चेकलिस्ट ---',
      '- स्क्रीनशॉट, कॉल लॉग और लागू हो तो बैंक UTR/रेफ़रेंस संख्या संलग्न करें।',
      '- प्रत्येक पंक्ति की सत्यता जाँचें और असत्यापित जानकारी हटा दें।',
      '- केवल आधिकारिक सरकारी पोर्टल पर स्वयं शिकायत जमा करें।',
      '',
      'नोट: यह ड्राफ्ट आपके ब्राउज़र में स्थानीय रूप से तैयार किया गया है। कोई शिकायत ID नहीं बनाई गई है और कोई रिपोर्ट जमा नहीं की गई है।',
    ].join('\n');
  }

  const lines: string[] = [
    '=== SUSPECTED CYBER SCAM REPORT DRAFT (FOR USER REVIEW) ===',
    `Incident Category: ${typeLabel}`,
    `Date Observed: ${input.dateObserved || '[Enter exact date & time]'}`,
    `Recommended Official Portal: ${assessment.primaryDestination.name} (${assessment.primaryDestination.url})`,
    '',
    '--- User-Supplied Details ---',
    `Suspicious Mobile Number: ${input.phoneNumber.trim() || '[Not provided]'}`,
    `Sender / Profile Handle: ${input.senderHandle.trim() || '[Not provided]'}`,
    `Suspicious Link (Defanged for safe sharing): ${safeDefangedUrl || '[Not provided]'}`,
    `Financial Loss Reported: ${input.moneyLost ? `Yes (${input.amountLost.trim() || 'amount to be filled by user'})` : 'No'}`,
    '',
    '--- Message / Call Summary (User-Supplied) ---',
    input.messageText.trim() || '[Paste the exact SMS/WhatsApp text or call summary here]',
    '',
    '--- Rule-Based Local Indicators (Not AI — Verify Before Submitting) ---',
    assessment.patterns.length > 0
      ? assessment.patterns.map((p) => `- ${p}`).join('\n')
      : '- [No automated pattern alerts; describe why this felt suspicious]',
    ...(evidenceLinesEn.length > 0 ? ['', '--- Evidence Ready (User Checked) ---', ...evidenceLinesEn] : []),
    '',
    '--- Checklist Before Personal Submission ---',
    '- Attach screenshots, call logs, and bank UTR/reference IDs if applicable.',
    '- Review every line above for factual accuracy. Remove anything unverified.',
    '- Submit personally through the official government portal (OTP/CAPTCHA must be completed by you).',
    '',
    'Note: Draft prepared locally inside your browser by CyberShield AI. No complaint ID has been generated and no report has been submitted.',
  ];
  return lines.join('\n');
}
