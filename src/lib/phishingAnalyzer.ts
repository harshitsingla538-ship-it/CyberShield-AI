import { defangUrl } from './safeUrl';
import { analyzeUrl } from './urlAnalyzer';

export type PhishingRiskLevel = 'empty' | 'low' | 'suspicious' | 'high';
export type MessageChannel = 'general' | 'sms' | 'whatsapp' | 'email';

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

export interface EmbeddedUrlFinding {
  rawUrl: string;
  defangedUrl: string;
  riskLevel: 'low' | 'caution' | 'high' | 'invalid';
  riskScore: number;
  topReasonEn: string;
  topReasonHi: string;
}

export interface PhishingAnalysisResult {
  riskLevel: PhishingRiskLevel;
  score: number; // 0-100 heuristic indicator score
  analysisEngine: 'rule-based';
  channel: MessageChannel;
  matches: PhishingMatch[];
  hasUrls: boolean;
  foundUrls: string[];
  urlFindings: EmbeddedUrlFinding[];
  scamTags: string[];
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
  tag?: string;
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
    tag: 'banking',
    pattern: /\b(share|send|enter|verify|tell|confirm|forward)\b.{0,24}\b(otp|pin|cvv|password|mpin|upi pin|netbanking)\b|(ओटीपी|पिन|पासवर्ड|सीवीवी|otp).{0,24}(बताएं|भेजें|साझा|दर्ज|फॉरवर्ड)/i,
    categoryEn: 'Requests OTP, PIN, or password',
    categoryHi: 'OTP, पिन या पासवर्ड की माँग',
    explanationEn: 'Banks, UPI apps, police, and customer care never ask you to share your OTP, CVV, MPIN, or password.',
    explanationHi: 'बैंक, UPI ऐप, पुलिस या कस्टमर केयर कभी भी आपका OTP, CVV, MPIN या पासवर्ड नहीं माँगते।',
  },
  {
    id: 'digital-arrest-threat',
    severity: 'danger',
    weight: 42,
    tag: 'impersonation',
    pattern: /\b(digital arrest|cbi|ncb|customs|arrest warrant|money laundering|illegal parcel|narcotics|police case|fedex parcel|supreme court|safe custody account)\b|(विदेश से पार्सल|अवैध पार्सल|डिजिटल अरेस्ट|गिरफ्तारी वारंट|सीबीआई|कस्टम्स|सुप्रीम कोर्ट)/i,
    categoryEn: 'Fake legal / "Digital Arrest" intimidation',
    categoryHi: 'फर्जी कानूनी कार्रवाई / "डिजिटल अरेस्ट" की धमकी',
    explanationEn: 'Law enforcement agencies do not conduct arrests over video calls or demand money to clear a parcel or case.',
    explanationHi: 'पुलिस या जांच एजेंसियां वीडियो कॉल पर गिरफ्तारी नहीं करतीं और न ही मामला खत्म करने के लिए पैसे माँगती हैं।',
  },
  {
    id: 'kyc-account-suspension',
    severity: 'danger',
    weight: 30,
    tag: 'banking',
    pattern: /\b(kyc|pan card|aadhaar|sim card|account|bank account|netbanking|fastag|credit card|debit card)\b.{0,32}\b(block|blocked|suspend|suspended|expired|expire|deactivat|frozen|update immediately|hold)\b|(केवाईसी|kyc|खाता|आधार|पैन|कार्ड).{0,32}(बंद हो जाएगा|निलंबित|अपडेट करें|ब्लॉक|फ्रीज़)/i,
    categoryEn: 'Account, KYC, card, or SIM suspension scare',
    categoryHi: 'खाता, KYC, कार्ड या SIM बंद होने का डर',
    explanationEn: 'Scammers trigger panic by claiming your bank account, PAN, Aadhaar, KYC, or SIM will be cut off today unless you act immediately.',
    explanationHi: 'धोखेबाज़ यह कहकर डराते हैं कि तुरंत लिंक पर क्लिक न करने पर आपका खाता, PAN, आधार, KYC या SIM बंद हो जाएगा।',
  },
  {
    id: 'investment-crypto-scam',
    severity: 'danger',
    weight: 32,
    tag: 'investment',
    pattern: /\b(guaranteed profit|double your money|daily return|risk[- ]?free|100% return|vip trading|ipo allotment|institutional account|block trading|crypto profit|stock tip group)\b|(निश्चित रिटर्न|गारंटीड मुनाफा|पैसा दोगुना|ट्रेडिंग ग्रुप|वीआईपी ग्रुप|आईपीओ अलॉटमेंट)/i,
    categoryEn: 'Guaranteed return or fake trading group lure',
    categoryHi: 'निश्चित मुनाफ़े या नकली ट्रेडिंग ग्रुप का लालच',
    explanationEn: 'No regulated broker or legitimate investment platform promises risk-free daily returns inside WhatsApp/Telegram groups.',
    explanationHi: 'कोई भी पंजीकृत ब्रोकर WhatsApp/Telegram ग्रुप में बिना जोखिम निश्चित दैनिक मुनाफ़े की गारंटी नहीं देता।',
  },
  {
    id: 'fake-job-internship',
    severity: 'danger',
    weight: 28,
    tag: 'job',
    pattern: /\b(part[- ]?time job|work from home|earn daily|telegram task|like videos|rate hotels|prepaid task|offer letter fee|registration fee|laptop security deposit|hr hiring)\b|(पार्ट टाइम जॉब|रोज कमाएं|टेलीग्राम टास्क|वीडियो लाइक|रजिस्ट्रेशन फीस|जॉब ऑफर)/i,
    categoryEn: 'Easy-money task or upfront-fee job lure',
    categoryHi: 'आसान कमाई टास्क या अग्रिम शुल्क वाली नौकरी ठगी',
    explanationEn: 'Genuine employers never require registration deposits, prepaid task transfers, or payment to unlock commissions.',
    explanationHi: 'असली नियोक्ता कभी भी काम करने, ऑफर लेटर पाने या कमीशन निकालने के लिए पैसे जमा नहीं करवाते।',
  },
  {
    id: 'electricity-utility-disconnect',
    severity: 'danger',
    weight: 32,
    tag: 'utility',
    pattern: /\b(electricity|power|gas connection|water supply)\b.{0,32}\b(disconnect|cut off|tonight|9:30|unpaid|previous month)\b|(बिजली कनेक्शन|बिजली बिल).{0,32}(काट दिया जाएगा|आज रात|कट जाएगा)/i,
    categoryEn: 'Fake utility disconnection threat',
    categoryHi: 'बिजली या बिल कनेक्शन काटने की धमकी',
    explanationEn: 'Messages threatening power disconnection tonight from a personal mobile number are a widespread scam pattern.',
    explanationHi: 'निजी मोबाइल नंबर से आज रात बिजली काटने की धमकी देना एक आम ऑनलाइन ठगी का तरीका है।',
  },
  {
    id: 'upi-collect-payment',
    severity: 'danger',
    weight: 32,
    tag: 'upi-qr',
    pattern: /\b(scan qr|qr code to receive|approve request|collect request|processing fee|clearance fee|refundable deposit|enter pin to receive)\b|(क्यूआर कोड स्कैन|पैसे प्राप्त करने के लिए|पिन डालकर पैसे लें|कलेक्ट अनुरोध)/i,
    categoryEn: 'Suspicious UPI QR-to-receive or fee trick',
    categoryHi: 'पैसे पाने के नाम पर QR कोड या शुल्क की माँग',
    explanationEn: 'You NEVER need to enter a UPI PIN or scan a QR code to receive money—doing so sends money out of your account.',
    explanationHi: 'पैसे प्राप्त करने के लिए कभी भी UPI पिन डालने या QR कोड स्कैन करने की ज़रूरत नहीं होती—ऐसा करने से पैसे कट जाते हैं।',
  },
  {
    id: 'remote-access-apk',
    severity: 'danger',
    weight: 38,
    tag: 'malware',
    pattern: /\b(anydesk|teamviewer|quicksupport|rustdesk|screen share|download apk|install app)\b|\.apk|(रिमोट एक्सेस|स्क्रीन शेयर|शादी का कार्ड apk|ई-चालान apk)/i,
    categoryEn: 'Remote-access app or APK installation request',
    categoryHi: 'रिमोट एक्सेस ऐप या APK इंस्टॉल करने को कहना',
    explanationEn: 'Installing screen-sharing apps or unknown APKs lets scammers watch OTPs and control your phone.',
    explanationHi: 'स्क्रीन-शेयरिंग ऐप या अनजान APK इंस्टॉल करने से ठग आपके OTP देख सकते हैं और फ़ोन नियंत्रित कर सकते हैं।',
  },
  {
    id: 'family-emergency-impersonation',
    severity: 'warning',
    weight: 26,
    tag: 'impersonation',
    pattern: /\b(lost my phone|new number|hospital emergency|accident|need money urgently|bail money|stuck at airport|send immediately don'?t call)\b|(नया नंबर है|अस्पताल में भर्ती|एक्सीडेंट हो गया|तुरंत पैसे भेजो|कॉल मत करना)/i,
    categoryEn: 'Urgent emergency / relative impersonation cue',
    categoryHi: 'आपात स्थिति या परिजन बनकर पैसे माँगने का संकेत',
    explanationEn: 'With AI voice cloning and stolen profiles, always hang up and call the relative back on their previously saved number.',
    explanationHi: 'नकली आवाज़ (AI डीपफेक) और हैक किए गए प्रोफ़ाइल के कारण हमेशा परिजन के पुराने सहेजे नंबर पर कॉल कर पुष्टि करें।',
  },
  {
    id: 'courier-refund-lure',
    severity: 'warning',
    weight: 22,
    tag: 'phishing',
    pattern: /\b(delivery failed|address incomplete|redelivery fee|parcel held|refund initiated|claim your refund|cashback reward|lottery|winner|won rs|prize money)\b|(पार्सल रुका|पता अधूरा|रिफंड क्लेम|कैशबैक|लॉटरी|इनाम जीता)/i,
    categoryEn: 'Fake delivery, refund, or prize claim',
    categoryHi: 'नकली डिलीवरी, रिफ़ंड या इनाम का दावा',
    explanationEn: 'Scammers spoof couriers, refunds, and prize alerts to lure you onto fake payment or credential pages.',
    explanationHi: 'धोखेबाज़ नकली कूरियर, रिफ़ंड या इनाम का झांसा देकर फ़र्ज़ी भुगतान या लॉगिन पेज पर ले जाते हैं।',
  },
  {
    id: 'blackmail-extortion',
    severity: 'danger',
    weight: 36,
    tag: 'extortion',
    pattern: /\b(leak (your|my) (private )?(photos?|videos?|chats?|data)|private (photos?|videos?)|share with (your )?contacts|pay to delete|sextortion|hacked your (webcam|camera|phone)|recorded your?( webcam| screen| video)?|pay (the )?ransom)\b|(निजी फोटो|वीडियो वायरल|कॉन्टैक्ट्स को भेज|डिलीट करने के पैसे|ब्लैकमेल)/i,
    categoryEn: 'Coercion or extortion threat',
    categoryHi: 'ब्लैकमेलिंग या निजी जानकारी लीक करने की धमकी',
    explanationEn: 'Do not pay extortion demands—paying almost always invites repeated demands. Preserve evidence and report immediately.',
    explanationHi: 'ब्लैकमेलिंग से डरकर पैसे न दें—इससे माँगें बढ़ती रहती हैं। सबूत सहेजें और तुरंत पुलिस/साइबर पोर्टल पर रिपोर्ट करें।',
  },
  {
    id: 'email-spoof-cue',
    severity: 'warning',
    weight: 16,
    tag: 'phishing',
    pattern: /\b(mailbox full|storage quota|password expir|invoice overdue|attached pdf|docusign|reset immediately|reply to confirm)\b/i,
    categoryEn: 'Common email credential/invoice lure',
    categoryHi: 'सामान्य ईमेल पासवर्ड या इनवॉइस फ़िशिंग संकेत',
    explanationEn: 'Check the real sender email address (not just the display name) and never rush to open unexpected invoice attachments.',
    explanationHi: 'केवल दिखावे का नाम नहीं बल्कि असली ईमेल पता जाँचें और अनपेक्षित इनवॉइस अटैचमेंट न खोलें।',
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
    id: 'generic-greeting-link',
    severity: 'warning',
    weight: 12,
    pattern: /\b(dear customer|dear user|valued customer|dear winner)\b|(प्रिय ग्राहक|प्रिय उपयोगकर्ता)/i,
    categoryEn: 'Generic impersonal greeting',
    categoryHi: 'सामान्य / बिना नाम वाला अभिवादन',
    explanationEn: 'Official banks and providers usually address you by your registered name or provide partial account details.',
    explanationHi: 'असली बैंक या सेवा प्रदाता सामान्यतः आपके पंजीकृत नाम या आंशिक खाते की जानकारी का उपयोग करते हैं।',
  },
];

const URL_REGEX = /https?:\/\/[^\s<>"{}|\\^`[\]]+|www\.[^\s<>"{}|\\^`[\]]+|\b(?:bit\.ly|tinyurl\.com|t\.co|rb\.gy|cutt\.ly|shorturl\.at)\/[^\s]+/gi;

export function analyzePhishingMessage(
  rawText: string,
  channel: MessageChannel = 'general'
): PhishingAnalysisResult {
  const text = rawText.trim().slice(0, 8000);
  if (!text) {
    return {
      riskLevel: 'empty',
      score: 0,
      analysisEngine: 'rule-based',
      channel,
      matches: [],
      hasUrls: false,
      foundUrls: [],
      urlFindings: [],
      scamTags: [],
      summaryEn: 'Paste a suspicious SMS, WhatsApp, email, or call transcript to inspect it privately in your browser.',
      summaryHi: 'अपने ब्राउज़र में निजी रूप से जाँचने के लिए कोई संदिग्ध SMS, WhatsApp संदेश या ईमेल यहाँ पेस्ट करें।',
      nextStepsEn: [],
      nextStepsHi: [],
    };
  }

  const matches: PhishingMatch[] = [];
  const tagSet = new Set<string>();

  for (const rule of PHISHING_RULES) {
    const m = text.match(rule.pattern);
    if (m) {
      if (rule.tag) tagSet.add(rule.tag);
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

  // Channel-specific contextual warning cues
  if (channel === 'whatsapp' && /(forwarded many times|join group|admin only|click link below)/i.test(text)) {
    matches.push({
      id: 'wa-group-pressure',
      severity: 'warning',
      categoryEn: 'WhatsApp viral/group lure indicator',
      categoryHi: 'WhatsApp फॉरवर्ड या ग्रुप प्रलोभन संकेत',
      matchedText: text.match(/(forwarded many times|join group|admin only|click link below)/i)?.[0] ?? 'group',
      explanationEn: 'Scammers often lure targets from forwarded WhatsApp messages into admin-only groups showcasing fake profit screenshots.',
      explanationHi: 'धोखेबाज़ अक्सर फॉरवर्ड संदेशों से लोगों को ऐसे ग्रुप में जोड़ते हैं जहाँ नकली मुनाफ़े दिखाए जाते हैं।',
      weight: 14,
    });
  }

  const foundUrls = Array.from(new Set(text.match(URL_REGEX) ?? [])).slice(0, 5);
  const urlFindings: EmbeddedUrlFinding[] = [];
  let maxUrlScore = 0;

  if (foundUrls.length > 0) {
    for (const rawUrl of foundUrls) {
      const urlRes = analyzeUrl(rawUrl);
      maxUrlScore = Math.max(maxUrlScore, urlRes.riskScore);
      const topSig = urlRes.signals[0];
      urlFindings.push({
        rawUrl,
        defangedUrl: defangUrl(rawUrl),
        riskLevel: urlRes.riskLevel,
        riskScore: urlRes.riskScore,
        topReasonEn: topSig ? topSig.titleEn : 'No obvious structural red flag found.',
        topReasonHi: topSig ? topSig.titleHi : 'कोई स्पष्ट संरचनात्मक खतरा नहीं दिखा।',
      });
    }

    const hasShortener = foundUrls.some((u) =>
      /(bit\.ly|tinyurl\.com|t\.co|rb\.gy|cutt\.ly|shorturl\.at)/i.test(u)
    );
    const hasHighRiskUrl = urlFindings.some((u) => u.riskLevel === 'high');
    matches.push({
      id: hasHighRiskUrl
        ? 'high-risk-link-in-msg'
        : hasShortener
        ? 'shortened-link-in-msg'
        : 'link-in-msg',
      severity: hasHighRiskUrl || hasShortener ? 'danger' : 'warning',
      categoryEn: hasHighRiskUrl
        ? 'Contains high-risk suspicious link'
        : hasShortener
        ? 'Contains shortened link hiding destination'
        : 'Contains clickable link',
      categoryHi: hasHighRiskUrl
        ? 'उच्च जोखिम वाला संदिग्ध लिंक मौजूद है'
        : hasShortener
        ? 'छुपा हुआ छोटा (Shortened) लिंक मौजूद है'
        : 'संदेश में क्लिक करने योग्य लिंक है',
      matchedText: defangUrl(foundUrls[0]).slice(0, 64),
      explanationEn: 'Verify links separately in the URL Checker or visit the official site directly instead of tapping links inside messages.',
      explanationHi: 'संदेश के लिंक पर क्लिक करने के बजाय उसे URL सुरक्षा जाँच में देखें या आधिकारिक वेबसाइट सीधे खोलें।',
      weight: hasHighRiskUrl ? Math.min(35, Math.max(24, Math.round(maxUrlScore * 0.5))) : hasShortener ? 28 : 12,
    });
  }

  const score = Math.min(100, matches.reduce((sum, m) => sum + m.weight, 0));

  let riskLevel: PhishingRiskLevel = 'low';
  let summaryEn =
    'No strong phishing patterns matched our rule-based offline checks. Clever scams can still sound polite and normal—always verify money or login requests independently.';
  let summaryHi =
    'हमारे नियम-आधारित ऑफ़लाइन जाँच में कोई बड़ा फ़िशिंग संकेत नहीं मिला। फिर भी पैसे या लॉगिन की किसी भी माँग की पुष्टि अलग से ज़रूर करें।';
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
      'Save screenshots and the message text before blocking if you plan to report it.',
      'If you already shared banking details or lost money, call your bank and dial 1930 (India National Cybercrime Helpline) immediately.',
      'File an official report at https://cybercrime.gov.in/ (or your country’s portal in the Report Center).',
    ];
    nextStepsHi = [
      'तुरंत बातचीत बंद करें और ऐप में भेजने वाले को ब्लॉक व रिपोर्ट करें।',
      'रिपोर्ट करने के लिए ब्लॉक करने से पहले स्क्रीनशॉट और संदेश सहेजें।',
      'यदि आपने बैंक जानकारी दी है या पैसे कट गए हैं, तो तुरंत बैंक से संपर्क करें और राष्ट्रीय साइबर क्राइम हेल्पलाइन 1930 पर कॉल करें।',
      'आधिकारिक शिकायत https://cybercrime.gov.in/ (या रिपोर्ट केंद्र में अपने देश के पोर्टल) पर दर्ज करें।',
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
      'Consider drafting an incident note in the Reporting Center if money or credentials were targeted.',
    ];
    nextStepsHi = [
      'संदेश में लिखे लिंक या नंबर पर भरोसा न करें।',
      'अपनी स्थिति देखने के लिए सीधे आधिकारिक ऐप या वेबसाइट खोलें।',
      'यदि पैसे या खाते को निशाना बनाया गया हो तो रिपोर्ट केंद्र में नोट तैयार करें।',
    ];
  } else if (channel === 'email') {
    nextStepsEn.push('Inspect the full sender email address—not just the display name—before replying.');
    nextStepsHi.push('जवाब देने से पहले दिखावे के नाम के बजाय पूरा ईमेल पता जाँचें।');
  }

  return {
    riskLevel,
    score,
    analysisEngine: 'rule-based',
    channel,
    matches,
    hasUrls: foundUrls.length > 0,
    foundUrls,
    urlFindings,
    scamTags: Array.from(tagSet),
    summaryEn,
    summaryHi,
    nextStepsEn,
    nextStepsHi,
  };
}
