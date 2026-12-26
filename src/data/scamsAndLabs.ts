import type { BilingualText } from '../types';

export interface ScamCategory {
  id: string;
  title: BilingualText;
  summary: BilingualText;
  redFlags: BilingualText[];
  whatToDo: BilingualText[];
  prevention: BilingualText;
}

export const INDIAN_SCAM_CATEGORIES: ScamCategory[] = [
  {
    id: 'upi-qr',
    title: { en: 'UPI & QR Code Fraud', hi: 'UPI और QR कोड ठगी' },
    summary: {
      en: 'Scammers trick sellers or buyers into scanning a QR code or approving a collect request under the false claim of sending money.',
      hi: 'ठग पैसे भेजने का झांसा देकर QR कोड स्कैन करवाते हैं या कलेक्ट अनुरोध मंजूर करवाते हैं।',
    },
    redFlags: [
      { en: 'Caller says "scan this QR code and enter your UPI PIN to receive payment."', hi: 'कॉलर कहता है "पैसे पाने के लिए यह QR कोड स्कैन कर UPI पिन डालें।"' },
      { en: 'Buyer pays "too quickly" without negotiating or seeing the item.', hi: 'खरीदार बिना सामान देखे तुरंत अधिक भुगतान करने को तैयार हो जाता है।' },
    ],
    whatToDo: [
      { en: 'Decline the collect request immediately and block the sender.', hi: 'कलेक्ट अनुरोध तुरंत अस्वीकार करें और भेजने वाले को ब्लॉक करें।' },
      { en: 'If money was debited, call your bank and dial 1930 right away.', hi: 'पैसे कट गए हों तो तुरंत बैंक को बताएँ और 1930 पर कॉल करें।' },
    ],
    prevention: {
      en: 'Golden rule: You never enter a UPI PIN or scan a QR code to receive money.',
      hi: 'सुनहरा नियम: पैसे प्राप्त करने के लिए कभी भी UPI पिन या QR कोड स्कैन की ज़रूरत नहीं होती।',
    },
  },
  {
    id: 'digital-arrest',
    title: { en: 'Digital Arrest & Fake Police Calls', hi: 'डिजिटल अरेस्ट और नकली पुलिस कॉल' },
    summary: {
      en: 'Impersonators posing as police, CBI, customs, or courier officers claim an illegal parcel uses your ID and demand video surveillance and transfers.',
      hi: 'पुलिस, सीबीआई, कस्टम्स या कूरियर अधिकारी बनकर आपके नाम अवैध पार्सल का डर दिखाया जाता है और पैसे माँगे जाते हैं।',
    },
    redFlags: [
      { en: 'Order to stay on a video call and not tell family members.', hi: 'वीडियो कॉल पर बने रहने और परिवार को न बताने का आदेश।' },
      { en: 'Demand to transfer funds to a "safe verification account."', hi: '"जाँच के लिए सुरक्षित खाते" में पैसे भेजने की माँग।' },
    ],
    whatToDo: [
      { en: 'Disconnect the call immediately and talk to a trusted family member.', hi: 'कॉल तुरंत काटें और किसी भरोसेमंद परिजन से बात करें।' },
      { en: 'Verify directly with your local police station or report on cybercrime.gov.in.', hi: 'स्थानीय पुलिस स्टेशन में पुष्टि करें या cybercrime.gov.in पर रिपोर्ट करें।' },
    ],
    prevention: {
      en: 'Real agencies never conduct arrests over video calls or ask for verification transfers.',
      hi: 'असली एजेंसियां वीडियो कॉल पर गिरफ्तारी नहीं करतीं और न ही पैसे ट्रांसफर करने को कहती हैं।',
    },
  },
  {
    id: 'kyc-otp',
    title: { en: 'Bank KYC, PAN & OTP Impersonation', hi: 'बैंक KYC, PAN और OTP ठगी' },
    summary: {
      en: 'Threatening SMS or WhatsApp messages claim your account, SIM, or PAN will be blocked today unless you update KYC through a link.',
      hi: 'धमकी भरे संदेशों में कहा जाता है कि लिंक से KYC अपडेट न करने पर खाता, SIM या PAN आज बंद हो जाएगा।',
    },
    redFlags: [
      { en: 'Message comes from a personal 10-digit mobile number.', hi: 'संदेश किसी निजी 10 अंकों के मोबाइल नंबर से आता है।' },
      { en: 'Requests remote access apps or asks you to share an OTP.', hi: 'रिमोट एक्सेस ऐप डाउनलोड करने या OTP साझा करने को कहा जाता है।' },
    ],
    whatToDo: [
      { en: 'Do not click the link or share OTPs. Check status only inside the official app.', hi: 'लिंक न खोलें और OTP न दें। स्थिति केवल आधिकारिक ऐप में देखें।' },
      { en: 'Report suspicious SMS via official carrier/portal channels.', hi: 'संदिग्ध संदेश की रिपोर्ट आधिकारिक माध्यम पर करें।' },
    ],
    prevention: {
      en: 'Banks never send personal links asking for passwords, CVV, or OTPs.',
      hi: 'बैंक कभी भी पासवर्ड, CVV या OTP माँगने वाले लिंक नहीं भेजते।',
    },
  },
  {
    id: 'job-task',
    title: { en: 'Part-Time Job & Task Scams', hi: 'पार्ट-टाइम जॉब और टास्क ठगी' },
    summary: {
      en: 'Victims receive small initial payouts for liking videos or rating hotels, then are pushed into paying large "prepaid task" deposits.',
      hi: 'पहले वीडियो लाइक करने या रेटिंग के लिए छोटी रकम दी जाती है, फिर बड़े "प्रीपेड टास्क" में पैसे फँसा दिए जाते हैं।',
    },
    redFlags: [
      { en: 'Promises of unrealistic daily income for simple phone taps.', hi: 'आसान काम के बदले अत्यधिक रोज़ाना कमाई का वादा।' },
      { en: 'Asks you to send money first to unlock "bigger rewards."', hi: '"बड़ा कमीशन" पाने के लिए पहले पैसे जमा करने को कहना।' },
    ],
    whatToDo: [
      { en: 'Stop transferring any further money immediately—do not chase losses.', hi: 'आगे एक भी रुपया भेजना तुरंत बंद करें—नुकसान वापस पाने के लालच में और न फँसें।' },
      { en: 'Preserve chat logs, bank UTRs, and report to 1930 and cybercrime.gov.in.', hi: 'चैट, UTR नंबर सहेजें और 1930 व cybercrime.gov.in पर रिपोर्ट करें।' },
    ],
    prevention: {
      en: 'Genuine employers never ask candidates to pay fees to earn daily task commissions.',
      hi: 'असली नियोक्ता कभी भी काम करने या कमीशन निकालने के लिए पैसे जमा नहीं करवाते।',
    },
  },
  {
    id: 'electricity-bill',
    title: { en: 'Electricity Bill Disconnection Scam', hi: 'बिजली बिल कनेक्शन काटने की ठगी' },
    summary: {
      en: 'SMS warns that power will be disconnected at 9:30 PM tonight unless you call a listed officer number or install a quick-update APK.',
      hi: 'SMS में धमकी दी जाती है कि आज रात 9:30 बजे बिजली कट जाएगी यदि आपने दिए गए नंबर पर कॉल या ऐप डाउनलोड नहीं किया।',
    },
    redFlags: [
      { en: 'Late-night disconnection threat from an ordinary mobile number.', hi: 'सामान्य मोबाइल नंबर से रात को कनेक्शन काटने की धमकी।' },
      { en: 'Requests downloading a bill-update APK or paying Rs 10 via link.', hi: 'बिल अपडेट APK डाउनलोड करने या लिंक से Rs 10 देने को कहना।' },
    ],
    whatToDo: [
      { en: 'Verify your bill only on your official state DISCOM portal or trusted payment app.', hi: 'अपना बिल केवल आधिकारिक बिजली बोर्ड पोर्टल या भरोसेमंद ऐप पर जाँचें।' },
    ],
    prevention: {
      en: 'Utilities issue formal printed/account notices, not panic WhatsApp APKs.',
      hi: 'बिजली विभाग औपचारिक बिल/नोटिस भेजता है, WhatsApp पर APK नहीं।',
    },
  },
  {
    id: 'deepfake-voice',
    title: { en: 'AI Voice Clone & Family Emergency', hi: 'नकली आवाज़ (डीपफेक) और आपातकालीन ठगी' },
    summary: {
      en: 'Callers use short cloned audio clips or urgent stories claiming a relative is hospitalized or detained and needs instant UPI transfers.',
      hi: 'क्लोन की गई आवाज़ या झूठी आपात कहानी बनाकर रिश्तेदार के लिए तुरंत पैसे माँगे जाते हैं।',
    },
    redFlags: [
      { en: 'Very short distorted call followed by a text demanding instant payment.', hi: 'छोटी अस्पष्ट कॉल के बाद तुरंत भुगतान के लिए संदेश।' },
      { en: 'Refuses to answer a personal family question or callback on their real number.', hi: 'व्यक्तिगत सवाल का जवाब देने या असली नंबर पर कॉलबैक से मना करना।' },
    ],
    whatToDo: [
      { en: 'Hang up and call the relative directly on their saved regular phone number.', hi: 'कॉल काटकर उस परिजन के पुराने सहेजे नंबर पर स्वयं कॉल करें।' },
    ],
    prevention: {
      en: 'Agree on a simple family safe-word for genuine emergencies.',
      hi: 'आपात स्थितियों की पुष्टि के लिए परिवार के भीतर एक गुप्त शब्द तय रखें।',
    },
  },
  {
    id: 'investment-trading',
    title: { en: 'Fake Trading Groups & Investment Scams', hi: 'नकली ट्रेडिंग ग्रुप और निवेश ठगी' },
    summary: {
      en: 'Unknown WhatsApp or Telegram groups show fake dashboard profits and guarantee high daily returns on stocks, IPOs, or crypto.',
      hi: 'अनजान WhatsApp या Telegram ग्रुप में नकली मुनाफ़े के स्क्रीनशॉट दिखाकर शेयर, IPO या क्रिप्टो पर निश्चित रिटर्न का लालच दिया जाता है।',
    },
    redFlags: [
      { en: 'Claims of guaranteed double or triple profits in a few days.', hi: 'कुछ ही दिनों में दोगुने या तिगुने मुनाफ़े की गारंटी।' },
      { en: 'Requests transfers into personal or unrelated company bank accounts.', hi: 'पैसे किसी निजी या असंबद्ध बैंक खाते में भेजने की माँग।' },
    ],
    whatToDo: [
      { en: 'Stop depositing money and verify any broker directly on the official SEBI website.', hi: 'पैसे जमा करना रोकें और किसी भी ब्रोकर की जाँच आधिकारिक SEBI वेबसाइट पर करें।' },
      { en: 'Save screenshots of the group and transactions, then report to 1930 and cybercrime.gov.in.', hi: 'ग्रुप व लेन-देन के स्क्रीनशॉट सहेजें और 1930 व cybercrime.gov.in पर रिपोर्ट करें।' },
    ],
    prevention: {
      en: 'No legitimate financial platform guarantees risk-free daily returns inside chat groups.',
      hi: 'कोई भी वैध वित्तीय प्लेटफ़ॉर्म चैट ग्रुप के ज़रिए बिना जोखिम निश्चित दैनिक रिटर्न की गारंटी नहीं देता।',
    },
  },
  {
    id: 'loan-app-extortion',
    title: { en: 'Instant Loan App Harassment Scams', hi: 'इंस्टैंट लोन ऐप और ब्लैकमेलिंग ठगी' },
    summary: {
      en: 'Unregulated loan apps offer instant cash via APK links, harvest contacts and photos, and threaten borrowers with harassment even after repayment.',
      hi: 'अवैध लोन ऐप APK लिंक से तुरंत कर्ज़ देकर कॉन्टैक्ट्स व फ़ोटो चुरा लेते हैं और भुगतान के बाद भी ब्लैकमेल करते हैं।',
    },
    redFlags: [
      { en: 'Loan app is sent as a direct APK file instead of a verified store listing.', hi: 'लोन ऐप को सीधे APK फ़ाइल के रूप में भेजा जाना।' },
      { en: 'Demands full access to contacts, gallery, and call logs immediately.', hi: 'कॉन्टैक्ट्स, गैलरी और कॉल लॉग की पूरी अनुमति माँगना।' },
    ],
    whatToDo: [
      { en: 'Do not pay extortion threats; revoke app permissions and preserve all threat evidence.', hi: 'धमकियों से डरकर पैसे न दें; ऐप की अनुमतियाँ हटाएँ और सभी सबूत सुरक्षित रखें।' },
      { en: 'Report harassment and unauthorized apps at cybercrime.gov.in or call 1930.', hi: 'उत्पीड़न और अवैध ऐप की रिपोर्ट cybercrime.gov.in या 1930 पर करें।' },
    ],
    prevention: {
      en: 'Borrow only from RBI-registered banks or regulated NBFCs with transparent written terms.',
      hi: 'केवल RBI-पंजीकृत बैंकों या मान्यता प्राप्त NBFC से ही स्पष्ट लिखित शर्तों पर ऋण लें।',
    },
  },
  {
    id: 'sim-swap-parcel',
    title: { en: 'Courier/Customs Parcel & SIM Swap Scams', hi: 'कूरियर/कस्टम्स पार्सल और SIM स्वैप ठगी' },
    summary: {
      en: 'Calls claim a blocked parcel or pending SIM e-KYC needs immediate action, aiming to collect OTPs, identity numbers, or hijack mobile signals.',
      hi: 'कॉल में कस्टम्स पार्सल या SIM e-KYC बंद होने का डर दिखाकर OTP, पहचान विवरण या मोबाइल नेटवर्क पर कब्ज़ा करने की कोशिश की जाती है।',
    },
    redFlags: [
      { en: 'Unexpected signal drop on your mobile phone for a long period.', hi: 'अचानक लंबे समय तक मोबाइल नेटवर्क/सिग्नल गायब होना।' },
      { en: 'Courier call demanding a "customs clearance fee" via UPI.', hi: 'कूरियर कॉल पर UPI से "कस्टम्स शुल्क" माँगना।' },
    ],
    whatToDo: [
      { en: 'Contact your telecom operator immediately from another phone if your SIM loses signal.', hi: 'सिग्नल बंद होने पर किसी अन्य फ़ोन से तुरंत अपने टेलीकॉम ऑपरेटर से संपर्क करें।' },
      { en: 'Track parcels strictly on the official courier website using your own order ID.', hi: 'पार्सल की स्थिति केवल अपने ऑर्डर नंबर से आधिकारिक वेबसाइट पर जाँचें।' },
    ],
    prevention: {
      en: 'Never share SIM swap codes, Aadhaar OTPs, or courier fees demanded over unsolicited calls.',
      hi: 'अनचाही कॉल पर कभी भी SIM स्वैप कोड, आधार OTP या कस्टम्स शुल्क साझा न करें।',
    },
  },
  {
    id: 'apk-screen-share',
    title: { en: 'Malicious APK & Screen-Sharing Scams', hi: 'ख़तरनाक APK और स्क्रीन-शेयरिंग ठगी' },
    summary: {
      en: 'Scammers send fake wedding invites, e-challan notices, or "support" APKs that read OTP SMS messages or let them watch your screen during banking.',
      hi: 'नकली शादी के कार्ड, ई-चालान या "सपोर्ट" APK भेजकर OTP संदेश पढ़े जाते हैं या स्क्रीन शेयर कर बैंकिंग डेटा देखा जाता है।',
    },
    redFlags: [
      { en: 'An unknown contact sends an `.apk` file labeled "Wedding Card", "Challan", or "Support".', hi: 'अनजान नंबर से "शादी कार्ड", "चालान" या "सपोर्ट" नाम की `.apk` फ़ाइल मिलना।' },
      { en: 'Caller instructs you to keep screen sharing open while opening a banking/UPI app.', hi: 'कॉलर बैंक या UPI ऐप खोलते समय स्क्रीन शेयरिंग चालू रखने को कहता है।' },
    ],
    whatToDo: [
      { en: 'Turn off mobile data/Wi-Fi immediately if you installed an unknown APK, and uninstall it in safe mode if needed.', hi: 'अनजान APK इंस्टॉल होने पर तुरंत इंटरनेट बंद करें और सुरक्षित तरीके से अनइंस्टॉल करें।' },
      { en: 'Change banking passwords from a separate trusted device and inform your bank + 1930.', hi: 'किसी अन्य सुरक्षित डिवाइस से पासवर्ड बदलें और बैंक व 1930 को सूचित करें।' },
    ],
    prevention: {
      en: 'Keep "Install unknown apps" turned off for messaging apps and browsers.',
      hi: 'मैसेजिंग ऐप और ब्राउज़र के लिए "अनजान ऐप इंस्टॉल करें" अनुमति बंद रखें।',
    },
  },
];

export interface LabScenario {
  id: string;
  title: BilingualText;
  description: BilingualText;
  difficulty: 'beginner' | 'intermediate';
  type: 'inbox' | 'url-compare' | 'call-branch' | 'incident';
}

export const LAB_SCENARIOS: LabScenario[] = [
  {
    id: 'lab-inbox',
    title: { en: 'Inbox Phishing Inspector', hi: 'इनबॉक्स फ़िशिंग निरीक्षक' },
    description: {
      en: 'Review 4 fictional emails and SMS alerts. Identify the safe action and spot each manipulation clue.',
      hi: '4 काल्पनिक ईमेल और SMS की जाँच करें। सही सुरक्षित कदम चुनें और धोखे के संकेत पहचानें।',
    },
    difficulty: 'beginner',
    type: 'inbox',
  },
  {
    id: 'lab-urls',
    title: { en: 'Lookalike Domain Spotter', hi: 'नकली डोमेन पहचान लैब' },
    description: {
      en: 'Compare pairs of fictional web addresses side-by-side to catch subdomain tricks, HTTP, and typosquatting.',
      hi: 'सबडोमेन चाल, HTTP और स्पेलिंग धोखे को पकड़ने के लिए काल्पनिक वेब पतों की तुलना करें।',
    },
    difficulty: 'beginner',
    type: 'url-compare',
  },
  {
    id: 'lab-call',
    title: { en: 'Social Engineering Call Simulation', hi: 'फ़र्ज़ी कॉल बचाव सिमुलेशन' },
    description: {
      en: 'Practice responding calmly step-by-step to a fictional "fake KYC/customs officer" scenario.',
      hi: 'एक काल्पनिक "नकली KYC/कस्टम्स अधिकारी" कॉल का शांत तरीके से सामना करने का अभ्यास करें।',
    },
    difficulty: 'beginner',
    type: 'call-branch',
  },
  {
    id: 'lab-incident',
    title: { en: 'Incident Response Triage Order', hi: 'घटना प्रतिक्रिया क्रम अभ्यास' },
    description: {
      en: 'Put safe defensive recovery steps in the right priority after someone accidentally shares an OTP.',
      hi: 'गलती से OTP साझा हो जाने के बाद सही प्राथमिकता क्रम में रक्षात्मक कदम चुनें।',
    },
    difficulty: 'intermediate',
    type: 'incident',
  },
];

export interface ChecklistItem {
  id: string;
  category: BilingualText;
  label: BilingualText;
  tip: BilingualText;
}

export const PRIVACY_CHECKLIST: ChecklistItem[] = [
  {
    id: 'pc-email-2fa',
    category: { en: 'Accounts', hi: 'खाते' },
    label: { en: 'Turn on 2FA / Passkey on primary email', hi: 'मुख्य ईमेल पर 2FA / पासकी चालू है' },
    tip: { en: 'Protects password resets for nearly all other accounts.', hi: 'लगभग सभी अन्य खातों के रीसेट को सुरक्षित रखता है।' },
  },
  {
    id: 'pc-unique-pw',
    category: { en: 'Accounts', hi: 'खाते' },
    label: { en: 'Use separate passwords for banking & email', hi: 'बैंक और ईमेल के लिए अलग पासवर्ड हैं' },
    tip: { en: 'Stops one data breach from unlocking everything else.', hi: 'एक लीक से बाकी खाते सुरक्षित रहते हैं।' },
  },
  {
    id: 'pc-phone-lock',
    category: { en: 'Device', hi: 'डिवाइस' },
    label: { en: '6+ digit PIN or biometric lock enabled', hi: '6+ अंकों का पिन या बायोमेट्रिक लॉक चालू है' },
    tip: { en: 'Basic protection if a phone is lost or borrowed.', hi: 'फ़ोन खोने पर बुनियादी सुरक्षा देता है।' },
  },
  {
    id: 'pc-updates',
    category: { en: 'Device', hi: 'डिवाइस' },
    label: { en: 'Phone OS and web browser are up to date', hi: 'फ़ोन OS और ब्राउज़र अपडेट हैं' },
    tip: { en: 'Installs important security patches automatically.', hi: 'महत्वपूर्ण सुरक्षा पैच स्वतः लागू होते हैं।' },
  },
  {
    id: 'pc-permissions',
    category: { en: 'Device', hi: 'डिवाइस' },
    label: { en: 'Reviewed app permissions (SMS, Mic, Location)', hi: 'ऐप अनुमतियाँ (SMS, माइक, लोकेशन) जाँची हैं' },
    tip: { en: 'Remove unnecessary access from rarely used apps.', hi: 'कम उपयोग होने वाले ऐप्स की अनावश्यक अनुमति हटाएँ।' },
  },
  {
    id: 'pc-social-private',
    category: { en: 'Social', hi: 'सोशल मीडिया' },
    label: { en: 'Social media profiles restricted from strangers', hi: 'सोशल मीडिया प्रोफ़ाइल अनजान लोगों से सीमित हैं' },
    tip: { en: 'Helps prevent impersonation and oversharing.', hi: 'नकल और अनावश्यक जानकारी उजागर होने से बचाता है।' },
  },
  {
    id: 'pc-whatsapp-2sv',
    category: { en: 'Messaging', hi: 'मैसेजिंग' },
    label: { en: 'Messaging app Two-Step Verification PIN set', hi: 'मैसेजिंग ऐप का टू-स्टेप वेरिफिकेशन पिन सेट है' },
    tip: { en: 'Helps stop unauthorized account takeovers.', hi: 'अनधिकृत खाता कब्जे को रोकता है।' },
  },
  {
    id: 'pc-backup',
    category: { en: 'Recovery', hi: 'रिकवरी' },
    label: { en: 'Important photos & docs backed up separately', hi: 'ज़रूरी फ़ोटो और दस्तावेज़ों का अलग बैकअप है' },
    tip: { en: 'Protects against theft, damage, or accidental deletion.', hi: 'चोरी, खराबी या डिलीट होने से बचाता है।' },
  },
];

export const WEBSITE_CHECKLIST: ChecklistItem[] = [
  {
    id: 'ws-domain',
    category: { en: 'Address', hi: 'पता' },
    label: { en: 'Checked the real domain right before the first "/"', hi: 'पहले "/" से ठीक पहले वाला असली डोमेन जाँचा' },
    tip: { en: 'Example: example.gov.in — not gov.in.random-site.xyz.', hi: 'उदाहरण: example.gov.in — न कि gov.in.random-site.xyz।' },
  },
  {
    id: 'ws-https',
    category: { en: 'Connection', hi: 'कनेक्शन' },
    label: { en: 'Confirmed HTTPS is used (especially before forms)', hi: 'HTTPS होने की पुष्टि की (विशेषतः फॉर्म से पहले)' },
    tip: { en: 'Note: HTTPS encrypts traffic but does not guarantee honesty.', hi: 'नोट: HTTPS डेटा एन्क्रिप्ट करता है, पर साइट ईमानदार होने की गारंटी नहीं।' },
  },
  {
    id: 'ws-typos',
    category: { en: 'Quality', hi: 'गुणवत्ता' },
    label: { en: 'Checked for suspicious spelling or brand misspellings', hi: 'संदिग्ध वर्तनी या नाम की गलत स्पेलिंग जाँची' },
    tip: { en: 'Scammers often swap letters like 0 for O or rn for m.', hi: 'ठग अक्सर O की जगह 0 या m की जगह rn लिख देते हैं।' },
  },
  {
    id: 'ws-contact',
    category: { en: 'Trust', hi: 'विश्वास' },
    label: { en: 'Found real contact details, refund & privacy policy', hi: 'वास्तविक संपर्क, रिफ़ंड और गोपनीयता नीति देखी' },
    tip: { en: 'Fake stores often have blank pages or copied Gmail addresses.', hi: 'नकली साइटों पर अक्सर अधूरे पेज या निजी Gmail पते होते हैं।' },
  },
  {
    id: 'ws-payment',
    category: { en: 'Payment', hi: 'भुगतान' },
    label: { en: 'Verified official payment gateway (never personal UPI to buy)', hi: 'आधिकारिक भुगतान गेटवे जाँचा (निजी UPI पर सीधा ट्रांसफर नहीं)' },
    tip: { en: 'Avoid "90% off" deals forcing direct bank or QR payments.', hi: '90% छूट के नाम पर सीधे बैंक या QR भुगतान से बचें।' },
  },
  {
    id: 'ws-reviews',
    category: { en: 'Reputation', hi: 'विश्वसनीयता' },
    label: { en: 'Searched independent reviews outside the website itself', hi: 'वेबसाइट के बाहर स्वतंत्र समीक्षाएँ देखीं' },
    tip: { en: 'On-page reviews can easily be fabricated.', hi: 'वेबसाइट के अंदर लिखी समीक्षाएँ आसानी से नकली हो सकती हैं।' },
  },
];

export const DEEPFAKE_CLUES: { id: string; title: BilingualText; detail: BilingualText }[] = [
  {
    id: 'df-mouth',
    title: { en: 'Lip-sync & blinking mismatches', hi: 'होंठों और पलकों का असंगत तालमेल' },
    detail: { en: 'Watch whether speech sounds slightly out of sync with mouth shapes or blinking looks unnaturally rare/rigid.', hi: 'देखें कि आवाज़ होंठों के हिलने से थोड़ी अलग तो नहीं या पलकें असामान्य रूप से स्थिर तो नहीं हैं।' },
  },
  {
    id: 'df-lighting',
    title: { en: 'Strange edges, hairlines & lighting', hi: 'किनारों, बालों और रोशनी में अंतर' },
    detail: { en: 'Synthetic faces often flicker slightly around glasses, earrings, hair boundaries, or background lines.', hi: 'नकली चेहरों में चश्मे, बाल, कान या पृष्ठभूमि के किनारों पर हल्की गड़बड़ी दिख सकती है।' },
  },
  {
    id: 'df-urgency',
    title: { en: 'Emotional panic or secret money demand', hi: 'अत्यधिक भावुकता या गुप्त पैसों की माँग' },
    detail: { en: 'Scammers rely on stress so you stop questioning poor audio or video quality.', hi: 'ठग डर या जल्दी पैदा करते हैं ताकि आप वीडियो या आवाज़ की कमी पर ध्यान न दें।' },
  },
  {
    id: 'df-verify',
    title: { en: 'Always verify out-of-band', hi: 'हमेशा अलग माध्यम से पुष्टि करें' },
    detail: { en: 'Visual clues alone cannot catch modern synthetic media. Call back on a known number or check official news sources.', hi: 'केवल आँखों से देखकर हर आधुनिक डीपफेक पकड़ना संभव नहीं। पुराने नंबर पर कॉल कर या आधिकारिक समाचार से पुष्टि करें।' },
  },
];

export const CAREER_ROADMAPS = [
  {
    id: 'soc',
    title: { en: 'Security Operations (SOC) Foundations', hi: 'सिक्योरिटी ऑपरेशंस (SOC) मूल आधार' },
    summary: {
      en: 'Focuses on monitoring alerts, reading basic logs, recognizing phishing campaigns, and documenting incident timelines.',
      hi: 'अलर्ट की निगरानी, लॉग पढ़ना, फ़िशिंग पहचानना और घटना की समय-रेखा लिखना सीखना।',
    },
    skills: [
      { en: 'Networking fundamentals (DNS, HTTP, TCP/IP)', hi: 'नेटवर्किंग मूल बातें (DNS, HTTP, TCP/IP)' },
      { en: 'Operating system logs (Linux & Windows basics)', hi: 'ऑपरेटिंग सिस्टम लॉग (Linux और Windows मूल बातें)' },
      { en: 'Phishing header inspection & incident reporting', hi: 'फ़िशिंग हेडर जाँच और घटना रिपोर्टिंग' },
    ],
    projectIdea: {
      en: 'Build a clean sample incident report template documenting a fictional phishing alert from detection to containment.',
      hi: 'एक काल्पनिक फ़िशिंग अलर्ट की पहचान से रोकथाम तक की स्पष्ट रिपोर्ट का टेम्पलेट बनाएँ।',
    },
  },
  {
    id: 'grc',
    title: { en: 'Privacy, Awareness & GRC', hi: 'गोपनीयता, जागरूकता और GRC' },
    summary: {
      en: 'Ideal for non-coding learners who enjoy clear communication, policy checklists, risk awareness, and user training.',
      hi: 'बिना कोडिंग के सीखने वालों के लिए उपयुक्त—नीति, जोखिम जागरूकता और प्रशिक्षण।',
    },
    skills: [
      { en: 'Risk basics & frameworks (NIST CSF, ISO overview)', hi: 'जोखिम मूल बातें और फ़्रेमवर्क (NIST CSF, ISO परिचय)' },
      { en: 'Plain-language security awareness writing', hi: 'सरल भाषा में सुरक्षा जागरूकता सामग्री लिखना' },
      { en: 'Data privacy principles & checklist audits', hi: 'डेटा गोपनीयता सिद्धांत और चेकलिस्ट समीक्षा' },
    ],
    projectIdea: {
      en: 'Create a 1-page digital safety guide in Hindi and English for a local school or senior citizen group.',
      hi: 'स्थानीय स्कूल या वरिष्ठ नागरिकों के लिए हिंदी और अंग्रेज़ी में 1 पेज की डिजिटल सुरक्षा गाइड बनाएँ।',
    },
  },
  {
    id: 'appsec',
    title: { en: 'Defensive Web App Basics', hi: 'रक्षात्मक वेब ऐप सुरक्षा मूल बातें' },
    summary: {
      en: 'Helps students and developers write safer web applications using input validation, escaping, and OWASP guidance.',
      hi: 'छात्रों और डेवलपर्स को इनपुट सत्यापन, आउटपुट एस्केपिंग और OWASP के साथ सुरक्षित वेब ऐप बनाना सिखाता है।',
    },
    skills: [
      { en: 'Browser security model (HTTPS, CSP, cookies)', hi: 'ब्राउज़र सुरक्षा मॉडल (HTTPS, CSP, कुकीज़)' },
      { en: 'OWASP Top 10 conceptual understanding', hi: 'OWASP Top 10 की वैचारिक समझ' },
      { en: 'Secure input validation & dependency updates', hi: 'सुरक्षित इनपुट सत्यापन और डिपेंडेंसी अपडेट' },
    ],
    projectIdea: {
      en: 'Audit a small personal React form for XSS risks, missing labels, and local storage exposure.',
      hi: 'किसी छोटे व्यक्तिगत React फ़ॉर्म की XSS जोखिम, लेबल और लोकल स्टोरेज सुरक्षा के लिए समीक्षा करें।',
    },
  },
  {
    id: 'analyst',
    title: { en: 'Cybersecurity Analyst', hi: 'साइबर सुरक्षा विश्लेषक' },
    summary: {
      en: 'Connects risk assessments, vulnerability tracking, user awareness, and defensive reporting for small or large teams.',
      hi: 'जोखिम आकलन, कमज़ोरी ट्रैकिंग, जागरूकता और रक्षात्मक रिपोर्टिंग का संयोजन।',
    },
    skills: [
      { en: 'Asset inventory & risk prioritization basics', hi: 'संपत्ति सूची और जोखिम प्राथमिकता' },
      { en: 'Clear executive and beginner reporting', hi: 'स्पष्ट और सरल रिपोर्ट लेखन' },
      { en: 'Security awareness campaign planning', hi: 'सुरक्षा जागरूकता योजना' },
    ],
    projectIdea: {
      en: 'Write a 1-page risk assessment checklist for a fictional college library website.',
      hi: 'एक काल्पनिक कॉलेज लाइब्रेरी वेबसाइट के लिए जोखिम मूल्यांकन चेकलिस्ट बनाएँ।',
    },
  },
  {
    id: 'sec-eng',
    title: { en: 'Security Engineer', hi: 'सिक्योरिटी इंजीनियर' },
    summary: {
      en: 'Builds safer systems by automating updates, configuring access control, hardening servers, and applying least privilege.',
      hi: 'अपडेट स्वचालन, एक्सेस नियंत्रण और न्यूनतम विशेषाधिकार से सुरक्षित सिस्टम बनाना।',
    },
    skills: [
      { en: 'Linux administration & scripting basics', hi: 'Linux प्रशासन और स्क्रिप्टिंग मूल बातें' },
      { en: 'Identity & access control (IAM, MFA)', hi: 'पहचान और एक्सेस नियंत्रण (IAM, MFA)' },
      { en: 'Secure configuration & patching habits', hi: 'सुरक्षित सेटिंग और पैचिंग' },
    ],
    projectIdea: {
      en: 'Document a defensive hardening checklist for a local home router and personal laptop.',
      hi: 'घर के राउटर और निजी लैपटॉप के लिए सुरक्षा हार्डनिंग चेकलिस्ट तैयार करें।',
    },
  },
  {
    id: 'cloud-sec',
    title: { en: 'Cloud Security Professional', hi: 'क्लाउड सुरक्षा विशेषज्ञ' },
    summary: {
      en: 'Focuses on shared responsibility, least-privilege IAM policies, encrypted backups, and preventing public storage leaks.',
      hi: 'साझा ज़िम्मेदारी, IAM नीति, एन्क्रिप्टेड बैकअप और सार्वजनिक स्टोरेज लीक रोकना।',
    },
    skills: [
      { en: 'Shared responsibility & IAM fundamentals', hi: 'साझा ज़िम्मेदारी और IAM मूल बातें' },
      { en: 'Storage encryption & public-link auditing', hi: 'स्टोरेज एन्क्रिप्शन और अनुमति जाँच' },
      { en: 'Logging and alert hygiene in cloud accounts', hi: 'क्लाउड लॉग और अलर्ट निगरानी' },
    ],
    projectIdea: {
      en: 'Design a simple diagram illustrating safe vs. unsafe cloud folder sharing rules.',
      hi: 'सुरक्षित और असुरक्षित क्लाउड फ़ोल्डर शेयरिंग नियमों का सरल आरेख बनाएँ।',
    },
  },
  {
    id: 'ai-sec',
    title: { en: 'AI Security Professional', hi: 'AI सुरक्षा विशेषज्ञ' },
    summary: {
      en: 'Addresses data-privacy boundaries, synthetic media literacy, human-in-the-loop verification, and trustworthy evaluation.',
      hi: 'डेटा गोपनीयता, सिंथेटिक मीडिया जागरूकता और मानव सत्यापन के साथ सुरक्षित AI उपयोग।',
    },
    skills: [
      { en: 'Privacy hygiene & data minimization for AI tools', hi: 'AI टूल के लिए गोपनीयता नियम' },
      { en: 'Recognizing synthetic media limits', hi: 'सिंथेटिक मीडिया की सीमाएँ समझना' },
      { en: 'Testing output reliability honestly', hi: 'आउटपुट विश्वसनीयता की ईमानदार जाँच' },
    ],
    projectIdea: {
      en: 'Publish a short family checklist on verifying urgent voice or video requests safely.',
      hi: 'संदिग्ध आवाज़ या वीडियो अनुरोध की सुरक्षित पुष्टि पर पारिवारिक चेकलिस्ट बनाएँ।',
    },
  },
  {
    id: 'forensics',
    title: { en: 'Digital Forensics & Researcher', hi: 'डिजिटल फ़ॉरेंसिक एवं शोधकर्ता' },
    summary: {
      en: 'Preserves timelines, screenshots, and integrity hashes legally—always within authorized, ethical boundaries.',
      hi: 'समय-रेखा, स्क्रीनशॉट और हैश साक्ष्य कानूनी और नैतिक सीमाओं के भीतर सुरक्षित रखना।',
    },
    skills: [
      { en: 'Evidence preservation & timeline documentation', hi: 'साक्ष्य संरक्षण और समय-रेखा लेखन' },
      { en: 'Hashing & file integrity verification concepts', hi: 'हैशिंग और अखंडता सत्यापन' },
      { en: 'Responsible disclosure & legal awareness', hi: 'ज़िम्मेदार प्रकटीकरण और कानूनी समझ' },
    ],
    projectIdea: {
      en: 'Create a fictional case-note workbook tracking sample scam clues chronologically.',
      hi: 'काल्पनिक ठगी संकेतों का क्रमबद्ध अध्ययन नोट तैयार करें।',
    },
  },
];

export const INTERVIEW_QA: { id: string; q: BilingualText; a: BilingualText }[] = [
  {
    id: 'iq-1',
    q: { en: 'What is the difference between encoding, encryption, and hashing?', hi: 'एन्कोडिंग, एन्क्रिप्शन और हैशिंग में क्या अंतर है?' },
    a: {
      en: 'Encoding formats data for transport (reversible without a key). Encryption hides data using a secret key (reversible with the key). Hashing creates a one-way fixed fingerprint (used for verifying integrity or storing passwords safely with salt).',
      hi: 'एन्कोडिंग डेटा का प्रारूप बदलती है (बिना कुंजी वापस हो सकती है)। एन्क्रिप्शन कुंजी से डेटा छुपाता है। हैशिंग एक-तरफ़ा फ़िंगरप्रिंट बनाती है (अखंडता जाँच या सुरक्षित पासवर्ड संग्रहण हेतु)।',
    },
  },
  {
    id: 'iq-2',
    q: { en: 'How do you explain phishing to a non-technical family member?', hi: 'आप बिना तकनीकी ज्ञान वाले परिजन को फ़िशिंग कैसे समझाएँगे?' },
    a: {
      en: 'Compare it to a stranger wearing a fake uniform knocking on the door asking for house keys because of an "emergency." Always pause and verify through an official number you already trust.',
      hi: 'इसकी तुलना नकली वर्दी में किसी अजनबी से करें जो "आपातकाल" कहकर घर की चाबी माँगे। हमेशा रुककर अपने भरोसेमंद आधिकारिक नंबर से पुष्टि करें।',
    },
  },
  {
    id: 'iq-3',
    q: { en: 'Why is least privilege important?', hi: 'न्यूनतम विशेषाधिकार (Least Privilege) क्यों महत्वपूर्ण है?' },
    a: {
      en: 'Giving each user and app only the minimum access needed limits the damage if an account is compromised or an app misbehaves.',
      hi: 'हर उपयोगकर्ता और ऐप को केवल ज़रूरी अनुमति देने से किसी गड़बड़ी या खाते के उजागर होने पर नुकसान सीमित रहता है।',
    },
  },
];

export interface Article {
  id: string;
  category: BilingualText;
  readTimeMinutes: number;
  title: BilingualText;
  excerpt: BilingualText;
  paragraphs: BilingualText[];
  sourceNote: BilingualText;
}

export const ARTICLES: Article[] = [
  {
    id: 'art-passkeys',
    category: { en: 'Accounts', hi: 'खाते' },
    readTimeMinutes: 4,
    title: { en: 'A Beginner Guide to Passkeys vs. Passwords', hi: 'पासकी बनाम पासवर्ड: सरल मार्गदर्शिका' },
    excerpt: {
      en: 'Understand how passkeys reduce phishing risk without forcing you to memorize complex symbols.',
      hi: 'जानें कि बिना कठिन चिह्न याद किए पासकी फ़िशिंग के जोखिम को कैसे कम करती हैं।',
    },
    paragraphs: [
      {
        en: 'Traditional passwords can be guessed, reused, or typed into lookalike websites. Passkeys use cryptography stored securely on your device and only work on the authentic registered website domain.',
        hi: 'पारंपरिक पासवर्ड का अनुमान लगाया जा सकता है या वे नकली वेबसाइट पर डाले जा सकते हैं। पासकी आपके डिवाइस पर सुरक्षित रूप से सहेजी जाती हैं और केवल असली वेबसाइट डोमेन पर काम करती हैं।',
      },
      {
        en: 'When major services like Google, Apple, or Microsoft offer passkeys, enabling one alongside recovery options makes daily sign-ins both faster and harder to phish.',
        hi: 'जब प्रमुख सेवाएँ पासकी का विकल्प दें, तो रिकवरी विकल्प के साथ इसे चालू करने से लॉगिन आसान और अधिक सुरक्षित दोनों हो जाता है।',
      },
    ],
    sourceNote: {
      en: 'Educational guidance aligned with public recommendations from CISA and NIST.',
      hi: 'CISA और NIST के सार्वजनिक दिशानिर्देशों पर आधारित शैक्षिक जानकारी।',
    },
  },
  {
    id: 'art-parents',
    category: { en: 'Family Safety', hi: 'पारिवारिक सुरक्षा' },
    readTimeMinutes: 5,
    title: { en: 'Talking to Children About Online Scams Without Fear', hi: 'बच्चों से बिना डर ऑनलाइन ठगी पर कैसे बात करें' },
    excerpt: {
      en: 'Open conversations beat secret monitoring. Build simple pause-and-check habits together at home.',
      hi: 'डर या निगरानी के बजाय खुली बातचीत बेहतर है। घर में मिलकर रुकने और जाँचने की आदत बनाएँ।',
    },
    paragraphs: [
      {
        en: 'Students often hide suspicious messages or cyberbullying because they fear losing phone access. Reassuring children that asking for help will never lead to immediate punishment encourages early reporting.',
        hi: 'अक्सर छात्र फ़ोन छिन जाने के डर से संदिग्ध संदेश छुपा लेते हैं। उन्हें भरोसा दिलाएँ कि मदद माँगने पर डांटा नहीं जाएगा—इससे समस्या समय रहते हल होती है।',
      },
      {
        en: 'Practice simple games at the dinner table: look at an obvious fake prize SMS together and let children point out the clues.',
        hi: 'परिवार के साथ किसी स्पष्ट नकली इनाम वाले SMS को देखकर बच्चों को खुद उसके संकेत पहचानने दें।',
      },
    ],
    sourceNote: {
      en: 'Educational recommendations prepared for CyberShield AI families.',
      hi: 'CyberShield AI परिवारों के लिए तैयार शैक्षिक सुझाव।',
    },
  },
  {
    id: 'art-certin',
    category: { en: 'Trusted Sources', hi: 'विश्वसनीय स्रोत' },
    readTimeMinutes: 3,
    title: { en: 'Where to Read Official Cybersecurity Advisories', hi: 'आधिकारिक साइबर सुरक्षा सलाह कहाँ पढ़ें' },
    excerpt: {
      en: 'Skip forwarded panic messages. Follow authoritative public sources for real updates and reporting.',
      hi: 'अफ़वाह वाले फ़ॉरवर्ड संदेशों को छोड़ें और सही जानकारी के लिए प्रमाणित स्रोतों का पालन करें।',
    },
    paragraphs: [
      {
        en: 'In India, refer to the Indian Computer Emergency Response Team (CERT-In) for public vulnerability advisories, and the National Cyber Crime Reporting Portal (https://cybercrime.gov.in/) plus helpline 1930 for reporting incidents.',
        hi: 'भारत में सार्वजनिक सुरक्षा सलाह के लिए CERT-In और घटनाओं की रिपोर्ट के लिए राष्ट्रीय साइबर अपराध पोर्टल (https://cybercrime.gov.in/) तथा हेल्पलाइन 1930 का उपयोग करें।',
      },
      {
        en: 'Globally, OWASP, CISA, and NIST provide free, well-maintained educational frameworks and practical hygiene checklists.',
        hi: 'वैश्विक स्तर पर OWASP, CISA और NIST मुफ़्त और विश्वसनीय सुरक्षा फ़्रेमवर्क व चेकलिस्ट उपलब्ध कराते हैं।',
      },
    ],
    sourceNote: {
      en: 'Reference list of official public institutions. No statistics or incidents are fabricated.',
      hi: 'आधिकारिक सार्वजनिक संस्थानों की सूची। कोई आँकड़ा या घटना काल्पनिक रूप से नहीं जोड़ी गई है।',
    },
  },
];

export const SCAM_EXPLAINER_SCENARIOS = [
  {
    id: 'exp-1',
    title: { en: 'Fake Job / Telegram Task Trap', hi: 'नकली जॉब / टेलीग्राम टास्क जाल' },
    steps: [
      { en: '1. Hook: Unsolicited WhatsApp message offers Rs 2,000/day for liking videos.', hi: '1. आकर्षण: अनजान WhatsApp संदेश वीडियो लाइक करने पर Rs 2,000/दिन का प्रस्ताव देता है।' },
      { en: '2. Trust-building: You receive Rs 150–300 once to prove it "works."', hi: '2. भरोसा: यह दिखाने के लिए कि काम असली है, एक बार Rs 150–300 भेजे जाते हैं।' },
      { en: '3. Escalation: Moved to a group asking for Rs 5,000+ "prepaid tasks."', hi: '3. दबाव: फिर ग्रुप में जोड़कर Rs 5,000+ जमा करने को कहा जाता है।' },
      { en: '4. Break the chain: Stop before sending any money and exit/report the group.', hi: '4. बचाव: एक भी रुपया भेजने से पहले रुकें और ग्रुप छोड़कर रिपोर्ट करें।' },
    ],
  },
  {
    id: 'exp-2',
    title: { en: 'Fake Courier & Digital Arrest Chain', hi: 'नकली कूरियर और डिजिटल अरेस्ट श्रृंखला' },
    steps: [
      { en: '1. Fear hook: Automated call says an international parcel was seized.', hi: '1. डर: रिकॉर्डेड कॉल कहती है कि विदेशी पार्सल पकड़ा गया है।' },
      { en: '2. Transfer: Connected to a fake "officer" on video call using uniform backdrops.', hi: '2. स्थानांतरण: नकली वर्दी वाले "अधिकारी" से वीडियो कॉल पर जोड़ा जाता है।' },
      { en: '3. Isolation: Instructed not to tell family or hang up.', hi: '3. अलगाव: परिवार को न बताने और कॉल न काटने का आदेश।' },
      { en: '4. Break the chain: Disconnect immediately—law enforcement never does video-call arrests.', hi: '4. बचाव: तुरंत कॉल काटें—असली पुलिस वीडियो कॉल पर गिरफ्तारी नहीं करती।' },
    ],
  },
  {
    id: 'exp-3',
    title: { en: 'Second-Hand Marketplace QR Trap', hi: 'पुरानी चीज़ बेचते समय QR जाल' },
    steps: [
      { en: '1. Eager buyer: Agrees to full price immediately without checking condition.', hi: '1. जल्दबाज़ खरीदार: सामान देखे बिना पूरी कीमत देने को तैयार।' },
      { en: '2. Pretend transfer: Claims a Rs 10 test or army/business account requires QR scan.', hi: '2. झूठा बहाना: कहता है पैसे पाने के लिए QR कोड स्कैन करना होगा।' },
      { en: '3. Payment debit: Entering UPI PIN deducts money instead of adding it.', hi: '3. पैसे कटना: UPI पिन डालते ही पैसे आपके खाते से कट जाते हैं।' },
      { en: '4. Break the chain: Remember—no PIN or QR scan is ever required to receive money.', hi: '4. बचाव: याद रखें—पैसे पाने के लिए कभी भी पिन या QR स्कैन नहीं करना पड़ता।' },
    ],
  },
];
