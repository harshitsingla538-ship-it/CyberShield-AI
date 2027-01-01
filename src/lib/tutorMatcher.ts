import type { AppView, ToolId } from '../types';

export interface TutorTopic {
  id: string;
  keywords: string[];
  titleEn: string;
  titleHi: string;
  answerEn: string;
  answerHi: string;
  checklistEn: string[];
  checklistHi: string[];
  recommendedView: AppView;
  recommendedTool?: ToolId;
  recommendedLabelEn: string;
  recommendedLabelHi: string;
}

export const TUTOR_TOPICS: TutorTopic[] = [
  {
    id: 'otp-fraud',
    keywords: ['otp', 'one time password', 'pin', 'cvv', 'mpin', 'ओटीपी', 'पिन', 'सीवीवी'],
    titleEn: 'Never Share OTP, PIN, or CVV',
    titleHi: 'OTP, पिन या CVV कभी साझा न करें',
    answerEn:
      'An OTP is the final key protecting your bank transfer or account login. No genuine bank employee, police officer, delivery worker, or customer support agent needs it.',
    answerHi:
      'OTP आपके बैंक ट्रांसफ़र या लॉगिन की अंतिम सुरक्षा कुंजी है। कोई भी असली बैंक कर्मचारी, पुलिस अधिकारी या कस्टमर केयर इसे नहीं माँगता।',
    checklistEn: [
      'Read the purpose written inside the OTP message before entering it anywhere.',
      'If someone asks for an OTP on a call, hang up immediately.',
      'If already shared and money left your account, call 1930 and your bank now.',
    ],
    checklistHi: [
      'कहीं भी OTP डालने से पहले संदेश में उसका कारण ध्यान से पढ़ें।',
      'यदि कोई कॉल पर OTP माँगे, तो तुरंत कॉल काट दें।',
      'पैसे कट जाने पर तुरंत बैंक और 1930 पर कॉल करें।',
    ],
    recommendedView: 'scams',
    recommendedLabelEn: 'View Scam Reporting Steps',
    recommendedLabelHi: 'ठगी रिपोर्टिंग चरण देखें',
  },
  {
    id: 'upi-qr',
    keywords: ['upi', 'qr', 'qr code', 'collect', 'gpay', 'phonepe', 'paytm', 'क्यूआर', 'यूपीआई'],
    titleEn: 'UPI & QR Code Safety',
    titleHi: 'UPI और QR कोड सुरक्षा',
    answerEn:
      'You NEVER enter a UPI PIN or scan a QR code to receive money. Doing either sends money out of your account immediately.',
    answerHi:
      'पैसे प्राप्त करने के लिए कभी भी UPI पिन डालने या QR कोड स्कैन करने की ज़रूरत नहीं होती। ऐसा करने पर पैसे कट जाते हैं।',
    checklistEn: [
      'Decline unexpected "Collect" or "Request Money" notifications.',
      'Always verify incoming funds inside your bank passbook or official app history.',
    ],
    checklistHi: [
      'अनपेक्षित "Collect" अनुरोध तुरंत अस्वीकार करें।',
      'पैसे आए या नहीं, इसकी पुष्टि हमेशा बैंक ऐप या पासबुक में करें।',
    ],
    recommendedView: 'academy',
    recommendedLabelEn: 'Open Scams & Phishing Course',
    recommendedLabelHi: 'ठगी और फ़िशिंग कोर्स खोलें',
  },
  {
    id: 'phishing',
    keywords: ['phishing', 'sms', 'link', 'url', 'fake message', 'kyc', 'फ़िशिंग', 'लिंक', 'केवाईसी', 'संदेश'],
    titleEn: 'How to Spot Phishing Links & Messages',
    titleHi: 'फ़िशिंग लिंक और संदेश कैसे पहचानें',
    answerEn:
      'Phishing messages impersonate trusted organizations and use panic ("blocked tonight", "KYC expired") to rush you into tapping a fake link or sharing details.',
    answerHi:
      'फ़िशिंग संदेश भरोसेमंद संस्था की नकल करते हैं और घबराहट पैदा करके आपसे नकली लिंक पर क्लिक करवाते हैं।',
    checklistEn: [
      'Check the real domain right before the first "/" in the web address.',
      'Paste suspicious text privately into our offline Phishing Message Detector.',
      'Visit the official website by typing it yourself or opening the official app.',
    ],
    checklistHi: [
      'लिंक में पहले "/" से ठीक पहले वाला असली डोमेन देखें।',
      'संदिग्ध संदेश को हमारे ऑफ़लाइन फ़िशिंग जाँच टूल में देखें।',
      'आधिकारिक वेबसाइट स्वयं टाइप करके या ऐप खोलकर जाँचें।',
    ],
    recommendedView: 'tools',
    recommendedTool: 'phishing',
    recommendedLabelEn: 'Open Phishing Message Detector',
    recommendedLabelHi: 'फ़िशिंग संदेश जाँच टूल खोलें',
  },
  {
    id: 'digital-arrest',
    keywords: ['digital arrest', 'police', 'cbi', 'customs', 'parcel', 'arrest', 'डिजिटल अरेस्ट', 'पुलिस', 'पार्सल'],
    titleEn: 'What to Do About "Digital Arrest" Calls',
    titleHi: '"डिजिटल अरेस्ट" कॉल पर क्या करें',
    answerEn:
      'There is no such thing as a video-call "digital arrest." Real law enforcement never asks you to stay on camera secretly or transfer money for verification.',
    answerHi:
      'वीडियो कॉल पर "डिजिटल अरेस्ट" जैसा कोई कानूनी नियम नहीं होता। असली पुलिस कभी भी गुप्त रूप से पैसे ट्रांसफर करने को नहीं कहती।',
    checklistEn: [
      'Hang up calmly and contact a trusted family member.',
      'Report the caller at https://cybercrime.gov.in/ or call 1930 if money was lost.',
    ],
    checklistHi: [
      'शांति से कॉल काटें और परिवार से बात करें।',
      'https://cybercrime.gov.in/ पर रिपोर्ट करें या पैसे कटने पर 1930 पर कॉल करें।',
    ],
    recommendedView: 'scams',
    recommendedLabelEn: 'Open Indian Scam Awareness Guide',
    recommendedLabelHi: 'भारतीय साइबर ठगी गाइड खोलें',
  },
  {
    id: 'password-2fa',
    keywords: ['password', 'passphrase', '2fa', 'mfa', 'passkey', 'authenticator', 'पासवर्ड', 'पासकी'],
    titleEn: 'Strong Passwords & Two-Factor Authentication',
    titleHi: 'मज़बूत पासवर्ड और टू-फ़ैक्टर ऑथेंटिकेशन',
    answerEn:
      'Use long, unique passphrases (12+ characters) for every important account—especially primary email and banking—and turn on 2FA using an authenticator app or passkey where available.',
    answerHi:
      'हर महत्वपूर्ण खाते (विशेषकर मुख्य ईमेल और बैंक) के लिए अलग और 12+ अक्षरों का पासफ़्रेज़ रखें और ऑथेंटिकेटर ऐप या पासकी वाला 2FA चालू करें।',
    checklistEn: [
      'Avoid birth years, names, and reused passwords.',
      'Test a made-up passphrase format privately in our offline Password Strength Checker.',
    ],
    checklistHi: [
      'जन्म वर्ष, नाम और दोहराए गए पासवर्ड से बचें।',
      'हमारे ऑफ़लाइन पासवर्ड शक्ति जाँच टूल में काल्पनिक उदाहरण परखें।',
    ],
    recommendedView: 'tools',
    recommendedTool: 'password',
    recommendedLabelEn: 'Open Password Strength Checker',
    recommendedLabelHi: 'पासवर्ड शक्ति जाँच टूल खोलें',
  },
  {
    id: 'report-fraud',
    keywords: ['report', 'complaint', '1930', 'cybercrime', 'scammed', 'lost money', 'शिकायत', 'रिपोर्ट', 'पैसे कट गए'],
    titleEn: 'How to Report Cyber Fraud in India',
    titleHi: 'भारत में साइबर ठगी की रिपोर्ट कैसे करें',
    answerEn:
      'CyberShield AI cannot file complaints on your behalf. For financial cyber fraud in India, act immediately: call your bank, dial the National Cybercrime Helpline 1930, and file a complaint at https://cybercrime.gov.in/.',
    answerHi:
      'CyberShield AI आपकी ओर से शिकायत दर्ज नहीं करता। वित्तीय ठगी होने पर तुरंत बैंक को बताएँ, राष्ट्रीय हेल्पलाइन 1930 पर कॉल करें और https://cybercrime.gov.in/ पर शिकायत दर्ज करें।',
    checklistEn: [
      'Save transaction IDs (UTR), bank SMS alerts, screenshots, and caller numbers.',
      'Change passwords from a clean device if any account credentials were entered.',
    ],
    checklistHi: [
      'UTR नंबर, बैंक SMS, स्क्रीनशॉट और कॉलर नंबर सुरक्षित रखें।',
      'यदि पासवर्ड डाला था, तो किसी साफ़ डिवाइस से तुरंत बदलें।',
    ],
    recommendedView: 'scams',
    recommendedLabelEn: 'View Official Reporting Info',
    recommendedLabelHi: 'आधिकारिक रिपोर्टिंग जानकारी देखें',
  },
  {
    id: 'deepfake',
    keywords: ['deepfake', 'ai voice', 'clone', 'fake video', 'डीपफेक', 'नकली आवाज़', 'वीडियो'],
    titleEn: 'Understanding Deepfake & Voice Clone Scams',
    titleHi: 'डीपफेक और आवाज़ क्लोन ठगी को समझें',
    answerEn:
      'No browser tool can guarantee perfect deepfake detection. Always verify unexpected emergency calls or videos by hanging up and calling the person back on their known number.',
    answerHi:
      'कोई भी ब्राउज़र टूल शत-प्रतिशत डीपफेक पहचान की गारंटी नहीं दे सकता। अचानक आई आपात कॉल या वीडियो की पुष्टि हमेशा पुराने नंबर पर अलग से कॉल करके करें।',
    checklistEn: [
      'Watch for unusual lip-sync, lighting edges, or pressure to act secretly.',
      'Set a simple family safe-word for real emergencies.',
    ],
    checklistHi: [
      'असंगत होंठों की गति, किनारों और गुप्त दबाव पर ध्यान दें।',
      'असली आपातकाल के लिए परिवार में एक गुप्त शब्द तय रखें।',
    ],
    recommendedView: 'tools',
    recommendedTool: 'deepfake',
    recommendedLabelEn: 'Open Deepfake Awareness Tool',
    recommendedLabelHi: 'डीपफेक जागरूकता टूल खोलें',
  },
  {
    id: 'wifi-privacy',
    keywords: ['wifi', 'wi-fi', 'public', 'vpn', 'privacy', 'browser', 'cookies', 'वाई-फाई', 'गोपनीयता', 'ब्राउज़र'],
    titleEn: 'Public Wi-Fi & Everyday Privacy',
    titleHi: 'पब्लिक Wi-Fi और दैनिक गोपनीयता',
    answerEn:
      'Avoid banking, UPI, or changing passwords on unsecured public Wi-Fi networks. Keep your phone OS and browser updated, and review app permissions regularly.',
    answerHi:
      'असुरक्षित पब्लिक Wi-Fi पर बैंकिंग, UPI या पासवर्ड बदलने से बचें। फ़ोन OS और ब्राउज़र अपडेट रखें तथा ऐप अनुमतियाँ नियमित जाँचें।',
    checklistEn: [
      'Switch to mobile data for sensitive payments.',
      'Run the interactive Privacy Checkup checklist to review your habits.',
    ],
    checklistHi: [
      'संवेदनशील भुगतान के लिए मोबाइल डेटा का उपयोग करें।',
      'अपनी आदतें जाँचने के लिए गोपनीयता चेकलिस्ट देखें।',
    ],
    recommendedView: 'tools',
    recommendedTool: 'privacy-checkup',
    recommendedLabelEn: 'Open Privacy Checkup',
    recommendedLabelHi: 'गोपनीयता जाँच खोलें',
  },
  {
    id: 'career',
    keywords: ['career', 'job', 'roadmap', 'soc', 'student', 'learn', 'करियर', 'नौकरी', 'सीखें'],
    titleEn: 'Starting a Cybersecurity Learning Path',
    titleHi: 'साइबर सुरक्षा सीखने की शुरुआत कैसे करें',
    answerEn:
      'Start with strong fundamentals: networking basics, operating systems, safe browsing, and clear writing. Build ethical defensive projects rather than chasing shortcuts or guaranteed-job claims.',
    answerHi:
      'मज़बूत बुनियादी बातों से शुरुआत करें: नेटवर्किंग, ऑपरेटिंग सिस्टम, सुरक्षित ब्राउज़िंग और स्पष्ट लेखन। शॉर्टकट या गारंटी वाली नौकरी के दावों के बजाय नैतिक रक्षात्मक प्रोजेक्ट बनाएँ।',
    checklistEn: [
      'Complete CyberShield Academy foundations and defensive labs first.',
      'Explore realistic role roadmaps in the Career Development section.',
    ],
    checklistHi: [
      'पहले CyberShield Academy के बुनियादी कोर्स और लैब पूरे करें।',
      'करियर विकास अनुभाग में वास्तविक रोडमैप देखें।',
    ],
    recommendedView: 'careers',
    recommendedLabelEn: 'Explore Career Roadmaps',
    recommendedLabelHi: 'करियर रोडमैप देखें',
  },
];

export function matchTutorTopic(query: string): { matched: true; topic: TutorTopic } | { matched: false; suggestions: TutorTopic[] } {
  const clean = query.trim().toLowerCase();
  if (!clean) {
    return { matched: false, suggestions: TUTOR_TOPICS.slice(0, 4) };
  }

  let bestTopic: TutorTopic | null = null;
  let bestScore = 0;

  for (const topic of TUTOR_TOPICS) {
    let score = 0;
    for (const kw of topic.keywords) {
      const lowerKw = kw.toLowerCase();
      const isAsciiWord = /^[a-z0-9-]+$/.test(lowerKw);
      const matched = isAsciiWord
        ? new RegExp(`\\b${lowerKw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(clean)
        : clean.includes(lowerKw);
      if (matched) {
        score += kw.includes(' ') ? 3 : 2;
      }
    }
    if (clean.includes(topic.titleEn.toLowerCase()) || clean.includes(topic.titleHi.toLowerCase())) {
      score += 4;
    }
    if (score > bestScore) {
      bestScore = score;
      bestTopic = topic;
    }
  }

  if (bestTopic && bestScore > 0) {
    return { matched: true, topic: bestTopic };
  }

  return { matched: false, suggestions: TUTOR_TOPICS.slice(0, 5) };
}
