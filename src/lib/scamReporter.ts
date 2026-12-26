import { analyzePhishingMessage } from './phishingAnalyzer';
import { analyzeUrl } from './urlAnalyzer';
import type { RegionCode } from '../types';
import { getRegionalResource } from './i18n';

export type IncidentType =
  | 'mobile-number'
  | 'whatsapp'
  | 'sms'
  | 'call'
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
  { id: 'website', en: 'Fraudulent website', hi: 'फ़र्ज़ी वेबसाइट', communicationChannel: false },
  { id: 'phishing-link', en: 'Phishing link', hi: 'फ़िशिंग लिंक', communicationChannel: false },
  { id: 'customer-support', en: 'Fake customer support message', hi: 'नकली कस्टमर सपोर्ट संदेश', communicationChannel: true },
  { id: 'shopping', en: 'Online shopping scam', hi: 'ऑनलाइन शॉपिंग ठगी', communicationChannel: false },
  { id: 'job-internship', en: 'Job or internship scam', hi: 'नौकरी / इंटर्नशिप ठगी', communicationChannel: false },
  { id: 'investment', en: 'Investment / trading scam', hi: 'निवेश / ट्रेडिंग ठगी', communicationChannel: false },
  { id: 'impersonation', en: 'Impersonation (police/bank/family)', hi: 'नकली अधिकारी / परिजन बनकर ठगी', communicationChannel: true },
];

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
  patterns: string[];
  reasons: string[];
  safetyRecommendations: string[];
  destinations: ReportingDestination[];
  primaryDestination: ReportingDestination;
  disclaimer: string;
}

const CONTEXT_PATTERNS: { id: string; re: RegExp; label: string; weight: number }[] = [
  { id: 'fee-upfront', re: /\b(registration fee|deposit first|prepaid task|processing fee|clearance fee|security deposit|pay first)\b/i, label: 'Requests an upfront fee or deposit', weight: 28 },
  { id: 'guaranteed-return', re: /\b(guaranteed profit|double your money|daily return|risk[- ]?free|100% return|vip group|ipo allotment)\b/i, label: 'Promises guaranteed or unrealistic returns', weight: 28 },
  { id: 'fake-support', re: /\b(customer care|helpline number|refund link|cashback claim|anydesk|teamviewer|rustdesk|quicksupport)\b/i, label: 'Impersonates support or asks for remote-access apps', weight: 30 },
  { id: 'shopping-deal', re: /\b(90% off|cod unavailable|limited stock|free iphone|pay advance|delivery fee)\b/i, label: 'High-pressure shopping or advance-payment lure', weight: 22 },
  { id: 'impersonation-id', re: /\b(cbi|police|customs|narcotics|aadhaar blocked|pan suspend|electricity disconnect|digital arrest)\b/i, label: 'Impersonation or legal/service threat', weight: 32 },
  { id: 'apk-file', re: /\.apk\b|\b(install app|update file|wedding card|e[- ]?challan)\b/i, label: 'Mentions sideloaded APK or suspicious file download', weight: 26 },
];

export function analyzePhonePattern(rawPhone: string): { validFormat: boolean; clues: string[]; weight: number } {
  const cleaned = rawPhone.replace(/[\s\-()]/g, '');
  if (!cleaned) return { validFormat: false, clues: [], weight: 0 };

  const clues: string[] = [];
  let weight = 0;

  if (!/^\+?\d{7,15}$/.test(cleaned)) {
    clues.push('Number format is unusual or incomplete; verify before calling back.');
    weight += 12;
    return { validFormat: false, clues, weight };
  }

  // Indian consumer check: never claim a number is fraudulent without verified evidence
  const digitsOnly = cleaned.replace(/\D/g, '');
  if (/^140\d{7,}$/.test(digitsOnly)) {
    clues.push('Uses 140-series telemarketing prefix in India; legitimate banks generally notify via registered SMS headers, not unsolicited calls demanding OTPs.');
    weight += 10;
  } else if (cleaned.startsWith('+') && !cleaned.startsWith('+91')) {
    clues.push('Uses an international country code; treat unexpected banking, police, or courier claims cautiously.');
    weight += 16;
  } else if (/^(\+91)?[6-9]\d{9}$/.test(cleaned)) {
    clues.push('Matches standard 10-digit personal mobile format — banks, utilities, and government agencies rarely ask for OTPs or fees from personal numbers.');
    weight += 14;
  }

  clues.push('No live telecom database check is performed here. A number format alone never proves fraud without verified evidence.');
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

export function analyzeScamIncident(input: ScamIncidentInput): ScamAssessment {
  const patterns: string[] = [];
  const reasons: string[] = [];
  let score = 0;

  if (input.moneyLost) {
    score += 45;
    patterns.push('Financial loss reported by user');
    reasons.push('You indicated money may have been lost—act quickly with your bank and official reporting channels.');
  }

  if (input.url.trim()) {
    const urlRes = analyzeUrl(input.url.trim());
    if (urlRes.riskLevel === 'high' || urlRes.riskLevel === 'caution') {
      score += Math.min(45, urlRes.riskScore);
      for (const s of urlRes.signals.slice(0, 4)) {
        patterns.push(`URL: ${s.titleEn}`);
      }
      reasons.push(`The submitted link triggered ${urlRes.signals.length} structural warning indicator(s).`);
    }
  }

  if (input.messageText.trim()) {
    const msgRes = analyzePhishingMessage(input.messageText);
    if (msgRes.riskLevel === 'high' || msgRes.riskLevel === 'suspicious') {
      score += Math.min(45, msgRes.score);
      for (const m of msgRes.matches.slice(0, 4)) {
        patterns.push(`Message: ${m.categoryEn}`);
      }
      reasons.push(`Message text matched ${msgRes.matches.length} common manipulation pattern(s).`);
    }

    for (const cp of CONTEXT_PATTERNS) {
      if (cp.re.test(input.messageText)) {
        score += cp.weight;
        if (!patterns.includes(cp.label)) {
          patterns.push(cp.label);
        }
      }
    }
  }

  if (input.phoneNumber.trim()) {
    const phoneRes = analyzePhonePattern(input.phoneNumber);
    score += phoneRes.weight;
    for (const c of phoneRes.clues) {
      reasons.push(c);
    }
  }

  if (['impersonation', 'investment', 'job-internship', 'customer-support'].includes(input.type) && !input.messageText.trim() && !input.url.trim() && !input.phoneNumber.trim()) {
    score += 18;
    reasons.push('Add message text, a link, or a phone number to get a clearer pattern-based assessment.');
  }

  const boundedScore = Math.min(100, score);
  const riskLevel: ScamAssessment['riskLevel'] =
    boundedScore >= 50 ? 'high' : boundedScore >= 22 ? 'suspicious' : 'low';

  if (patterns.length === 0) {
    reasons.push('No strong high-risk keywords or malformed URL signals were matched locally. Still verify independently through official apps or phone numbers.');
  }

  const safetyRecommendations = [
    'Never share OTPs, UPI PINs, CVVs, passwords, or remote-access codes.',
    'Do not call back numbers or click links contained inside unexpected alerts.',
    'Save screenshots, call logs, chat text, and bank UTR/transaction references before blocking.',
    'Verify claims directly using the official app, bank card number, or government portal.',
  ];
  if (input.moneyLost) {
    safetyRecommendations.unshift('Contact your bank/payment app fraud desk immediately to request a freeze or dispute.');
  }

  const destinations = selectReportingDestinations(input);

  return {
    riskLevel,
    riskScore: boundedScore,
    patterns,
    reasons,
    safetyRecommendations,
    destinations,
    primaryDestination: destinations[0],
    disclaimer:
      'Educational heuristic assessment only. CyberShield AI never checks live telecom/police registries, never declares a phone number definitively fraudulent without verified evidence, and never submits complaints on your behalf.',
  };
}

export function buildComplaintDraft(
  input: ScamIncidentInput,
  assessment: ScamAssessment
): string {
  const typeLabel = INCIDENT_TYPES.find((t) => t.id === input.type)?.en ?? input.type;
  const lines: string[] = [
    '=== SUSPECTED CYBER SCAM REPORT DRAFT (FOR USER REVIEW) ===',
    `Incident Category: ${typeLabel}`,
    `Date Observed: ${input.dateObserved || '[Enter exact date & time]'}`,
    `Recommended Official Portal: ${assessment.primaryDestination.name} (${assessment.primaryDestination.url})`,
    '',
    '--- User-Supplied Details ---',
    `Suspicious Mobile Number: ${input.phoneNumber.trim() || '[Not provided]'}`,
    `Sender / Profile Handle: ${input.senderHandle.trim() || '[Not provided]'}`,
    `Suspicious Link / Website: ${input.url.trim() || '[Not provided]'}`,
    `Financial Loss Reported: ${input.moneyLost ? `Yes (${input.amountLost.trim() || 'amount to be filled by user'})` : 'No'}`,
    '',
    '--- Message / Call Summary (User-Supplied) ---',
    input.messageText.trim() || '[Paste the exact SMS/WhatsApp text or call summary here]',
    '',
    '--- Automated Local Indicators Observed (Verify Before Submitting) ---',
    assessment.patterns.length > 0
      ? assessment.patterns.map((p) => `- ${p}`).join('\n')
      : '- [No automated pattern alerts; describe why this felt suspicious]',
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
