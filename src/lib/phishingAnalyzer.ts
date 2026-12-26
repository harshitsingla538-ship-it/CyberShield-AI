export type PhishingRiskLevel = 'empty' | 'low' | 'suspicious' | 'high';

export interface PhishingMatch {
  id: string;
  severity: 'warning' | 'danger';
  categoryEn: string;
  categoryHi: string;
  matchedText: string;
  explanationEn: string;
  explanationHi: string;
  weight: number;
}

export interface PhishingAnalysisResult {
  riskLevel: PhishingRiskLevel;
  score: number; // 0-100 heuristic indicator score
  matches: PhishingMatch[];
  hasUrls: boolean;
  foundUrls: string[];
  summaryEn: string;
  summaryHi: string;
  nextStepsEn: string[];
  nextStepsHi: string[];
}

interface Rule {
  id: string;
  severity: 'warning' | 'danger';
  weight: number;
  pattern: RegExp;
  categoryEn: string;
  categoryHi: string;
  explanationEn: string;
  explanationHi: string;
}

const PHISHING_RULES: Rule[] = [
  {
    id: 'otp-credential-request',
    severity: 'danger',
    weight: 40,
    pattern: /\b(share|send|enter|verify|tell|confirm)\b.{0,24}\b(otp|pin|cvv|password|mpin|upi pin)\b|(ओटीपी|पिन|पासवर्ड|सीवीवी|otp).{0,24}(बताएं|भेजें|साझा|दर्ज)/i,
    categoryEn: 'Requests OTP, PIN, or password',
    categoryHi: 'OTP, पिन या पासवर्ड की माँग',
    explanationEn: 'Banks, UPI apps, police, and customer care never ask you to share your OTP, CVV, MPIN, or password.',
    explanationHi: 'बैंक, UPI ऐप, पुलिस या कस्टमर केयर कभी भी आपका OTP, CVV, MPIN या पासवर्ड नहीं माँगते।',
  },
  {
    id: 'digital-arrest-threat',
    severity: 'danger',
    weight: 42,
    pattern: /\b(digital arrest|cbi|ncb|customs|arrest warrant|money laundering|illegal parcel|narcotics|police case|fedex parcel|supreme court)\b|(विदेश से पार्सल|अवैध पार्सल|डिजिटल अरेस्ट|गिरफ्तारी वारंट|सीबीआई|कस्टम्स)/i,
    categoryEn: 'Fake legal / "Digital Arrest" intimidation',
    categoryHi: 'फर्जी कानूनी कार्रवाई / "डिजिटल अरेस्ट" की धमकी',
    explanationEn: 'Law enforcement agencies do not conduct arrests over video calls or demand money to clear a parcel or case.',
    explanationHi: 'पुलिस या जांच एजेंसियां वीडियो कॉल पर गिरफ्तारी नहीं करतीं और न ही मामला खत्म करने के लिए पैसे माँगती हैं।',
  },
  {
    id: 'kyc-account-suspension',
    severity: 'danger',
    weight: 30,
    pattern: /\b(kyc|pan card|aadhaar|sim card|account|bank account|netbanking|fastag)\b.{0,30}\b(block|blocked|suspend|suspended|expired|expire|deactivat|frozen|update immediately)\b|(केवाईसी|kyc|खाता|आधार|पैन).{0,30}(बंद हो जाएगा|निलंबित|अपडेट करें|ब्लॉक)/i,
    categoryEn: 'Account, KYC, or SIM suspension scare',
    categoryHi: 'खाता, KYC या SIM बंद होने का डर',
    explanationEn: 'Scammers trigger panic by claiming your bank account, PAN, Aadhaar, KYC, or SIM will be cut off today unless you click a link.',
    explanationHi: 'धोखेबाज़ यह कहकर डराते हैं कि तुरंत लिंक पर क्लिक न करने पर आपका खाता, PAN, आधार, KYC या SIM बंद हो जाएगा।',
  },
  {
    id: 'electricity-utility-disconnect',
    severity: 'danger',
    weight: 32,
    pattern: /\b(electricity|power|gas connection|water supply)\b.{0,32}\b(disconnect|cut off|tonight|9:30|unpaid|previous month)\b|(बिजली कनेक्शन|बिजली बिल).{0,32}(काट दिया जाएगा|आज रात|कट जाएगा)/i,
    categoryEn: 'Fake utility disconnection threat',
    categoryHi: 'बिजली या बिल कनेक्शन काटने की धमकी',
    explanationEn: 'Messages threatening power disconnection tonight from a personal mobile number are a widespread scam pattern in India.',
    explanationHi: 'निजी मोबाइल नंबर से आज रात बिजली काटने की धमकी देना भारत में एक आम ऑनलाइन ठगी का तरीका है।',
  },
  {
    id: 'urgency-pressure',
    severity: 'warning',
    weight: 18,
    pattern: /\b(urgent|immediately|within 24 hours|within 2 hours|last warning|final notice|act now|right now|today only)\b|(तुरंत|अंतिम चेतावनी|अभी करें|जल्दी करें|अत्यावश्यक)/i,
    categoryEn: 'Artificial urgency or countdown pressure',
    categoryHi: 'कृत्रिम जल्दबाज़ी या दबाव बनाना',
    explanationEn: 'Scammers rush you so you skip verifying details with family or official sources.',
    explanationHi: 'ठग आपको सोचने या परिवार/आधिकारिक माध्यम से पुष्टि करने से रोकने के लिए जल्दबाज़ी का दबाव बनाते हैं।',
  },
  {
    id: 'prize-job-lure',
    severity: 'danger',
    weight: 28,
    pattern: /\b(lottery|winner|won rs|prize money|jackpot|part[- ]time job|work from home|earn daily|telegram task|like videos|cashback reward|double your money)\b|(लॉटरी|इनाम|पार्ट टाइम जॉब|रोज कमाएं|टेलीग्राम टास्क)/i,
    categoryEn: 'Unrealistic prize, cashback, or easy-job lure',
    categoryHi: 'इनाम, कैशबैक या आसान कमाई का लालच',
    explanationEn: 'Unexpected winnings, video-liking tasks, and high-return Telegram jobs are common lures for advance-fee fraud.',
    explanationHi: 'अचानक लॉटरी, वीडियो लाइक करने का काम या बहुत अधिक कमाई वाले टेलीग्राम टास्क अक्सर ठगी के जाल होते हैं।',
  },
  {
    id: 'upi-collect-payment',
    severity: 'danger',
    weight: 30,
    pattern: /\b(scan qr|qr code to receive|approve request|collect request|processing fee|registration fee|refundable deposit)\b|(क्यूआर कोड स्कैन|पैसे प्राप्त करने के लिए)/i,
    categoryEn: 'Suspicious payment or QR-to-receive trick',
    categoryHi: 'पैसे पाने के नाम पर QR कोड या शुल्क की माँग',
    explanationEn: 'You NEVER need to enter a UPI PIN or scan a QR code to receive money—doing so sends money out of your account.',
    explanationHi: 'पैसे प्राप्त करने के लिए कभी भी UPI पिन डालने या QR कोड स्कैन करने की ज़रूरत नहीं होती—ऐसा करने से पैसे कट जाते हैं।',
  },
  {
    id: 'remote-access-apk',
    severity: 'danger',
    weight: 38,
    pattern: /\b(anydesk|teamviewer|quicksupport|rustdesk|screen share|download apk)\b|\.apk|(रिमोट एक्सेस|स्क्रीन शेयर)/i,
    categoryEn: 'Remote-access app or APK installation request',
    categoryHi: 'रिमोट एक्सेस ऐप या APK इंस्टॉल करने को कहना',
    explanationEn: 'Installing screen-sharing apps or unknown APKs lets scammers watch OTPs and control your phone.',
    explanationHi: 'स्क्रीन-शेयरिंग ऐप या अनजान APK इंस्टॉल करने से ठग आपके OTP देख सकते हैं और फ़ोन नियंत्रित कर सकते हैं।',
  },
  {
    id: 'generic-greeting-link',
    severity: 'warning',
    weight: 12,
    pattern: /\b(dear customer|dear user|valued customer)\b|(प्रिय ग्राहक|प्रिय उपयोगकर्ता)/i,
    categoryEn: 'Generic impersonal greeting',
    categoryHi: 'सामान्य / बिना नाम वाला अभिवादन',
    explanationEn: 'Official banks and providers usually address you by your registered name or provide partial account details.',
    explanationHi: 'असली बैंक या सेवा प्रदाता सामान्यतः आपके पंजीकृत नाम या आंशिक खाते की जानकारी का उपयोग करते हैं।',
  },
];

const URL_REGEX = /https?:\/\/[^\s<>"{}|\\^`[\]]+|www\.[^\s<>"{}|\\^`[\]]+|\b(?:bit\.ly|tinyurl\.com|t\.co|rb\.gy|cutt\.ly|shorturl\.at)\/[^\s]+/gi;

export function analyzePhishingMessage(rawText: string): PhishingAnalysisResult {
  const text = rawText.trim();
  if (!text) {
    return {
      riskLevel: 'empty',
      score: 0,
      matches: [],
      hasUrls: false,
      foundUrls: [],
      summaryEn: 'Paste a suspicious SMS, WhatsApp, email, or call transcript to inspect it privately in your browser.',
      summaryHi: 'अपने ब्राउज़र में निजी रूप से जाँचने के लिए कोई संदिग्ध SMS, WhatsApp संदेश या ईमेल यहाँ पेस्ट करें।',
      nextStepsEn: [],
      nextStepsHi: [],
    };
  }

  const matches: PhishingMatch[] = [];
  for (const rule of PHISHING_RULES) {
    const m = text.match(rule.pattern);
    if (m) {
      matches.push({
        id: rule.id,
        severity: rule.severity,
        categoryEn: rule.categoryEn,
        categoryHi: rule.categoryHi,
        matchedText: m[0].slice(0, 60),
        explanationEn: rule.explanationEn,
        explanationHi: rule.explanationHi,
        weight: rule.weight,
      });
    }
  }

  const foundUrls = Array.from(new Set(text.match(URL_REGEX) ?? [])).slice(0, 5);
  if (foundUrls.length > 0) {
    const hasShortener = foundUrls.some((u) =>
      /(bit\.ly|tinyurl\.com|t\.co|rb\.gy|cutt\.ly|shorturl\.at)/i.test(u)
    );
    matches.push({
      id: hasShortener ? 'shortened-link-in-msg' : 'link-in-msg',
      severity: hasShortener ? 'danger' : 'warning',
      categoryEn: hasShortener ? 'Contains shortened link hiding destination' : 'Contains clickable link',
      categoryHi: hasShortener ? 'छुपा हुआ छोटा (Shortened) लिंक मौजूद है' : 'संदेश में क्लिक करने योग्य लिंक है',
      matchedText: foundUrls[0].slice(0, 60),
      explanationEn: 'Verify links separately in the URL Safety Checker or visit the official site directly instead of tapping links inside messages.',
      explanationHi: 'संदेश के लिंक पर क्लिक करने के बजाय उसे URL सुरक्षा जाँच में देखें या आधिकारिक वेबसाइट सीधे खोलें।',
      weight: hasShortener ? 28 : 12,
    });
  }

  const score = Math.min(100, matches.reduce((sum, m) => sum + m.weight, 0));

  let riskLevel: PhishingRiskLevel = 'low';
  let summaryEn =
    'No strong phishing patterns matched our offline rules. Remember: clever scams can still sound polite and normal—always verify money or login requests independently.';
  let summaryHi =
    'हमारे ऑफ़लाइन नियमों में कोई बड़ा फ़िशिंग संकेत नहीं मिला। फिर भी पैसे या लॉगिन की किसी भी माँग की पुष्टि अलग से ज़रूर करें।';
  let nextStepsEn = [
    'Confirm the sender using an official contact number you found yourself.',
    'Never share OTPs, passwords, PINs, or remote screen access.',
  ];
  let nextStepsHi = [
    'भेजने वाले की पुष्टि स्वयं खोजे गए आधिकारिक नंबर से करें।',
    'OTP, पासवर्ड, पिन या स्क्रीन एक्सेस कभी साझा न करें।',
  ];

  if (score >= 50) {
    riskLevel = 'high';
    summaryEn =
      'High likelihood of a scam or phishing attempt based on multiple known manipulation cues. Do not reply, pay, click links, or share personal details.';
    summaryHi =
      'कई ज्ञात ठगी संकेतों के आधार पर यह संदेश उच्च जोखिम वाला प्रतीत होता है। जवाब न दें, भुगतान न करें और न ही लिंक पर क्लिक करें।';
    nextStepsEn = [
      'Stop responding immediately and block/report the sender in your messaging app.',
      'If you already shared banking details or lost money, call your bank and dial 1930 (India National Cybercrime Helpline) immediately.',
      'File an official report at https://cybercrime.gov.in/.',
    ];
    nextStepsHi = [
      'तुरंत बातचीत बंद करें और ऐप में भेजने वाले को ब्लॉक व रिपोर्ट करें।',
      'यदि आपने बैंक जानकारी दी है या पैसे कट गए हैं, तो तुरंत बैंक से संपर्क करें और राष्ट्रीय साइबर क्राइम हेल्पलाइन 1930 पर कॉल करें।',
      'आधिकारिक शिकायत https://cybercrime.gov.in/ पर दर्ज करें।',
    ];
  } else if (score >= 20) {
    riskLevel = 'suspicious';
    summaryEn =
      'This message contains suspicious indicators commonly seen in scams. Treat it carefully and verify independently before acting.';
    summaryHi =
      'इस संदेश में ठगी में अक्सर देखे जाने वाले संदिग्ध संकेत हैं। कोई भी कदम उठाने से पहले अलग से पुष्टि करें।';
    nextStepsEn = [
      'Do not tap links or call numbers written inside the message.',
      'Open the official bank, service, or government app directly to check your status.',
    ];
    nextStepsHi = [
      'संदेश में लिखे लिंक या नंबर पर भरोसा न करें।',
      'अपनी स्थिति देखने के लिए सीधे आधिकारिक ऐप या वेबसाइट खोलें।',
    ];
  }

  return {
    riskLevel,
    score,
    matches,
    hasUrls: foundUrls.length > 0,
    foundUrls,
    summaryEn,
    summaryHi,
    nextStepsEn,
    nextStepsHi,
  };
}
