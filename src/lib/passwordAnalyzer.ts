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
  crackTimeEn: string;
  crackTimeHi: string;
  checklist: PasswordFeedbackItem[];
  warningsEn: string[];
  warningsHi: string[];
}

const COMMON_WEAK_TOKENS = new Set([
  'password', 'password123', 'pass1234', '123456', '12345678', '123456789', '1234567890',
  'qwerty', 'qwerty123', 'admin', 'admin123', 'welcome', 'india123', 'india@123',
  'iloveyou', 'abc123', 'letmein', 'monkey', 'dragon', 'sunshine', 'princess',
  'football', 'cricket', 'password@123', 'pass@123',
]);

const SEQUENTIAL_PATTERNS = [
  '0123', '1234', '2345', '3456', '4567', '5678', '6789',
  '9876', '8765', '7654', '6543', '5432', '4321',
  'abcd', 'bcde', 'cdef', 'defg', 'qwer', 'asdf', 'zxcv',
];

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
 * Pure in-memory password strength estimator.
 * Never logs, transmits, persists, or returns the password value itself.
 */
export function analyzePassword(password: string): PasswordAnalysisResult {
  const length = password.length;
  if (length === 0) {
    return {
      level: 'empty',
      score: 0,
      entropyBits: 0,
      length: 0,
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
    };
  }

  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSymbol = /[^a-zA-Z0-9\s]/.test(password);
  const hasSpace = /\s/.test(password);

  let charsetSize = 0;
  if (hasLower) charsetSize += 26;
  if (hasUpper) charsetSize += 26;
  if (hasDigit) charsetSize += 10;
  if (hasSymbol) charsetSize += 33;
  if (hasSpace) charsetSize += 1;
  // Support Unicode characters (e.g. Hindi / non-ASCII passphrases) gracefully
  if (/[^\x00-\x7F]/.test(password)) charsetSize += 128;

  const lowerVal = password.toLowerCase();
  const warningsEn: string[] = [];
  const warningsHi: string[] = [];
  let penaltyBits = 0;

  if (COMMON_WEAK_TOKENS.has(lowerVal) || COMMON_WEAK_TOKENS.has(lowerVal.replace(/[!@#$%^&*0-9]+$/g, ''))) {
    warningsEn.push('Matches a very common password or root word found in breach dictionaries.');
    warningsHi.push('यह पासवर्ड बहुत आम है और लीक हुई सूचियों में आसानी से मिल सकता है।');
    penaltyBits += 32;
  }

  if (/(.)\1{2,}/.test(password)) {
    warningsEn.push('Repeated identical characters reduce unpredictability.');
    warningsHi.push('एक ही अक्षर का बार-बार दोहराव सुरक्षा को कम करता है।');
    penaltyBits += 12;
  }

  if (SEQUENTIAL_PATTERNS.some((seq) => lowerVal.includes(seq))) {
    warningsEn.push('Contains a predictable keyboard or number sequence.');
    warningsHi.push('इसमें अनुमान लगाने योग्य अंक या कीबोर्ड क्रम (जैसे 1234 या qwer) शामिल है।');
    penaltyBits += 16;
  }

  if (/\b(19|20)\d{2}\b/.test(password)) {
    warningsEn.push('Avoid birth years or calendar years—attackers test them first.');
    warningsHi.push('जन्म वर्ष या साल (जैसे 1998, 2025) न डालें—इनका अनुमान सबसे पहले लगाया जाता है।');
    penaltyBits += 8;
  }

  const rawEntropy = charsetSize > 0 ? length * Math.log2(charsetSize) : 0;
  const entropyBits = Math.max(0, Math.round(rawEntropy - penaltyBits));

  const crack = estimateCrackTime(entropyBits);

  let score = Math.min(100, Math.round((entropyBits / 80) * 100));
  if (length < 8) score = Math.min(score, 25);
  if (COMMON_WEAK_TOKENS.has(lowerVal)) score = Math.min(score, 10);

  let level: PasswordStrengthLevel = 'weak';
  if (score >= 82 && length >= 12) level = 'very-strong';
  else if (score >= 60 && length >= 10) level = 'strong';
  else if (score >= 35) level = 'fair';

  return {
    level,
    score,
    entropyBits,
    length,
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
  };
}
