export type UrlRiskLevel = 'low' | 'caution' | 'high' | 'invalid';

export interface UrlCheckSignal {
  id: string;
  severity: 'info' | 'warning' | 'danger';
  titleEn: string;
  titleHi: string;
  detailEn: string;
  detailHi: string;
  points: number;
}

export interface UrlAnalysisResult {
  valid: boolean;
  normalizedUrl: string;
  hostname: string;
  protocol: string;
  riskLevel: UrlRiskLevel;
  riskScore: number; // 0-100 heuristic risk indicator, NOT malware detection
  signals: UrlCheckSignal[];
  recommendationEn: string;
  recommendationHi: string;
  errorEn?: string;
  errorHi?: string;
}

const SUSPICIOUS_TLDS = new Set([
  '.xyz', '.top', '.click', '.zip', '.mov', '.tk', '.ml', '.gq', '.cf', '.ga',
  '.buzz', '.monster', '.shop', '.loan', '.support', '.win', '.vip', '.cfd',
]);

const URL_SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'rb.gy', 'is.gd', 'cutt.ly', 'shorturl.at',
  'ow.ly', 'goo.gl', 'tiny.cc', 'rebrand.ly',
]);

const BRAND_TOKENS: { token: string; officialDomains: string[] }[] = [
  { token: 'sbi', officialDomains: ['onlinesbi.sbi', 'sbi.co.in'] },
  { token: 'hdfc', officialDomains: ['hdfcbank.com'] },
  { token: 'icici', officialDomains: ['icicibank.com'] },
  { token: 'axis', officialDomains: ['axisbank.com'] },
  { token: 'paytm', officialDomains: ['paytm.com'] },
  { token: 'phonepe', officialDomains: ['phonepe.com'] },
  { token: 'uidai', officialDomains: ['uidai.gov.in'] },
  { token: 'incometax', officialDomains: ['incometax.gov.in'] },
  { token: 'parivahan', officialDomains: ['parivahan.gov.in'] },
  { token: 'epfo', officialDomains: ['epfindia.gov.in'] },
  { token: 'amazon', officialDomains: ['amazon.in', 'amazon.com'] },
  { token: 'flipkart', officialDomains: ['flipkart.com'] },
  { token: 'google', officialDomains: ['google.com', 'google.co.in'] },
  { token: 'microsoft', officialDomains: ['microsoft.com', 'live.com'] },
  { token: 'whatsapp', officialDomains: ['whatsapp.com'] },
  { token: 'instagram', officialDomains: ['instagram.com'] },
];

const LURE_KEYWORDS = [
  'kyc', 'verify', 'verification', 'unlock', 'suspend', 'blocked', 'reward',
  'lottery', 'cashback', 'refund', 'free-gift', 'login-secure', 'update-pan',
  'electricity-bill', 'fastag', 'apk-download', 'otp', 'urgent', 'claim-now',
];

const EXECUTABLE_EXTENSIONS = ['.apk', '.exe', '.scr', '.bat', '.msi', '.cmd', '.vbs', '.js'];

function isIpLiteral(hostname: string): boolean {
  const ipv4 = /^(?:\d{1,3}\.){3}\d{1,3}$/;
  if (ipv4.test(hostname)) {
    const parts = hostname.split('.').map(Number);
    return parts.every((n) => n >= 0 && n <= 255);
  }
  return hostname.startsWith('[') && hostname.endsWith(']');
}

function matchesOfficialDomain(hostname: string, officialDomains: string[]): boolean {
  const clean = hostname.toLowerCase();
  return officialDomains.some((dom) => clean === dom || clean.endsWith(`.${dom}`));
}

export function analyzeUrl(rawInput: string): UrlAnalysisResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      valid: false,
      normalizedUrl: '',
      hostname: '',
      protocol: '',
      riskLevel: 'invalid',
      riskScore: 0,
      signals: [],
      recommendationEn: 'Enter a full web address such as https://example.com to inspect structural indicators.',
      recommendationHi: 'जाँच के लिए कृपया पूरा वेब पता जैसे https://example.com दर्ज करें।',
      errorEn: 'Please enter a URL to check.',
      errorHi: 'कृपया जाँच करने के लिए एक लिंक (URL) दर्ज करें।',
    };
  }

  // Block dangerous non-web schemes explicitly
  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) {
    return {
      valid: false,
      normalizedUrl: trimmed,
      hostname: '',
      protocol: trimmed.split(':')[0].toLowerCase() + ':',
      riskLevel: 'high',
      riskScore: 95,
      signals: [
        {
          id: 'dangerous-scheme',
          severity: 'danger',
          titleEn: 'Non-web executable scheme detected',
          titleHi: 'गैर-वेब खतरनाक स्कीम मिली',
          detailEn: 'Addresses starting with javascript:, data:, vbscript:, or file: can execute unintended actions or access local resources. Never open them from messages.',
          detailHi: 'javascript:, data:, vbscript:, या file: से शुरू होने वाले लिंक असुरक्षित हो सकते हैं। संदेशों से मिले ऐसे लिंक कभी न खोलें।',
          points: 95,
        },
      ],
      recommendationEn: 'Do not open or paste this address into your browser bar.',
      recommendationHi: 'इस पते को अपने ब्राउज़र में कभी न खोलें और न ही पेस्ट करें।',
    };
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      valid: false,
      normalizedUrl: trimmed,
      hostname: '',
      protocol: '',
      riskLevel: 'invalid',
      riskScore: 0,
      signals: [],
      recommendationEn: 'Check for typos, missing dots, or extra spaces in the link.',
      recommendationHi: 'लिंक में अतिरिक्त स्थान या गलत अक्षर तो नहीं हैं, कृपया जाँचें।',
      errorEn: 'That does not look like a valid web address.',
      errorHi: 'यह एक मान्य वेब पता (URL) नहीं लग रहा है।',
    };
  }

  if (!parsed.hostname || (!parsed.hostname.includes('.') && !isIpLiteral(parsed.hostname))) {
    return {
      valid: false,
      normalizedUrl: parsed.href,
      hostname: parsed.hostname,
      protocol: parsed.protocol,
      riskLevel: 'invalid',
      riskScore: 0,
      signals: [],
      recommendationEn: 'Include a complete domain name such as example.com.',
      recommendationHi: 'कृपया पूरा डोमेन नाम (जैसे example.com) दर्ज करें।',
      errorEn: 'The link is missing a valid domain extension.',
      errorHi: 'लिंक में मान्य डोमेन एक्सटेंशन नहीं है।',
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  const fullLower = (hostname + parsed.pathname + parsed.search).toLowerCase();
  const signals: UrlCheckSignal[] = [];

  if (parsed.protocol === 'http:') {
    signals.push({
      id: 'http-insecure',
      severity: 'warning',
      titleEn: 'Unencrypted HTTP connection',
      titleHi: 'असुरक्षित HTTP कनेक्शन',
      detailEn: 'This link uses HTTP instead of HTTPS. Data sent on HTTP sites is not encrypted in transit.',
      detailHi: 'यह लिंक HTTPS के बजाय HTTP का उपयोग करता है। HTTP साइट पर भेजा गया डेटा सुरक्षित (एन्क्रिप्टेड) नहीं होता।',
      points: 20,
    });
  }

  if (isIpLiteral(hostname)) {
    signals.push({
      id: 'ip-address',
      severity: 'danger',
      titleEn: 'Uses a raw IP address instead of a domain name',
      titleHi: 'डोमेन नाम के बजाय सीधे IP पते का उपयोग',
      detailEn: 'Legitimate banks, shops, and government portals rarely ask users to sign in via a numeric IP address.',
      detailHi: 'असली बैंक, शॉपिंग साइट या सरकारी पोर्टल शायद ही कभी सीधे IP पते पर लॉगिन करवाते हैं।',
      points: 35,
    });
  }

  // Mixed Latin + Cyrillic/Greek script spoofing (check raw host before URL punycode conversion)
  const rawHost = trimmed
    .replace(/^[a-z][a-z0-9+.-]*:\/\//i, '')
    .split(/[/?#]/)[0]
    .replace(/^[^@]*@/, '')
    .replace(/:\d+$/, '');
  const hasLatin = /[a-z]/i.test(rawHost) || /[a-z]/i.test(hostname);
  const hasCyrillicOrGreek =
    /[\u0400-\u04ff\u0370-\u03ff]/.test(rawHost) || /[\u0400-\u04ff\u0370-\u03ff]/.test(hostname);
  if (hasLatin && hasCyrillicOrGreek) {
    signals.push({
      id: 'mixed-script',
      severity: 'danger',
      titleEn: 'Mixed-script lookalike characters in hostname',
      titleHi: 'डोमेन में मिश्रित लिपि वाले नकली अक्षर मिले',
      detailEn: 'This hostname mixes Latin letters with Cyrillic or Greek characters—a classic homograph spoofing technique.',
      detailHi: 'इस पते में अंग्रेज़ी अक्षरों के साथ सिरिलिक/ग्रीक अक्षर मिलाए गए हैं, जो धोखाधड़ी का स्पष्ट संकेत है।',
      points: 45,
    });
  }

  if (parsed.username || parsed.password || trimmed.includes('@')) {
    signals.push({
      id: 'at-symbol-trick',
      severity: 'danger',
      titleEn: 'Contains @ symbol in the link',
      titleHi: 'लिंक में @ चिह्न मौजूद है',
      detailEn: 'Attackers place a trusted brand before "@" so browsers ignore it and load a different domain after "@".',
      detailHi: 'धोखेबाज़ "@" से पहले भरोसेमंद नाम लिखते हैं, जबकि ब्राउज़र असल में "@" के बाद वाली अलग साइट खोलता है।',
      points: 40,
    });
  }

  if (hostname.includes('xn--')) {
    signals.push({
      id: 'punycode',
      severity: 'danger',
      titleEn: 'Internationalized / Punycode domain (xn--)',
      titleHi: 'प्यूनीकोड / समान दिखने वाला डोमेन (xn--)',
      detailEn: 'Punycode can disguise lookalike characters from another alphabet to imitate a well-known website.',
      detailHi: 'प्यूनीकोड का उपयोग मिलते-जुलते अक्षरों से किसी प्रसिद्ध वेबसाइट की नकल बनाने के लिए किया जा सकता है।',
      points: 35,
    });
  }

  const labelCount = hostname.split('.').length;
  if (labelCount >= 4 && !isIpLiteral(hostname)) {
    signals.push({
      id: 'many-subdomains',
      severity: 'warning',
      titleEn: 'Unusually deep subdomain chain',
      titleHi: 'असामान्य रूप से कई सबडोमेन',
      detailEn: `This address has ${labelCount} domain parts. Scammers often hide the real domain at the end after familiar words.`,
      detailHi: `इस पते में ${labelCount} भाग हैं। धोखेबाज़ अक्सर असली डोमेन को परिचित शब्दों के पीछे छुपा देते हैं।`,
      points: 20,
    });
  }

  if (URL_SHORTENERS.has(hostname) || URL_SHORTENERS.has(hostname.replace(/^www\./, ''))) {
    signals.push({
      id: 'url-shortener',
      severity: 'warning',
      titleEn: 'Shortened link hides the true destination',
      titleHi: 'छोटा (Shortened) लिंक असली मंज़िल छुपाता है',
      detailEn: 'URL shorteners mask where a link really goes. Do not trust shortened links from unknown SMS, WhatsApp, or email senders.',
      detailHi: 'शॉर्ट लिंक यह छुपा देते हैं कि आप वास्तव में किस वेबसाइट पर जा रहे हैं। अनजान संदेशों के शॉर्ट लिंक पर क्लिक न करें।',
      points: 22,
    });
  }

  for (const tld of SUSPICIOUS_TLDS) {
    if (hostname.endsWith(tld)) {
      signals.push({
        id: `risky-tld-${tld}`,
        severity: 'warning',
        titleEn: `Low-cost / frequently abused domain ending (${tld})`,
        titleHi: `अक्सर दुरुपयोग होने वाला डोमेन एक्सटेंशन (${tld})`,
        detailEn: 'While some legitimate sites use this ending, it is also frequently registered for temporary phishing campaigns.',
        detailHi: 'यद्यपि कुछ सही साइटें इसका उपयोग करती हैं, लेकिन अस्थायी फ़िशिंग के लिए भी इस डोमेन का उपयोग बहुत होता है।',
        points: 18,
      });
      break;
    }
  }

  // Brand impersonation heuristic
  for (const entry of BRAND_TOKENS) {
    if (hostname.includes(entry.token) && !matchesOfficialDomain(hostname, entry.officialDomains)) {
      signals.push({
        id: `brand-lookalike-${entry.token}`,
        severity: 'danger',
        titleEn: `Contains "${entry.token}" outside known official domain`,
        titleHi: `आधिकारिक डोमेन के बाहर "${entry.token}" शब्द का उपयोग`,
        detailEn: `The word "${entry.token}" appears in ${hostname}, which does not match commonly listed official domains (${entry.officialDomains.join(', ')}). Verify independently before entering details.`,
        detailHi: `${hostname} में "${entry.token}" शामिल है, जो इसके आधिकारिक डोमेन (${entry.officialDomains.join(', ')}) से मेल नहीं खाता। कोई भी जानकारी डालने से पहले अलग से पुष्टि करें।`,
        points: 35,
      });
      break;
    }
  }

  const matchedLures = LURE_KEYWORDS.filter((kw) => fullLower.includes(kw));
  if (matchedLures.length > 0) {
    signals.push({
      id: 'lure-keywords',
      severity: matchedLures.length >= 2 ? 'danger' : 'warning',
      titleEn: 'Urgency or sensitive-action wording in link',
      titleHi: 'लिंक में जल्दबाज़ी या संवेदनशील कार्रवाई वाले शब्द',
      detailEn: `Matched terms: ${matchedLures.slice(0, 4).join(', ')}. Phishing links commonly use KYC, refund, OTP, or suspension cues.`,
      detailHi: `मिले शब्द: ${matchedLures.slice(0, 4).join(', ')}। फ़िशिंग लिंक अक्सर KYC, रिफ़ंड, OTP या खाता बंद होने जैसी शब्दावली का उपयोग करते हैं।`,
      points: matchedLures.length >= 2 ? 28 : 15,
    });
  }

  const lowerPath = parsed.pathname.toLowerCase();
  const matchedExt = EXECUTABLE_EXTENSIONS.find((ext) => lowerPath.endsWith(ext));
  if (matchedExt) {
    signals.push({
      id: 'executable-download',
      severity: 'danger',
      titleEn: `Direct app/file download link (${matchedExt})`,
      titleHi: `सीधे ऐप या फ़ाइल डाउनलोड का लिंक (${matchedExt})`,
      detailEn: 'Unexpected APK or executable downloads outside official app stores are a common source of banking malware.',
      detailHi: 'आधिकारिक ऐप स्टोर के बाहर से APK या प्रोग्राम फ़ाइल डाउनलोड करना बैंकिंग मैलवेयर का बड़ा कारण है।',
      points: 38,
    });
  }

  if (parsed.port && parsed.port !== '80' && parsed.port !== '443') {
    signals.push({
      id: 'unusual-port',
      severity: 'warning',
      titleEn: `Non-standard network port (:${parsed.port})`,
      titleHi: `असामान्य नेटवर्क पोर्ट (:${parsed.port})`,
      detailEn: 'Everyday websites normally use default ports 80 or 443. Unusual ports in public links deserve caution.',
      detailHi: 'सामान्य वेबसाइटें पोर्ट 80 या 443 का उपयोग करती हैं। सार्वजनिक लिंक में असामान्य पोर्ट पर सावधानी बरतें।',
      points: 18,
    });
  }

  if (trimmed.length > 100) {
    signals.push({
      id: 'long-url',
      severity: 'info',
      titleEn: `Long link (${trimmed.length} characters)`,
      titleHi: `बहुत लंबा लिंक (${trimmed.length} अक्षर)`,
      detailEn: 'Long URLs can hide suspicious parameters or tracking tokens on small mobile screens.',
      detailHi: 'छोटे मोबाइल स्क्रीन पर लंबे लिंक संदिग्ध जानकारी या असली डोमेन छुपा सकते हैं।',
      points: 8,
    });
  }

  const rawPoints = signals.reduce((sum, s) => sum + s.points, 0);
  const riskScore = Math.min(100, rawPoints);

  let riskLevel: UrlRiskLevel = 'low';
  let recommendationEn =
    'No obvious structural red flags were found by our offline checks. Still verify the sender and confirm you expected this link before entering passwords or payments.';
  let recommendationHi =
    'हमारी ऑफ़लाइन जाँच में कोई स्पष्ट संरचनात्मक खतरा नहीं दिखा। फिर भी पासवर्ड या भुगतान विवरण डालने से पहले भेजने वाले की पुष्टि करें।';

  if (riskScore >= 50) {
    riskLevel = 'high';
    recommendationEn =
      'Multiple high-risk structural indicators found. Do not click, sign in, download files, or share OTPs. Visit the organization’s official website directly by typing its address yourself.';
    recommendationHi =
      'इस लिंक में कई उच्च-जोखिम वाले संकेत मिले हैं। इस पर क्लिक न करें, लॉगिन या डाउनलोड न करें और OTP साझा न करें। आधिकारिक वेबसाइट को सीधे स्वयं टाइप करके खोलें।';
  } else if (riskScore >= 18) {
    riskLevel = 'caution';
    recommendationEn =
      'Some caution indicators were spotted. Independently verify this link through an official app or trusted contact before opening it.';
    recommendationHi =
      'कुछ सावधानी वाले संकेत मिले हैं। इसे खोलने से पहले आधिकारिक ऐप या भरोसेमंद संपर्क माध्यम से पुष्टि करें।';
  }

  return {
    valid: true,
    normalizedUrl: parsed.href,
    hostname,
    protocol: parsed.protocol,
    riskLevel,
    riskScore,
    signals,
    recommendationEn,
    recommendationHi,
  };
}
