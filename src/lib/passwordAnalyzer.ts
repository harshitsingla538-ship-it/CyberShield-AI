export type PasswordStrengthLevel = 'empty' | 'weak' | 'fair' | 'strong' | 'very-strong';

export interface PasswordFeedbackItem {
  id: string;
  passed: boolean;
  labelEn: string;
  labelHi: string;
}

export interface PasswordAnalysisResult {
  level: PasswordStrengthLevel;
  score: number; // 0-100 educational estimate
  entropyBits: number;
  length: number;
  analysisEngine: 'local-math';
  isPassphraseLike: boolean;
  crackTimeEn: string;
  crackTimeHi: string;
  checklist: PasswordFeedbackItem[];
  warningsEn: string[];
  warningsHi: string[];
  guidanceEn: string;
  guidanceHi: string;
}

const COMMON_WEAK_TOKENS = new Set([
  'password', 'password123', 'pass1234', 'pass', '123456', '12345678', '123456789', '1234567890',
  'qwerty', 'qwerty123', 'admin', 'admin123', 'welcome', 'india', 'india123', 'india@123',
  'iloveyou', 'abc123', 'letmein', 'monkey', 'dragon', 'sunshine', 'princess', 'changeme',
  'football', 'cricket', 'password@123', 'pass@123', 'test', 'testing', 'login', 'secret',
  'bharat', 'namaste', 'google', 'master', 'shadow', 'superman', 'qwertyuiop',
]);

const SEQUENTIAL_PATTERNS = [
  '0123', '1234', '2345', '3456', '4567', '5678', '6789',
  '9876', '8765', '7654', '6543', '5432', '4321',
  'abcd', 'bcde', 'cdef', 'defg', 'qwer', 'asdf', 'zxcv', 'wasd',
];

const PASSPHRASE_WORDS = [
  'mango', 'river', 'cloud', 'lantern', 'breeze', 'cedar', 'copper', 'harbor',
  'pebble', 'meadow', 'silver', 'canyon', 'bamboo', 'quartz', 'sunset', 'willow',
  'spice', 'horizon', 'anchor', 'compass', 'timber', 'mosaic', 'saffron', 'valley',
  'falcon', 'lotus', 'marble', 'orchard', 'planet', 'summit', 'velvet', 'winter',
  'monsoon', 'bridge', 'garden', 'island', 'kettle', 'mirror', 'needle', 'ribbon',
];

function normalizeLeet(input: string): string {
  return input
    .toLowerCase()
    .replace(/@/g, 'a')
    .replace(/4/g, 'a')
    .replace(/3/g, 'e')
    .replace(/1/g, 'i')
    .replace(/!/g, 'i')
    .replace(/0/g, 'o')
    .replace(/\$/g, 's')
    .replace(/5/g, 's')
    .replace(/7/g, 't');
}

function estimateCrackTime(entropyBits: number): { en: string; hi: string } {
  // Conservative educational estimate assuming 10^10 guesses/sec offline GPU cracking
  if (entropyBits <= 0) return { en: '—', hi: '—' };
  const seconds = Math.pow(2, entropyBits) / 1e10;
  if (seconds < 1) return { en: 'Under 1 second (instant)', hi: '1 सेकंड से भी कम (तुरंत)' };
  if (seconds < 60) return { en: `${Math.round(seconds)} seconds`, hi: `${Math.round(seconds)} सेकंड` };
  if (seconds < 3600) return { en: `${Math.round(seconds / 60)} minutes`, hi: `${Math.round(seconds / 60)} मिनट` };
  if (seconds < 86400) return { en: `${Math.round(seconds / 3600)} hours`, hi: `${Math.round(seconds / 3600)} घंटे` };
  if (seconds < 31536000) return { en: `${Math.round(seconds / 86400)} days`, hi: `${Math.round(seconds / 86400)} दिन` };
  const years = seconds / 31536000;
  if (years < 1000) return { en: `${Math.round(years)} years`, hi: `${Math.round(years)} वर्ष` };
  if (years < 1e6) return { en: `${Math.round(years / 1000)} thousand years`, hi: `${Math.round(years / 1000)} हज़ार वर्ष` };
  return { en: 'Centuries or longer (estimated)', hi: 'सदियों या उससे अधिक (अनुमानित)' };
}

/**
 * Generates an example passphrase strictly in memory using Web Crypto CSPRNG.
 * Never transmitted, logged, or persisted.
 */
export function generateSafeSamplePassphrase(wordCount = 4): string {
  const count = Math.max(3, Math.min(6, Math.round(wordCount)));
  const randomBuf = new Uint32Array(count + 1);
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(randomBuf);
  } else {
    throw new Error('Secure random generator is unavailable in this environment.');
  }
  const words: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const word = PASSPHRASE_WORDS[randomBuf[i] % PASSPHRASE_WORDS.length];
    words.push(word.charAt(0).toUpperCase() + word.slice(1));
  }
  const num = 10 + (randomBuf[count] % 89);
  return `${words.join('-')}-${num}!`;
}

/**
 * Pure in-memory password strength estimator.
 * Never logs, transmits, persists, or returns the password value itself.
 */
export function analyzePassword(password: string): PasswordAnalysisResult {
  const bounded = password.slice(0, 128);
  const length = bounded.length;
  if (length === 0) {
    return {
      level: 'empty',
      score: 0,
      entropyBits: 0,
      length: 0,
      analysisEngine: 'local-math',
      isPassphraseLike: false,
      crackTimeEn: '—',
      crackTimeHi: '—',
      checklist: [
        { id: 'len12', passed: false, labelEn: 'At least 12 characters long', labelHi: 'कम से कम 12 अक्षर लंबा' },
        { id: 'upper', passed: false, labelEn: 'Includes uppercase letters (A-Z)', labelHi: 'बड़े अक्षर (A-Z) शामिल हैं' },
        { id: 'lower', passed: false, labelEn: 'Includes lowercase letters (a-z)', labelHi: 'छोटे अक्षर (a-z) शामिल हैं' },
        { id: 'digit', passed: false, labelEn: 'Includes numbers (0-9)', labelHi: 'संख्याएं (0-9) शामिल हैं' },
        { id: 'symbol', passed: false, labelEn: 'Includes symbols (!@#$...)', labelHi: 'विशेष चिह्न (!@#$...) शामिल हैं' },
      ],
      warningsEn: [],
      warningsHi: [],
      guidanceEn: 'Best habit: use a unique 4-word passphrase per account, store it in a password manager, and turn on 2FA or passkeys.',
      guidanceHi: 'सर्वोत्तम आदत: हर खाते के लिए 4 शब्दों का अलग पासफ़्रेज़ रखें, पासवर्ड मैनेजर उपयोग करें और 2FA/पासकी चालू करें।',
    };
  }

  const hasLower = /[a-z]/.test(bounded);
  const hasUpper = /[A-Z]/.test(bounded);
  const hasDigit = /\d/.test(bounded);
  const hasSymbol = /[^a-zA-Z0-9\s]/.test(bounded);
  const hasSpace = /\s/.test(bounded);

  const wordParts = bounded.split(/[\s\-_.]+/).filter((w) => w.length >= 3);
  const isPassphraseLike = wordParts.length >= 3 && length >= 15;

  let charsetSize = 0;
  if (hasLower) charsetSize += 26;
  if (hasUpper) charsetSize += 26;
  if (hasDigit) charsetSize += 10;
  if (hasSymbol) charsetSize += 33;
  if (hasSpace) charsetSize += 1;
  // Support Unicode characters (e.g. Hindi / non-ASCII passphrases) gracefully
  if (/[^\x00-\x7F]/.test(bounded)) charsetSize += 128;

  const lowerVal = bounded.toLowerCase();
  const rootVal = lowerVal.replace(/[!@#$%^&*0-9]+$/g, '');
  const rootLeetI = normalizeLeet(rootVal);
  const fullLeet = normalizeLeet(lowerVal);
  const matchesCommonDict =
    COMMON_WEAK_TOKENS.has(lowerVal) ||
    COMMON_WEAK_TOKENS.has(rootVal) ||
    COMMON_WEAK_TOKENS.has(fullLeet) ||
    (rootLeetI.length >= 4 && COMMON_WEAK_TOKENS.has(rootLeetI));
  const warningsEn: string[] = [];
  const warningsHi: string[] = [];
  let penaltyBits = 0;

  if (matchesCommonDict) {
    warningsEn.push('Matches a common dictionary password (even after simple character swaps like @ for a or 0 for o).');
    warningsHi.push('यह पासवर्ड बहुत आम है या साधारण अक्षर बदलाव (@/0/1) के बावजूद अनुमान लगाने योग्य है।');
    penaltyBits += 34;
  }

  if (/(.)\1{2,}/.test(bounded)) {
    warningsEn.push('Repeated identical characters reduce unpredictability.');
    warningsHi.push('एक ही अक्षर का बार-बार दोहराव सुरक्षा को कम करता है।');
    penaltyBits += 12;
  }

  if (SEQUENTIAL_PATTERNS.some((seq) => lowerVal.includes(seq))) {
    warningsEn.push('Contains a predictable keyboard or number sequence.');
    warningsHi.push('इसमें अनुमान लगाने योग्य अंक या कीबोर्ड क्रम (जैसे 1234 या qwer) शामिल है।');
    penaltyBits += 16;
  }

  if (/\b(19|20)\d{2}\b/.test(bounded)) {
    warningsEn.push('Avoid birth years or calendar years—attackers test them first.');
    warningsHi.push('जन्म वर्ष या साल (जैसे 1998, 2025) न डालें—इनका अनुमान सबसे पहले लगाया जाता है।');
    penaltyBits += 8;
  }

  if (/\d{10}/.test(bounded.replace(/[\s\-()]/g, ''))) {
    warningsEn.push('Looks like it includes a phone number—never reuse mobile numbers inside passwords.');
    warningsHi.push('इसमें मोबाइल नंबर जैसा क्रम दिख रहा है—पासवर्ड में कभी फ़ोन नंबर का उपयोग न करें।');
    penaltyBits += 22;
  }

  const rawEntropy = charsetSize > 0 ? length * Math.log2(charsetSize) : 0;
  const entropyBits = Math.max(0, Math.round(rawEntropy - penaltyBits));

  const crack = estimateCrackTime(entropyBits);

  let score = Math.min(100, Math.round((entropyBits / 80) * 100));
  if (length < 8) score = Math.min(score, 25);
  if (matchesCommonDict && length <= 14) {
    score = Math.min(score, 20);
  }

  let level: PasswordStrengthLevel = 'weak';
  if (score >= 82 && length >= 12) level = 'very-strong';
  else if (score >= 60 && length >= 10) level = 'strong';
  else if (score >= 35) level = 'fair';

  const guidanceEn =
    level === 'very-strong'
      ? 'Strong length and variety. Make sure this password is unique to a single account and backed by 2FA or a passkey.'
      : level === 'strong'
      ? 'Good baseline. Adding one more random word or extra length pushes it further against offline guessing.'
      : 'Lengthen with 3–4 unrelated words (a passphrase) rather than adding a single symbol or year at the end.';
  const guidanceHi =
    level === 'very-strong'
      ? 'अच्छी लंबाई और विविधता। इसे केवल एक ही खाते तक सीमित रखें और साथ में 2FA या पासकी चालू करें।'
      : level === 'strong'
      ? 'अच्छा आधार। एक अतिरिक्त यादृच्छिक शब्द जोड़ने से यह ऑफ़लाइन अनुमान के विरुद्ध और मज़बूत होगा।'
      : 'अंत में केवल एक साल या चिह्न जोड़ने के बजाय 3–4 असंबंधित शब्दों का पासफ़्रेज़ चुनें।';

  return {
    level,
    score,
    entropyBits,
    length,
    analysisEngine: 'local-math',
    isPassphraseLike,
    crackTimeEn: crack.en,
    crackTimeHi: crack.hi,
    checklist: [
      { id: 'len12', passed: length >= 12, labelEn: 'At least 12 characters long', labelHi: 'कम से कम 12 अक्षर लंबा' },
      { id: 'upper', passed: hasUpper, labelEn: 'Includes uppercase letters (A-Z)', labelHi: 'बड़े अक्षर (A-Z) शामिल हैं' },
      { id: 'lower', passed: hasLower, labelEn: 'Includes lowercase letters (a-z)', labelHi: 'छोटे अक्षर (a-z) शामिल हैं' },
      { id: 'digit', passed: hasDigit, labelEn: 'Includes numbers (0-9)', labelHi: 'संख्याएं (0-9) शामिल हैं' },
      { id: 'symbol', passed: hasSymbol, labelEn: 'Includes symbols (!@#$...)', labelHi: 'विशेष चिह्न (!@#$...) शामिल हैं' },
    ],
    warningsEn,
    warningsHi,
    guidanceEn,
    guidanceHi,
  };
}
