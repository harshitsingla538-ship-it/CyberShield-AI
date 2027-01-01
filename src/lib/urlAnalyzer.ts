import { defangUrl } from './safeUrl';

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

export interface UrlAnatomy {
  protocol: string;
  subdomain: string;
  registeredDomain: string;
  port: string;
  path: string;
  queryParamCount: number;
}

export interface UrlAnalysisResult {
  valid: boolean;
  normalizedUrl: string;
  defangedUrl: string;
  hostname: string;
  protocol: string;
  riskLevel: UrlRiskLevel;
  riskScore: number; // 0-100 heuristic risk indicator, NOT malware detection
  analysisEngine: 'rule-based';
  confidence: 'high' | 'medium' | 'low';
  anatomy: UrlAnatomy | null;
  signals: UrlCheckSignal[];
  whatToDoEn: string[];
  whatToDoHi: string[];
  recommendationEn: string;
  recommendationHi: string;
  errorEn?: string;
  errorHi?: string;
}

const SUSPICIOUS_TLDS = new Set([
  '.xyz', '.top', '.click', '.zip', '.mov', '.tk', '.ml', '.gq', '.cf', '.ga',
  '.buzz', '.monster', '.shop', '.loan', '.support', '.win', '.vip', '.cfd',
  '.cyou', '.rest', '.icu', '.work', '.live', '.info',
]);

const URL_SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'rb.gy', 'is.gd', 'cutt.ly', 'shorturl.at',
  'ow.ly', 'goo.gl', 'tiny.cc', 'rebrand.ly', 't.ly', 'short.io', 'bl.ink',
]);

const MULTI_PART_TLDS = new Set([
  'co.in', 'gov.in', 'nic.in', 'ac.in', 'edu.in', 'org.in', 'net.in', 'res.in',
  'co.uk', 'gov.uk', 'org.uk', 'ac.uk', 'com.au', 'gov.au', 'co.jp', 'com.sg',
]);

const BRAND_TOKENS: { token: string; officialDomains: string[] }[] = [
  { token: 'sbi', officialDomains: ['onlinesbi.sbi', 'sbi.co.in', 'sbi.bank'] },
  { token: 'hdfc', officialDomains: ['hdfcbank.com', 'hdfc.com'] },
  { token: 'icici', officialDomains: ['icicibank.com'] },
  { token: 'axis', officialDomains: ['axisbank.com'] },
  { token: 'kotak', officialDomains: ['kotak.com'] },
  { token: 'pnb', officialDomains: ['pnbindia.in'] },
  { token: 'paytm', officialDomains: ['paytm.com'] },
  { token: 'phonepe', officialDomains: ['phonepe.com'] },
  { token: 'gpay', officialDomains: ['pay.google.com', 'google.com'] },
  { token: 'npci', officialDomains: ['npci.org.in'] },
  { token: 'uidai', officialDomains: ['uidai.gov.in'] },
  { token: 'incometax', officialDomains: ['incometax.gov.in'] },
  { token: 'parivahan', officialDomains: ['parivahan.gov.in'] },
  { token: 'epfo', officialDomains: ['epfindia.gov.in'] },
  { token: 'indiapost', officialDomains: ['indiapost.gov.in'] },
  { token: 'amazon', officialDomains: ['amazon.in', 'amazon.com'] },
  { token: 'flipkart', officialDomains: ['flipkart.com'] },
  { token: 'google', officialDomains: ['google.com', 'google.co.in'] },
  { token: 'microsoft', officialDomains: ['microsoft.com', 'live.com', 'office.com'] },
  { token: 'paypal', officialDomains: ['paypal.com'] },
  { token: 'apple', officialDomains: ['apple.com', 'icloud.com'] },
  { token: 'whatsapp', officialDomains: ['whatsapp.com'] },
  { token: 'telegram', officialDomains: ['telegram.org', 't.me'] },
  { token: 'instagram', officialDomains: ['instagram.com'] },
];

const LURE_KEYWORDS = [
  'kyc', 'verify', 'verification', 'unlock', 'suspend', 'blocked', 'reward',
  'lottery', 'cashback', 'refund', 'free-gift', 'login-secure', 'update-pan',
  'electricity-bill', 'fastag', 'apk-download', 'otp', 'urgent', 'claim-now',
  'echallan', 'e-challan', 'webmail', 'reset-password', 'secure-login',
  'investment-vip', 'job-offer', 'bonus',
];

const EXECUTABLE_EXTENSIONS = ['.apk', '.exe', '.scr', '.bat', '.msi', '.cmd', '.vbs', '.js', '.ps1', '.hta', '.dmg', '.jar'];
const REDIRECT_PARAM_NAMES = new Set(['redirect', 'redirect_uri', 'redirect_url', 'url', 'next', 'return', 'returnurl', 'continue', 'dest', 'destination', 'goto', 'target']);

function isIpLiteral(hostname: string): boolean {
  const ipv4 = /^(?:\d{1,3}\.){3}\d{1,3}$/;
  if (ipv4.test(hostname)) {
    const parts = hostname.split('.').map(Number);
    return parts.every((n) => n >= 0 && n <= 255);
  }
  return hostname.startsWith('[') && hostname.endsWith(']');
}

function isObfuscatedNumericIp(rawHost: string): boolean {
  const clean = rawHost.replace(/\.$/, '').toLowerCase();
  if (/^0x[0-9a-f]+$/i.test(clean)) return true; // hex IP e.g. 0x7f000001
  if (/^\d{8,10}$/.test(clean)) return true; // decimal integer IP e.g. 2130706433
  if (/^(0\d+|0x[0-9a-f]+)(\.(0\d+|0x[0-9a-f]+|\d+)){3}$/i.test(clean)) return true; // octal/mixed
  return false;
}

function normalizeLookalikes(text: string): string {
  return text
    .toLowerCase()
    .replace(/0/g, 'o')
    .replace(/1/g, 'l')
    .replace(/3/g, 'e')
    .replace(/5/g, 's')
    .replace(/rn/g, 'm')
    .replace(/vv/g, 'w');
}

function splitHostnameAnatomy(hostname: string): { subdomain: string; registeredDomain: string } {
  if (isIpLiteral(hostname)) {
    return { subdomain: '', registeredDomain: hostname };
  }
  const labels = hostname.split('.').filter(Boolean);
  if (labels.length <= 2) {
    return { subdomain: '', registeredDomain: hostname };
  }
  const lastTwo = `${labels[labels.length - 2]}.${labels[labels.length - 1]}`;
  const takeCount = MULTI_PART_TLDS.has(lastTwo) ? 3 : 2;
  if (labels.length <= takeCount) {
    return { subdomain: '', registeredDomain: hostname };
  }
  return {
    subdomain: labels.slice(0, labels.length - takeCount).join('.'),
    registeredDomain: labels.slice(labels.length - takeCount).join('.'),
  };
}

function matchesOfficialDomain(hostname: string, officialDomains: string[]): boolean {
  const clean = hostname.toLowerCase();
  return officialDomains.some((dom) => clean === dom || clean.endsWith(`.${dom}`));
}

export function analyzeUrl(rawInput: string): UrlAnalysisResult {
  const trimmed = rawInput.trim();
  const baseEmpty: Pick<UrlAnalysisResult, 'analysisEngine' | 'confidence' | 'anatomy' | 'whatToDoEn' | 'whatToDoHi' | 'defangedUrl'> = {
    analysisEngine: 'rule-based',
    confidence: 'low',
    anatomy: null,
    defangedUrl: defangUrl(trimmed),
    whatToDoEn: [],
    whatToDoHi: [],
  };

  if (!trimmed) {
    return {
      ...baseEmpty,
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

  if (trimmed.length > 2048) {
    return {
      ...baseEmpty,
      defangedUrl: defangUrl(trimmed.slice(0, 120)) + '…',
      valid: false,
      normalizedUrl: '',
      hostname: '',
      protocol: '',
      riskLevel: 'caution',
      riskScore: 30,
      confidence: 'medium',
      signals: [
        {
          id: 'excessive-length',
          severity: 'warning',
          titleEn: 'URL exceeds safe inspection length (2,048+ characters)',
          titleHi: 'लिंक अत्यधिक लंबा है (2,048+ अक्षर)',
          detailEn: 'Extremely long links are sometimes used to hide tracking payloads or confuse browsers and users.',
          detailHi: 'अत्यधिक लंबे लिंक असली डोमेन छुपाने या उपयोगकर्ता को भ्रमित करने के लिए उपयोग किए जा सकते हैं।',
          points: 30,
        },
      ],
      whatToDoEn: ['Do not open excessively long links from unexpected messages.'],
      whatToDoHi: ['अनपेक्षित संदेशों में आए अत्यधिक लंबे लिंक न खोलें।'],
      recommendationEn: 'Avoid opening this unusually long address.',
      recommendationHi: 'इस असामान्य रूप से लंबे पते को खोलने से बचें।',
      errorEn: 'Link is too long to inspect safely.',
      errorHi: 'सुरक्षित विश्लेषण के लिए यह लिंक बहुत लंबा है।',
    };
  }

  // Block dangerous non-web schemes explicitly
  if (/^(javascript|data|vbscript|file|blob):/i.test(trimmed)) {
    return {
      ...baseEmpty,
      valid: false,
      normalizedUrl: trimmed,
      hostname: '',
      protocol: trimmed.split(':')[0].toLowerCase() + ':',
      riskLevel: 'high',
      riskScore: 95,
      confidence: 'high',
      signals: [
        {
          id: 'dangerous-scheme',
          severity: 'danger',
          titleEn: 'Non-web executable scheme detected',
          titleHi: 'गैर-वेब खतरनाक स्कीम मिली',
          detailEn: 'Addresses starting with javascript:, data:, vbscript:, file:, or blob: can execute unintended actions or open local content. Never open them from messages.',
          detailHi: 'javascript:, data:, vbscript:, file:, या blob: से शुरू होने वाले लिंक असुरक्षित हो सकते हैं। संदेशों से मिले ऐसे लिंक कभी न खोलें।',
          points: 95,
        },
      ],
      whatToDoEn: [
        'Do not paste this address into your browser bar or click it.',
        'Delete or report the message where this link appeared.',
      ],
      whatToDoHi: [
        'इस पते को ब्राउज़र में कभी न खोलें और न ही पेस्ट करें।',
        'जिस संदेश में यह लिंक आया है उसे हटा दें या रिपोर्ट करें।',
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
      ...baseEmpty,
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

  const rawHost = trimmed
    .replace(/^[a-z][a-z0-9+.-]*:\/\//i, '')
    .split(/[/?#]/)[0]
    .replace(/^[^@]*@/, '')
    .replace(/:\d+$/, '');

  const isObfuscatedHost = isObfuscatedNumericIp(rawHost);

  if (!parsed.hostname || (!parsed.hostname.includes('.') && !isIpLiteral(parsed.hostname) && !isObfuscatedHost)) {
    return {
      ...baseEmpty,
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
  const { subdomain, registeredDomain } = splitHostnameAnatomy(hostname);

  const anatomy: UrlAnatomy = {
    protocol: parsed.protocol,
    subdomain,
    registeredDomain,
    port: parsed.port || '',
    path: parsed.pathname || '/',
    queryParamCount: Array.from(parsed.searchParams.keys()).length,
  };

  if (parsed.protocol === 'http:') {
    signals.push({
      id: 'http-insecure',
      severity: 'warning',
      titleEn: 'Unencrypted HTTP connection',
      titleHi: 'असुरक्षित HTTP कनेक्शन',
      detailEn: 'This link uses HTTP instead of HTTPS. Data entered on HTTP sites is transmitted unencrypted and can be intercepted or tampered with.',
      detailHi: 'यह लिंक HTTPS के बजाय HTTP का उपयोग करता है। HTTP साइट पर भेजा गया डेटा एन्क्रिप्टेड नहीं होता।',
      points: 20,
    });
  }

  if (isObfuscatedHost) {
    signals.push({
      id: 'obfuscated-ip',
      severity: 'danger',
      titleEn: 'Obfuscated numeric/hex IP address',
      titleHi: 'छिपा हुआ संख्यात्मक/हेक्स IP पता',
      detailEn: 'The hostname encodes an IP address in hex, octal, or integer notation—often used to bypass simple filters.',
      detailHi: 'इस लिंक में IP पता हेक्स या असामान्य संख्यात्मक रूप में छुपाया गया है।',
      points: 45,
    });
  } else if (isIpLiteral(hostname)) {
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

  if (/[\u200b-\u200f\u202a-\u202e\ufeff]/.test(trimmed)) {
    signals.push({
      id: 'hidden-unicode',
      severity: 'danger',
      titleEn: 'Hidden zero-width or direction-override characters',
      titleHi: 'लिंक में छिपे हुए अदृश्य Unicode अक्षर मिले',
      detailEn: 'Invisible characters can disguise the true spelling or direction of a web address.',
      detailHi: 'अदृश्य अक्षर वेब पते की असली वर्तनी या दिशा को छुपा सकते हैं।',
      points: 42,
    });
  }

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

  const subdomainParts = subdomain ? subdomain.split('.').filter(Boolean) : [];
  if (subdomainParts.length >= 2 && !isIpLiteral(hostname)) {
    signals.push({
      id: 'many-subdomains',
      severity: 'warning',
      titleEn: 'Unusually deep subdomain chain',
      titleHi: 'असामान्य रूप से कई सबडोमेन',
      detailEn: `This address stacks ${subdomainParts.length} subdomains ahead of the true registered domain ("${registeredDomain}"). Scammers often hide real domains behind familiar decoy words.`,
      detailHi: `इस पते में असली डोमेन ("${registeredDomain}") के पहले ${subdomainParts.length} सबडोमेन हैं। धोखेबाज़ असली डोमेन को परिचित शब्दों के पीछे छुपाते हैं।`,
      points: 20,
    });
  }

  const hyphenCount = (hostname.match(/-/g) ?? []).length;
  if (hyphenCount >= 3 && !hostname.includes('xn--')) {
    signals.push({
      id: 'hyphen-packing',
      severity: 'warning',
      titleEn: `Multiple hyphens in hostname (${hyphenCount})`,
      titleHi: `डोमेन नाम में कई हाइफ़न (-) मौजूद (${hyphenCount})`,
      detailEn: 'Temporary phishing sites frequently join brand and urgency words with several hyphens (e.g. bank-kyc-update-now).',
      detailHi: 'फ़िशिंग साइटें अक्सर ब्रांड और जल्दबाज़ी वाले शब्दों को कई हाइफ़न से जोड़ती हैं।',
      points: 16,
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

  // Brand impersonation heuristic (exact token + normalized digit/homoglyph lookalike)
  const normalizedHost = normalizeLookalikes(hostname);
  for (const entry of BRAND_TOKENS) {
    if (matchesOfficialDomain(hostname, entry.officialDomains)) continue;
    const directHit = hostname.includes(entry.token);
    const homoglyphHit = !directHit && entry.token.length >= 4 && normalizedHost.includes(entry.token);
    if (directHit || homoglyphHit) {
      signals.push({
        id: `brand-lookalike-${entry.token}`,
        severity: 'danger',
        titleEn: homoglyphHit
          ? `Lookalike spelling of "${entry.token}" outside official domain`
          : `Contains "${entry.token}" outside known official domain`,
        titleHi: homoglyphHit
          ? `आधिकारिक डोमेन के बाहर "${entry.token}" की मिलती-जुलती नकल`
          : `आधिकारिक डोमेन के बाहर "${entry.token}" शब्द का उपयोग`,
        detailEn: `The hostname "${hostname}" ${homoglyphHit ? 'imitates' : 'references'} "${entry.token}" but the registered domain is "${registeredDomain}", which does not match official domains (${entry.officialDomains.join(', ')}).`,
        detailHi: `"${hostname}" में "${entry.token}" का संकेत है जबकि असली डोमेन "${registeredDomain}" है, जो आधिकारिक डोमेन (${entry.officialDomains.join(', ')}) से मेल नहीं खाता।`,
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

  // Open-redirect query parameter carrying an external URL
  for (const [key, val] of parsed.searchParams.entries()) {
    if (REDIRECT_PARAM_NAMES.has(key.toLowerCase()) && /^https?:\/\//i.test(val.trim())) {
      try {
        const target = new URL(val.trim());
        if (target.hostname.toLowerCase() !== hostname) {
          signals.push({
            id: 'open-redirect-param',
            severity: 'warning',
            titleEn: `External redirect parameter (${key}=)`,
            titleHi: `बाहरी रीडायरेक्ट पैरामीटर (${key}=)`,
            detailEn: `This link may forward you from "${hostname}" to a different site ("${target.hostname}"). Confirm you trust both domains.`,
            detailHi: `यह लिंक आपको "${hostname}" से सीधे "${target.hostname}" पर भेज सकता है। दोनों डोमेन की पुष्टि करें।`,
            points: 20,
          });
          break;
        }
      } catch {
        // Ignore malformed redirect values
      }
    }
  }

  // Excessive percent-encoding often used to hide payloads
  const encodedMatches = (parsed.pathname + parsed.search).match(/%[0-9a-f]{2}/gi) ?? [];
  if (encodedMatches.length >= 5) {
    signals.push({
      id: 'heavy-encoding',
      severity: 'info',
      titleEn: `Heavy URL encoding (${encodedMatches.length} encoded sequences)`,
      titleHi: `अधिक URL एन्कोडिंग (${encodedMatches.length} एन्कोडेड भाग)`,
      detailEn: 'Encoded characters (like %2F or %40) can obscure paths or redirect destinations on casual reading.',
      detailHi: 'एन्कोडेड अक्षर (जैसे %2F या %40) लिंक के असली उद्देश्य को पढ़ने से छुपा सकते हैं।',
      points: 10,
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

  const dangerCount = signals.filter((s) => s.severity === 'danger').length;
  const confidence: UrlAnalysisResult['confidence'] =
    dangerCount >= 2 || riskScore >= 60
      ? 'high'
      : signals.length >= 1
      ? 'medium'
      : 'low';

  let riskLevel: UrlRiskLevel = 'low';
  let recommendationEn =
    'No obvious structural red flags were found by our rule-based offline checks. Still verify the sender and confirm you expected this link before entering passwords or payments.';
  let recommendationHi =
    'हमारी नियम-आधारित ऑफ़लाइन जाँच में कोई स्पष्ट संरचनात्मक खतरा नहीं दिखा। फिर भी पासवर्ड या भुगतान विवरण डालने से पहले भेजने वाले की पुष्टि करें।';
  let whatToDoEn = [
    'Check that the registered domain matches the organization you intended to visit.',
    'Do not enter OTPs or banking details unless you navigated to the site yourself.',
  ];
  let whatToDoHi = [
    'जाँचें कि मुख्य डोमेन वास्तव में उसी संगठन का है जिस पर आप जाना चाहते हैं।',
    'जब तक आप स्वयं वेबसाइट पर न गए हों, OTP या बैंकिंग जानकारी दर्ज न करें।',
  ];

  if (riskScore >= 50) {
    riskLevel = 'high';
    recommendationEn =
      'Multiple high-risk structural indicators found. Do not click, sign in, download files, or share OTPs. Visit the organization’s official website directly by typing its address yourself.';
    recommendationHi =
      'इस लिंक में कई उच्च-जोखिम वाले संकेत मिले हैं। इस पर क्लिक न करें, लॉगिन या डाउनलोड न करें और OTP साझा न करें। आधिकारिक वेबसाइट को सीधे स्वयं टाइप करके खोलें।';
    whatToDoEn = [
      'Do not open the link or download any attached file (especially .apk / .exe).',
      'Verify the claim inside the official mobile app or by typing the official website address directly.',
      'If you already clicked and entered credentials, change your password immediately and inform your bank / 1930.',
    ];
    whatToDoHi = [
      'लिंक न खोलें और कोई भी फ़ाइल (विशेषकर .apk / .exe) डाउनलोड न करें।',
      'दावे की पुष्टि सीधे आधिकारिक ऐप या स्वयं टाइप की गई आधिकारिक वेबसाइट पर करें।',
      'यदि आपने पहले ही जानकारी दर्ज कर दी है, तो तुरंत पासवर्ड बदलें और बैंक / 1930 को सूचित करें।',
    ];
  } else if (riskScore >= 18) {
    riskLevel = 'caution';
    recommendationEn =
      'Some caution indicators were spotted. Independently verify this link through an official app or trusted contact before opening it.';
    recommendationHi =
      'कुछ सावधानी वाले संकेत मिले हैं। इसे खोलने से पहले आधिकारिक ऐप या भरोसेमंद संपर्क माध्यम से पुष्टि करें।';
    whatToDoEn = [
      'Avoid signing in or paying from this link until you verify the registered domain.',
      'Ask the sender through a separate trusted channel if the link was unexpected.',
    ];
    whatToDoHi = [
      'असली डोमेन की पुष्टि किए बिना इस लिंक पर लॉगिन या भुगतान न करें।',
      'यदि लिंक अनपेक्षित था, तो किसी अन्य सुरक्षित माध्यम से भेजने वाले से पूछें।',
    ];
  }

  return {
    valid: true,
    normalizedUrl: parsed.href,
    defangedUrl: defangUrl(parsed.href),
    hostname,
    protocol: parsed.protocol,
    riskLevel,
    riskScore,
    analysisEngine: 'rule-based',
    confidence,
    anatomy,
    signals,
    whatToDoEn,
    whatToDoHi,
    recommendationEn,
    recommendationHi,
  };
}
