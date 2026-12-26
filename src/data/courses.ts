import type { Course } from '../types';
import { EXTRA_COURSES } from './extraCourses';

export const CORE_COURSES: Course[] = [
  {
    id: 'foundations',
    slug: 'online-safety-foundations',
    category: 'foundations',
    difficulty: 'beginner',
    title: {
      en: 'Foundations of Online Safety',
      hi: 'ऑनलाइन सुरक्षा की नींव',
    },
    description: {
      en: 'Plain-language habits for students, parents, and first-time internet users to stay safe across phones, messaging apps, and everyday websites.',
      hi: 'छात्रों, अभिभावकों और नए इंटरनेट उपयोगकर्ताओं के लिए फ़ोन, मैसेजिंग ऐप और वेबसाइट पर सुरक्षित रहने की सरल आदतें।',
    },
    outcomes: [
      { en: 'Recognize how everyday online risks happen without fear or jargon.', hi: 'बिना डर या जटिल तकनीकी शब्दों के आम ऑनलाइन जोखिमों को समझना।' },
      { en: 'Verify websites, apps, and senders before trusting them.', hi: 'किसी वेबसाइट, ऐप या संदेश पर भरोसा करने से पहले पुष्टि करना।' },
      { en: 'Keep phones and laptops updated and safely backed up.', hi: 'फ़ोन और लैपटॉप को अपडेट व बैकअप के साथ सुरक्षित रखना।' },
    ],
    lessons: [
      {
        id: 'foundations-1',
        title: { en: 'How Everyday Online Trust Gets Exploited', hi: 'दैनिक ऑनलाइन भरोसे का दुरुपयोग कैसे होता है' },
        durationMinutes: 6,
        summary: {
          en: 'Most cyber incidents targeting families and students begin with urgency and impersonation, not Hollywood hacking.',
          hi: 'आम परिवारों और छात्रों से जुड़ी ज़्यादातर साइबर घटनाएँ जटिल हैकिंग से नहीं, बल्कि जल्दबाज़ी और नकली पहचान से शुरू होती हैं।',
        },
        keyTakeaways: [
          { en: 'Pause for 10 seconds whenever a message creates panic or excitement.', hi: 'जब भी कोई संदेश डर या अधिक लालच पैदा करे, 10 सेकंड रुककर सोचें।' },
          { en: 'Verify requests using a separate, trusted channel you look up yourself.', hi: 'किसी भी अनुरोध की पुष्टि हमेशा स्वयं खोजे गए अलग भरोसेमंद माध्यम से करें।' },
          { en: 'HTTPS locks your connection, not the honesty of a website.', hi: 'HTTPS केवल कनेक्शन सुरक्षित करता है, वेबसाइट असली होने की गारंटी नहीं देता।' },
        ],
        bodyParagraphs: [
          {
            en: 'Many beginners imagine online attackers breaking into devices through secret movie-style screens. In reality, most losses start with a polite or frightening message pretending to be a bank, school, courier, or relative.',
            hi: 'कई शुरुआती लोग सोचते हैं कि हमलावर फ़िल्मों की तरह कंप्यूटर में घुस जाते हैं। असल में, ज़्यादातर नुकसान बैंक, स्कूल, कूरियर या रिश्तेदार बनकर भेजे गए संदेशों से शुरू होते हैं।',
          },
          {
            en: 'Slowing down is your strongest everyday defense. Checking a phone number on an official statement, calling a family member back directly, or opening the official app instead of tapping a link prevents most avoidable scams.',
            hi: 'जल्दबाज़ी न करना आपका सबसे मज़बूत बचाव है। लिंक पर क्लिक करने के बजाय आधिकारिक ऐप खोलना या परिवार के सदस्य को अलग से कॉल करके पूछना अधिकतर ठगी रोक देता है।',
          },
        ],
        exampleBox: {
          label: { en: 'Illustrative Example', hi: 'उदाहरण के लिए' },
          content: {
            en: 'A message claims "Your parcel address is incomplete, pay Rs 5 to redeliver." Instead of tapping the link, open the shopping app directly to see your real order status.',
            hi: 'कोई संदेश कहता है "आपके पार्सल का पता अधूरा है, Rs 5 दें।" लिंक खोलने के बजाय सीधे शॉपिंग ऐप खोलकर अपने असली ऑर्डर की स्थिति जाँचें।',
          },
        },
        miniCheck: {
          question: {
            en: 'What is the safest first step after receiving an urgent bank alert SMS with a link?',
            hi: 'लिंक वाले किसी अत्यावश्यक बैंक अलर्ट SMS को देखने पर सबसे सुरक्षित पहला कदम क्या है?',
          },
          options: [
            { en: 'Tap the link quickly to prevent account blocking', hi: 'खाता बंद होने से बचाने के लिए तुरंत लिंक खोलें' },
            { en: 'Open the official bank app directly or call the number on the back of your card', hi: 'सीधे आधिकारिक बैंक ऐप खोलें या कार्ड के पीछे दिए नंबर पर कॉल करें' },
            { en: 'Reply to the SMS asking if it is real', hi: 'SMS का जवाब देकर पूछें कि क्या यह असली है' },
          ],
          correctIndex: 1,
          explanation: {
            en: 'Always verify independently through official apps or printed card numbers—never through links or numbers supplied inside an unexpected alert.',
            hi: 'हमेशा आधिकारिक ऐप या बैंक कार्ड पर छपे नंबर से अलग से पुष्टि करें—अचानक आए संदेश के लिंक या नंबर से नहीं।',
          },
        },
      },
      {
        id: 'foundations-2',
        title: { en: 'Safe Downloads, Apps & Permissions', hi: 'सुरक्षित डाउनलोड, ऐप और अनुमतियाँ' },
        durationMinutes: 7,
        summary: {
          en: 'Learn why official app stores, minimal permissions, and regular updates matter on older and newer smartphones.',
          hi: 'जानें कि पुराने और नए दोनों स्मार्टफोन पर आधिकारिक ऐप स्टोर, सीमित अनुमतियाँ और नियमित अपडेट क्यों ज़रूरी हैं।',
        },
        keyTakeaways: [
          { en: 'Avoid installing APK files received over WhatsApp, SMS, or Telegram.', hi: 'WhatsApp, SMS या Telegram पर आई APK फ़ाइलें कभी इंस्टॉल न करें।' },
          { en: 'Question apps that ask for SMS, Accessibility, or Contacts without a clear reason.', hi: 'जो ऐप बिना कारण SMS, एक्सेसिबिलिटी या कॉन्टैक्ट्स की अनुमति माँगे, उस पर सवाल उठाएँ।' },
          { en: 'Keep operating systems and browsers updated to patch known flaws.', hi: 'ज्ञात सुरक्षा कमज़ोरियाँ ठीक करने के लिए फ़ोन और ब्राउज़र को अपडेट रखें।' },
        ],
        bodyParagraphs: [
          {
            en: 'Fake apps pretending to be electricity bill tools, wedding invitations, or loan offers are frequently distributed as APK files. Once installed, malicious apps may read incoming OTP messages silently.',
            hi: 'बिजली बिल, शादी के कार्ड या लोन ऑफर के नाम पर नकली ऐप अक्सर APK फ़ाइल के रूप में भेजे जाते हैं। इंस्टॉल होने पर ये आपके आने वाले OTP संदेश चुपचाप पढ़ सकते हैं।',
          },
          {
            en: 'Every few months, review your phone settings under Apps and Permissions. Remove apps you no longer use and turn off camera, microphone, or location access for apps that do not need them.',
            hi: 'हर कुछ महीनों में फ़ोन की Settings में Apps और Permissions जाँचें। जिन ऐप्स का उपयोग आप नहीं करते उन्हें हटाएँ और अनावश्यक कैमरा, माइक या लोकेशन अनुमति बंद करें।',
          },
        ],
        miniCheck: {
          question: {
            en: 'A simple calculator app requests access to read your SMS messages and contacts. What should you do?',
            hi: 'एक सामान्य कैलकुलेटर ऐप आपके SMS और कॉन्टैक्ट्स पढ़ने की अनुमति माँगता है। आपको क्या करना चाहिए?',
          },
          options: [
            { en: 'Allow it so the app works faster', hi: 'अनुमति दे दें ताकि ऐप तेज़ चले' },
            { en: 'Deny the permission and consider uninstalling the app', hi: 'अनुमति अस्वीकार करें और ऐप को हटाने पर विचार करें' },
            { en: 'Only allow SMS during daytime', hi: 'केवल दिन के समय SMS की अनुमति दें' },
          ],
          correctIndex: 1,
          explanation: {
            en: 'A calculator never needs SMS or contact lists. Excessive permission requests are a classic sign of privacy abuse or spyware.',
            hi: 'कैलकुलेटर को SMS या कॉन्टैक्ट्स की कोई ज़रूरत नहीं होती। अनावश्यक अनुमतियाँ गोपनीयता के खतरे का संकेत हैं।',
          },
        },
      },
      {
        id: 'foundations-3',
        title: { en: 'Public Wi-Fi, Backups & Device Locks', hi: 'पब्लिक Wi-Fi, बैकअप और डिवाइस लॉक' },
        durationMinutes: 6,
        summary: {
          en: 'Simple everyday safeguards for shared networks, lost phones, and ransomware recovery.',
          hi: 'साझा नेटवर्क, खोए हुए फ़ोन और डेटा नुकसान से बचाव के सरल रोज़मर्रा के उपाय।',
        },
        keyTakeaways: [
          { en: 'Use mobile data instead of open public Wi-Fi for banking or shopping.', hi: 'बैंकिंग या खरीदारी के लिए खुले पब्लिक Wi-Fi की जगह मोबाइल डेटा का उपयोग करें।' },
          { en: 'Turn on a strong screen lock PIN (6+ digits) and Find My Device.', hi: 'मज़बूत स्क्रीन लॉक (6+ अंकों का पिन) और Find My Device चालू रखें।' },
          { en: 'Keep at least one offline or cloud backup of important family photos and documents.', hi: 'महत्वपूर्ण दस्तावेज़ों और फ़ोटो का कम से कम एक अलग बैकअप रखें।' },
        ],
        bodyParagraphs: [
          {
            en: 'Free Wi-Fi at cafés, stations, or airports can occasionally be imitated by nearby attackers. Checking news or maps is fine, but use your cellular connection for banking, UPI, and password changes.',
            hi: 'स्टेशन, कैफ़े या एयरपोर्ट के मुफ़्त Wi-Fi की नकल करना आसान हो सकता है। नक्शा या समाचार देखने में ठीक है, पर बैंकिंग, UPI और पासवर्ड बदलने के लिए मोबाइल डेटा चुनें।',
          },
          {
            en: 'If a phone is lost or broken, backups save precious memories and school or work documents. Follow the simple idea of keeping important files in more than one place.',
            hi: 'फ़ोन खोने या खराब होने पर बैकअप आपके ज़रूरी दस्तावेज़ और यादें बचाता है। ज़रूरी फ़ाइलों की एक अतिरिक्त सुरक्षित प्रति अलग जगह अवश्य रखें।',
          },
        ],
        miniCheck: {
          question: {
            en: 'Which connection is safer when transferring money using a banking app at a railway station?',
            hi: 'रेलवे स्टेशन पर बैंकिंग ऐप से पैसे भेजते समय कौन सा कनेक्शन अधिक सुरक्षित है?',
          },
          options: [
            { en: 'Unsecured open Wi-Fi named "Free_Station_Fast"', hi: 'खुला Wi-Fi जिसका नाम "Free_Station_Fast" हो' },
            { en: 'Your own mobile cellular data connection', hi: 'आपका अपना मोबाइल डेटा कनेक्शन' },
            { en: 'A stranger’s phone hotspot', hi: 'किसी अनजान व्यक्ति का हॉटस्पॉट' },
          ],
          correctIndex: 1,
          explanation: {
            en: 'Your cellular connection is generally far more trustworthy than an unverified public Wi-Fi hotspot.',
            hi: 'किसी अनजान पब्लिक Wi-Fi या हॉटस्पॉट की तुलना में आपका अपना मोबाइल डेटा अधिक सुरक्षित होता है।',
          },
        },
      },
    ],
    finalQuiz: [
      {
        id: 'fq-f-1',
        question: { en: 'What does HTTPS primarily protect?', hi: 'HTTPS मुख्य रूप से क्या सुरक्षित करता है?' },
        options: [
          { en: 'It guarantees the website company is honest', hi: 'यह गारंटी देता है कि कंपनी पूरी तरह ईमानदार है' },
          { en: 'It encrypts data moving between your browser and the website', hi: 'यह आपके ब्राउज़र और वेबसाइट के बीच भेजे गए डेटा को एन्क्रिप्ट करता है' },
          { en: 'It scans your computer for all viruses automatically', hi: 'यह आपके कंप्यूटर के सभी वायरस अपने आप हटा देता है' },
        ],
        correctIndex: 1,
        explanation: {
          en: 'HTTPS protects data in transit from eavesdropping, but phishing websites can also obtain HTTPS certificates.',
          hi: 'HTTPS रास्ते में डेटा की सुरक्षा करता है, लेकिन फ़िशिंग साइटें भी HTTPS प्रमाणपत्र ले सकती हैं।',
        },
      },
      {
        id: 'fq-f-2',
        question: { en: 'Why are unknown APK files received on messaging apps risky?', hi: 'मैसेजिंग ऐप पर आई अनजान APK फ़ाइलें क्यों खतरनाक होती हैं?' },
        options: [
          { en: 'They bypass official app store safety checks and may read OTPs', hi: 'वे आधिकारिक स्टोर की जाँच से बाहर होती हैं और OTP पढ़ सकती हैं' },
          { en: 'They always drain battery to 0% in 5 minutes', hi: 'वे हमेशा 5 मिनट में बैटरी खत्म कर देती हैं' },
          { en: 'They only work on desktop computers', hi: 'वे केवल डेस्कटॉप कंप्यूटर पर चलती हैं' },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Sideloaded APKs bypass store review and are frequently used in Indian banking malware campaigns.',
          hi: 'बाहरी APK फ़ाइलें आधिकारिक सुरक्षा जाँच को बायपास करती हैं और बैंकिंग ठगी में अक्सर उपयोग होती हैं।',
        },
      },
      {
        id: 'fq-f-3',
        question: { en: 'What is the smartest reaction to an urgent "Act now or lose access" text?', hi: '"अभी कार्रवाई करें वरना खाता बंद हो जाएगा" संदेश पर सबसे समझदार प्रतिक्रिया क्या है?' },
        options: [
          { en: 'Forward it to friends to ask for their password', hi: 'दोस्तों को भेजकर उनका पासवर्ड पूछें' },
          { en: 'Pause and check your status via the official app or website directly', hi: 'रुकें और सीधे आधिकारिक ऐप या वेबसाइट पर स्थिति जाँचें' },
          { en: 'Call the phone number written inside the text message', hi: 'संदेश के अंदर लिखे नंबर पर कॉल करें' },
        ],
        correctIndex: 1,
        explanation: {
          en: 'Urgency pushes people into mistakes. Always check independently using trusted official sources.',
          hi: 'जल्दबाज़ी गलतियाँ करवाती है। हमेशा आधिकारिक स्रोतों से अलग से जाँच करें।',
        },
      },
      {
        id: 'fq-f-4',
        question: { en: 'Which screen lock approach offers better everyday protection?', hi: 'कौन सा स्क्रीन लॉक बेहतर दैनिक सुरक्षा देता है?' },
        options: [
          { en: 'No lock so family can access quickly', hi: 'कोई लॉक नहीं' },
          { en: 'A 4-digit birth year like 1995', hi: '1995 जैसा 4 अंकों का जन्म वर्ष' },
          { en: 'A non-obvious 6+ digit PIN or strong passcode', hi: 'एक कठिन 6+ अंकों का पिन या मज़बूत पासकोड' },
        ],
        correctIndex: 2,
        explanation: {
          en: 'A longer, non-personal PIN greatly lowers the chance of someone guessing access to your lost phone.',
          hi: 'लंबा और व्यक्तिगत जानकारी से अलग पिन खोए हुए फ़ोन को अनलॉक होने से बचाता है।',
        },
      },
      {
        id: 'fq-f-5',
        question: { en: 'Why is keeping at least one backup important?', hi: 'कम से कम एक बैकअप रखना क्यों ज़रूरी है?' },
        options: [
          { en: 'It makes Wi-Fi speeds twice as fast', hi: 'यह Wi-Fi की गति दोगुनी कर देता है' },
          { en: 'It lets you recover important photos and documents after loss or device failure', hi: 'फ़ोन खोने या खराब होने पर यह ज़रूरी फ़ाइलें वापस पाने में मदद करता है' },
          { en: 'It removes the need for passwords', hi: 'इससे पासवर्ड की ज़रूरत नहीं रहती' },
        ],
        correctIndex: 1,
        explanation: {
          en: 'Backups protect your important files from theft, damage, accidental deletion, and ransomware.',
          hi: 'बैकअप चोरी, खराबी, गलती से डिलीट होने और रैंसमवेयर से आपकी फ़ाइलें बचाता है।',
        },
      },
    ],
  },
  {
    id: 'scams',
    slug: 'recognizing-scams-phishing',
    category: 'scams',
    difficulty: 'beginner',
    title: {
      en: 'Recognizing Scams & Phishing',
      hi: 'ठगी और फ़िशिंग की पहचान',
    },
    description: {
      en: 'Spot deceptive SMS, WhatsApp, email, QR code, and "digital arrest" scams with calm step-by-step verification habits.',
      hi: 'संदिग्ध SMS, WhatsApp, ईमेल, QR कोड और "डिजिटल अरेस्ट" ठगी को शांत जाँच के तरीक़ों से पहचानें।',
    },
    outcomes: [
      { en: 'Dissect suspicious links and sender addresses.', hi: 'संदिग्ध लिंक और भेजने वाले के पते की जाँच करना।' },
      { en: 'Protect UPI accounts from QR-to-receive and collect request fraud.', hi: 'QR कोड और कलेक्ट अनुरोध ठगी से UPI की रक्षा करना।' },
      { en: 'Know exactly where and how to report cyber fraud in India.', hi: 'भारत में साइबर धोखाधड़ी की सही रिपोर्टिंग प्रक्रिया जानना।' },
    ],
    lessons: [
      {
        id: 'scams-1',
        title: { en: 'Anatomy of a Phishing Message', hi: 'फ़िशिंग संदेश की बनावट' },
        durationMinutes: 7,
        summary: {
          en: 'Every phishing message usually relies on four elements: fake authority, urgency, a risky action, and a subtle mismatch.',
          hi: 'लगभग हर फ़िशिंग संदेश में चार चीज़ें होती हैं: नकली पहचान, जल्दबाज़ी, खतरनाक कार्रवाई और छोटा सा अंतर।',
        },
        keyTakeaways: [
          { en: 'Read the domain part right before the first single "/" in any URL.', hi: 'किसी भी लिंक में पहले "/" से ठीक पहले वाला असली डोमेन पढ़ें।' },
          { en: 'Watch for spelling errors, strange sender numbers, or generic greetings.', hi: 'वर्तनी की गलतियों, अजीब नंबरों और सामान्य अभिवादन पर ध्यान दें।' },
          { en: 'Use the CyberShield URL and Phishing Checkers for offline practice.', hi: 'ऑफ़लाइन अभ्यास के लिए CyberShield URL और फ़िशिंग जाँच टूल का उपयोग करें।' },
        ],
        bodyParagraphs: [
          {
            en: 'Consider a lookalike domain like https://sbi-kyc-verify.example.xyz/login. Beginners read "sbi" and assume safety. The real website owner is always the part right before the ending—here, "example.xyz".',
            hi: 'एक नकली लिंक देखें: https://sbi-kyc-verify.example.xyz/login। अक्सर लोग शुरुआत में "sbi" देखकर भरोसा कर लेते हैं। असली वेबसाइट हमेशा अंत के पास होती है—यहाँ "example.xyz"।',
          },
          {
            en: 'Also notice the sender. Government and major banks communicate through official portals and registered sender IDs, not random 10-digit personal phone numbers sending threatening messages.',
            hi: 'भेजने वाले पर भी ध्यान दें। बैंक और सरकारी विभाग आधिकारिक पोर्टल से संपर्क करते हैं, किसी अनजान व्यक्तिगत मोबाइल नंबर से धमकी भरे संदेश नहीं भेजते।',
          },
        ],
        miniCheck: {
          question: {
            en: 'In https://mybank.secure-update.top/verify, which part is the actual registered domain?',
            hi: 'https://mybank.secure-update.top/verify में असली पंजीकृत डोमेन कौन सा है?',
          },
          options: [
            { en: 'mybank', hi: 'mybank' },
            { en: 'secure-update.top', hi: 'secure-update.top' },
            { en: '/verify', hi: '/verify' },
          ],
          correctIndex: 1,
          explanation: {
            en: 'The domain owner is the segment immediately before the first slash ("/"), so secure-update.top controls the site.',
            hi: 'पहले स्लैश ("/") से ठीक पहले वाला भाग असली मालिक होता है—इसलिए यहाँ secure-update.top असली साइट है।',
          },
        },
      },
      {
        id: 'scams-2',
        title: { en: 'UPI, QR Codes & OTP Rules', hi: 'UPI, QR कोड और OTP के नियम' },
        durationMinutes: 6,
        summary: {
          en: 'One golden rule stops almost all instant-payment scams: you never enter a UPI PIN to receive money.',
          hi: 'एक सुनहरा नियम अधिकतर भुगतान ठगी रोक देता है: पैसे प्राप्त करने के लिए कभी भी UPI पिन नहीं डालना पड़ता।',
        },
        keyTakeaways: [
          { en: 'Scanning a QR code or entering a UPI PIN sends money OUT, never in.', hi: 'QR कोड स्कैन करने या UPI पिन डालने से पैसे कटते हैं, आते नहीं।' },
          { en: 'Never read an OTP aloud to anyone on a phone call or chat.', hi: 'फ़ोन कॉल या चैट पर कभी भी किसी को OTP न बताएँ।' },
          { en: 'Decline unexpected "Collect" or "Request money" prompts from strangers.', hi: 'अनजान लोगों से आए अनपेक्षित "Collect" अनुरोध तुरंत अस्वीकार करें।' },
        ],
        bodyParagraphs: [
          {
            en: 'Marketplace scammers often pose as eager buyers who agree to pay immediately without seeing the item. They then send a QR code claiming "scan this and enter your PIN to receive the payment."',
            hi: 'ऑनलाइन खरीद-बिक्री प्लेटफ़ॉर्म पर ठग अक्सर जल्दी पैसे देने का नाटक करते हैं और एक QR कोड भेजकर कहते हैं "पैसे पाने के लिए इसे स्कैन करें और पिन डालें।"',
          },
          {
            en: 'The moment a PIN is entered on a collect request or scanned QR, the money leaves your bank account instantly. Stop and verify inside your banking passbook whenever someone claims to have sent funds.',
            hi: 'जैसे ही आप पिन डालते हैं, पैसे आपके खाते से कट जाते हैं। यदि कोई कहे कि उसने पैसे भेज दिए हैं, तो हमेशा अपने बैंक पासबुक/स्टेटमेंट में पुष्टि करें।',
          },
        ],
        miniCheck: {
          question: {
            en: 'When selling a used bicycle online, a buyer sends a QR code to "send you money". What is the truth?',
            hi: 'पुरानी साइकिल बेचते समय खरीदार "आपको पैसे भेजने" के लिए QR कोड भेजता है। सही बात क्या है?',
          },
          options: [
            { en: 'Scanning it and entering your UPI PIN deposits the buyer’s money', hi: 'इसे स्कैन कर UPI पिन डालने से पैसे आपके खाते में आ जाएँगे' },
            { en: 'It is a scam—you never enter a UPI PIN or scan a QR code to receive money', hi: 'यह ठगी है—पैसे पाने के लिए कभी पिन या QR कोड की ज़रूरत नहीं होती' },
            { en: 'It works only on weekends', hi: 'यह केवल सप्ताहांत पर काम करता है' },
          ],
          correctIndex: 1,
          explanation: {
            en: 'Receiving money requires no PIN and no QR scan. Only share a verified UPI ID or receive via bank transfer.',
            hi: 'पैसे प्राप्त करने के लिए किसी पिन या QR स्कैन की आवश्यकता नहीं होती।',
          },
        },
      },
      {
        id: 'scams-3',
        title: { en: 'Digital Arrest & Reporting Fraud in India', hi: 'डिजिटल अरेस्ट और भारत में रिपोर्टिंग' },
        durationMinutes: 6,
        summary: {
          en: 'Stay calm against fake video-call intimidation and memorize India’s official helpline 1930 and portal cybercrime.gov.in.',
          hi: 'नकली वीडियो कॉल की धमकियों से घबराएँ नहीं और आधिकारिक हेल्पलाइन 1930 व पोर्टल cybercrime.gov.in याद रखें।',
        },
        keyTakeaways: [
          { en: 'No police or agency ever performs a "digital arrest" on video call.', hi: 'कोई भी पुलिस या जांच एजेंसी वीडियो कॉल पर "डिजिटल अरेस्ट" नहीं करती।' },
          { en: 'Call 1930 immediately if money was lost—early reporting improves freezing chances.', hi: 'पैसे कटने पर तुरंत 1930 पर कॉल करें—जल्द सूचना देने से लेनदेन रुकने की संभावना बढ़ती है।' },
          { en: 'Submit formal evidence at the official portal: https://cybercrime.gov.in/.', hi: 'आधिकारिक पोर्टल https://cybercrime.gov.in/ पर साक्ष्य के साथ शिकायत दर्ज करें।' },
        ],
        bodyParagraphs: [
          {
            en: 'In "digital arrest" scams, callers impersonate police, customs, or courier staff, claim an illegal parcel uses your Aadhaar, and instruct you to stay on camera without telling family. Hang up immediately and speak to someone you trust.',
            hi: '"डिजिटल अरेस्ट" ठगी में ठग पुलिस, कस्टम्स या कूरियर अधिकारी बनकर कहते हैं कि आपके आधार पर अवैध पार्सल मिला है और परिवार को बिना बताए वीडियो कॉल पर रहने का दबाव बनाते हैं। तुरंत कॉल काटें और परिवार से बात करें।',
          },
          {
            en: 'If financial fraud has already occurred, save screenshots, transaction IDs (UTR), phone numbers, and chat records. Call 1930 immediately, inform your bank to block cards/UPI, and file a complaint on https://cybercrime.gov.in/. CyberShield AI is an educational tool and never files complaints on your behalf.',
            hi: 'यदि वित्तीय ठगी हो गई है, तो स्क्रीनशॉट, UTR नंबर, फ़ोन नंबर और चैट सहेज लें। तुरंत 1930 पर कॉल करें, बैंक को सूचित करें और https://cybercrime.gov.in/ पर शिकायत दर्ज करें। CyberShield AI केवल एक शैक्षिक मंच है और आपकी ओर से शिकायत दर्ज नहीं करता।',
          },
        ],
        miniCheck: {
          question: {
            en: 'What is India’s official national helpline number for reporting financial cyber fraud?',
            hi: 'भारत में वित्तीय साइबर धोखाधड़ी की रिपोर्ट करने का आधिकारिक राष्ट्रीय हेल्पलाइन नंबर क्या है?',
          },
          options: [
            { en: '1930', hi: '1930' },
            { en: '1800-000-000', hi: '1800-000-000' },
            { en: '5555', hi: '5555' },
          ],
          correctIndex: 0,
          explanation: {
            en: '1930 is the official National Cybercrime Helpline in India, alongside the official portal https://cybercrime.gov.in/.',
            hi: '1930 भारत की आधिकारिक राष्ट्रीय साइबर क्राइम हेल्पलाइन है, साथ ही आधिकारिक पोर्टल https://cybercrime.gov.in/ है।',
          },
        },
      },
    ],
    finalQuiz: [
      {
        id: 'fq-s-1',
        question: { en: 'You never need to enter a UPI PIN in order to…', hi: 'निम्न में से किस काम के लिए आपको कभी भी UPI पिन नहीं डालना पड़ता?' },
        options: [
          { en: 'Send money to a merchant', hi: 'दुकानदार को पैसे भेजने के लिए' },
          { en: 'Receive money into your bank account', hi: 'अपने खाते में पैसे प्राप्त करने के लिए' },
          { en: 'Check your own bank balance', hi: 'अपना बैंक बैलेंस देखने के लिए' },
        ],
        correctIndex: 1,
        explanation: { en: 'Receiving money never requires entering a UPI PIN or scanning a QR code.', hi: 'पैसे प्राप्त करने के लिए कभी भी UPI पिन या QR कोड स्कैन नहीं करना पड़ता।' },
      },
      {
        id: 'fq-s-2',
        question: { en: 'Which part of https://uidai.alert-check.xyz/home actually owns the website?', hi: 'https://uidai.alert-check.xyz/home में असली वेबसाइट किसके नियंत्रण में है?' },
        options: [
          { en: 'uidai', hi: 'uidai' },
          { en: 'alert-check.xyz', hi: 'alert-check.xyz' },
          { en: 'home', hi: 'home' },
        ],
        correctIndex: 1,
        explanation: { en: 'Everything before the real domain is just a subdomain trick. The registered domain is alert-check.xyz.', hi: 'मुख्य डोमेन से पहले वाला हिस्सा सबडोमेन है। असली डोमेन alert-check.xyz है।' },
      },
      {
        id: 'fq-s-3',
        question: { en: 'A video caller wearing a uniform says you are under "Digital Arrest" and must transfer money. What is the truth?', hi: 'वर्दी पहने वीडियो कॉलर कहता है कि आप "डिजिटल अरेस्ट" में हैं और पैसे भेजने होंगे। सच्चाई क्या है?' },
        options: [
          { en: 'Pay half now to reduce penalties', hi: 'जुर्माना कम करने के लिए आधा अभी भेज दें' },
          { en: 'It is a scam—police never conduct arrests or demand money over video call', hi: 'यह ठगी है—पुलिस वीडियो कॉल पर गिरफ्तारी या पैसों की माँग नहीं करती' },
          { en: 'Share your OTP to prove innocence', hi: 'निर्दोष साबित होने के लिए OTP दें' },
        ],
        correctIndex: 1,
        explanation: { en: 'Digital arrest is a well-known impersonation scam. Hang up and verify with family or local police.', hi: 'डिजिटल अरेस्ट एक प्रसिद्ध ठगी का तरीक़ा है। कॉल काटें और परिवार या स्थानीय पुलिस से पुष्टि करें।' },
      },
      {
        id: 'fq-s-4',
        question: { en: 'Which official website accepts cybercrime complaints in India?', hi: 'भारत में साइबर अपराध की आधिकारिक शिकायत किस वेबसाइट पर दर्ज की जाती है?' },
        options: [
          { en: 'https://cybercrime.gov.in/', hi: 'https://cybercrime.gov.in/' },
          { en: 'Any social media comment section', hi: 'किसी भी सोशल मीडिया कमेंट में' },
          { en: 'An unknown Telegram support bot', hi: 'किसी अनजान टेलीग्राम बॉट पर' },
        ],
        correctIndex: 0,
        explanation: { en: 'Always use the official Government of India portal https://cybercrime.gov.in/ and helpline 1930.', hi: 'हमेशा आधिकारिक पोर्टल https://cybercrime.gov.in/ और हेल्पलाइन 1930 का उपयोग करें।' },
      },
      {
        id: 'fq-s-5',
        question: { en: 'Why do scammers ask victims to install screen-sharing apps like remote support tools?', hi: 'ठग पीड़ितों से स्क्रीन-शेयरिंग ऐप इंस्टॉल करने को क्यों कहते हैं?' },
        options: [
          { en: 'To improve internet speed', hi: 'इंटरनेट गति बढ़ाने के लिए' },
          { en: 'To view OTPs, banking screens, and control the phone remotely', hi: 'OTP और बैंक स्क्रीन देखने तथा फ़ोन नियंत्रित करने के लिए' },
          { en: 'To verify the phone battery warranty', hi: 'बैटरी वारंटी जाँचने के लिए' },
        ],
        correctIndex: 1,
        explanation: { en: 'Never install remote-access apps on the instruction of an unexpected caller.', hi: 'किसी अनजान कॉलर के कहने पर कभी भी रिमोट-एक्सेस ऐप इंस्टॉल न करें।' },
      },
    ],
  },
  {
    id: 'privacy',
    slug: 'passwords-accounts-privacy',
    category: 'privacy',
    difficulty: 'beginner',
    title: {
      en: 'Accounts, Passwords & Privacy',
      hi: 'खाते, पासवर्ड और गोपनीयता',
    },
    description: {
      en: 'Build strong unique passphrases, turn on two-factor authentication, and trim unnecessary digital tracking across apps.',
      hi: 'मज़बूत और अलग पासफ़्रेज़ बनाएँ, टू-फ़ैक्टर ऑथेंटिकेशन चालू करें और ऐप्स पर अनावश्यक ट्रैकिंग सीमित करें।',
    },
    outcomes: [
      { en: 'Create memorable, unique passphrases without reusing passwords.', hi: 'पासवर्ड दोहराए बिना याद रखने योग्य मज़बूत पासफ़्रेज़ बनाना।' },
      { en: 'Choose stronger 2FA methods such as authenticator apps or passkeys.', hi: 'ऑथेंटिकेटर ऐप या पासकी जैसे बेहतर 2FA विकल्प चुनना।' },
      { en: 'Lock down social media privacy for students and families.', hi: 'छात्रों और परिवारों के लिए सोशल मीडिया गोपनीयता सेट करना।' },
    ],
    lessons: [
      {
        id: 'privacy-1',
        title: { en: 'Why Passphrases Beat Complex Short Passwords', hi: 'छोटे जटिल पासवर्ड से पासफ़्रेज़ क्यों बेहतर हैं' },
        durationMinutes: 6,
        summary: {
          en: 'Length and uniqueness matter far more than replacing "a" with "@" in one reused password.',
          hi: 'एक ही पासवर्ड में "@" लगाने के बजाय पासवर्ड की लंबाई और हर खाते के लिए अलग होना कहीं अधिक ज़रूरी है।',
        },
        keyTakeaways: [
          { en: 'Use 12–16+ characters, such as 4 unrelated random words.', hi: '12–16+ अक्षरों का उपयोग करें, जैसे 4 अलग-अलग अनपेक्षित शब्द।' },
          { en: 'Never reuse your email or banking password on small websites.', hi: 'ईमेल या बैंक का पासवर्ड कभी भी दूसरी छोटी वेबसाइट पर न दोहराएँ।' },
          { en: 'Consider a reputable password manager to remember unique logins safely.', hi: 'अलग-अलग पासवर्ड सुरक्षित रखने के लिए किसी विश्वसनीय पासवर्ड मैनेजर का उपयोग करें।' },
        ],
        bodyParagraphs: [
          {
            en: 'When a random shopping site suffers a data breach, attackers test those leaked email-and-password pairs on major banks, emails, and social accounts automatically. Reusing passwords turns one small leak into a big compromise.',
            hi: 'जब किसी छोटी वेबसाइट से डेटा लीक होता है, तो हमलावर वही ईमेल-पासवर्ड बड़े बैंक, ईमेल और सोशल खातों पर आज़माते हैं। एक ही पासवर्ड कई जगह रखने से पूरा जोखिम बढ़ जाता है।',
          },
          {
            en: 'Remember that password strength checkers should always run offline inside your browser—never paste your real active password into random websites.',
            hi: 'ध्यान रखें कि अपना असली सक्रिय पासवर्ड किसी भी अनजान वेबसाइट पर कभी न डालें। CyberShield AI का जाँच टूल केवल आपकी ब्राउज़र मेमोरी में चलता है और कुछ भी सहेजता या भेजता नहीं।',
          },
        ],
        miniCheck: {
          question: {
            en: 'Which password habit provides the best real-world defense against credential leaks?',
            hi: 'डेटा लीक से सबसे बेहतर वास्तविक सुरक्षा कौन सी आदत देती है?',
          },
          options: [
            { en: 'Using one tricky 8-character password on every account', hi: 'हर खाते पर एक ही 8 अक्षरों का कठिन पासवर्ड' },
            { en: 'Using a unique long passphrase for every important account', hi: 'हर महत्वपूर्ण खाते के लिए अलग और लंबा पासफ़्रेज़' },
            { en: 'Adding "1!" at the end of your birthday', hi: 'अपने जन्मदिन के अंत में "1!" जोड़ना' },
          ],
          correctIndex: 1,
          explanation: {
            en: 'Uniqueness stops breaches from spreading across accounts, and length slows down guessing dramatically.',
            hi: 'हर खाते के लिए अलग पासवर्ड होने से एक लीक दूसरे खातों को प्रभावित नहीं करता।' },
        },
      },
      {
        id: 'privacy-2',
        title: { en: 'Two-Factor Authentication (2FA) & Passkeys', hi: 'टू-फ़ैक्टर ऑथेंटिकेशन (2FA) और पासकी' },
        durationMinutes: 6,
        summary: {
          en: 'Add a second lock so a stolen password alone is not enough to sign into your email, bank, or social profile.',
          hi: 'दूसरा सुरक्षा ताला जोड़ें ताकि केवल पासवर्ड चोरी होने से कोई आपके खाते में प्रवेश न कर सके।',
        },
        keyTakeaways: [
          { en: 'Protect your primary email account with 2FA first—it resets every other account.', hi: 'सबसे पहले अपने मुख्य ईमेल पर 2FA चालू करें—इससे बाकी सभी खाते रीसेट होते हैं।' },
          { en: 'Authenticator apps and passkeys resist SIM-swap attacks better than SMS codes.', hi: 'ऑथेंटिकेटर ऐप और पासकी SMS कोड की तुलना में अधिक सुरक्षित हैं।' },
          { en: 'Save recovery backup codes offline in a secure place.', hi: 'रिकवरी बैकअप कोड किसी सुरक्षित ऑफ़लाइन स्थान पर सहेजें।' },
        ],
        bodyParagraphs: [
          {
            en: 'Think of 2FA as a combination of something you know (your password) and something you hold (your phone, authenticator code, or security key). Passkeys go a step further by binding sign-in directly to your device biometrics or PIN and the genuine website domain.',
            hi: '2FA दो स्तरों की सुरक्षा है: जो आप जानते हैं (पासवर्ड) और जो आपके पास है (ऑथेंटिकेटर ऐप या सुरक्षा कुंजी)। पासकी इसे और आसान बनाती हैं और नकली फ़िशिंग साइटों पर काम नहीं करतीं।',
          },
        ],
        miniCheck: {
          question: {
            en: 'Which account should receive two-factor authentication first?',
            hi: 'सबसे पहले किस खाते पर टू-फ़ैक्टर ऑथेंटिकेशन चालू करना चाहिए?',
          },
          options: [
            { en: 'A free gaming forum you rarely visit', hi: 'एक मुफ़्त गेमिंग फ़ोरम' },
            { en: 'Your primary email account linked to banks and social media', hi: 'आपका मुख्य ईमेल जो बैंक और सोशल मीडिया से जुड़ा है' },
            { en: 'A weather news bookmark', hi: 'मौसम समाचार की वेबसाइट' },
          ],
          correctIndex: 1,
          explanation: {
            en: 'Whoever controls your primary email can reset passwords across almost every other linked service.',
            hi: 'जिसके पास आपके मुख्य ईमेल का नियंत्रण हो, वह बाकी लगभग सभी खातों के पासवर्ड रीसेट कर सकता है।',
          },
        },
      },
      {
        id: 'privacy-3',
        title: { en: 'Digital Footprint & Family Privacy', hi: 'डिजिटल फ़ुटप्रिंट और पारिवारिक गोपनीयता' },
        durationMinutes: 5,
        summary: {
          en: 'Minimize oversharing of ID cards, boarding passes, live locations, and school details.',
          hi: 'पहचान पत्र, बोर्डिंग पास, लाइव लोकेशन और स्कूल की जानकारी अनावश्यक रूप से साझा करने से बचें।',
        },
        keyTakeaways: [
          { en: 'Never post photos of Aadhaar, PAN, passports, or school IDs publicly.', hi: 'आधार, PAN, पासपोर्ट या स्कूल आईडी की फ़ोटो कभी सार्वजनिक रूप से पोस्ट न करें।' },
          { en: 'Set teen/student social profiles to private and disable unknown DMs.', hi: 'छात्रों के सोशल प्रोफ़ाइल प्राइवेट रखें और अनजान संदेश सीमित करें।' },
          { en: 'Remember: voice clips and photos online can be misused for impersonation.', hi: 'ध्यान रखें: ऑनलाइन फ़ोटो और आवाज़ क्लिप का दुरुपयोग नकल बनाने में हो सकता है।' },
        ],
        bodyParagraphs: [
          {
            en: 'Attackers use small public clues—birthdays, pet names, school names, or travel posts—to craft convincing phishing messages and answer weak security questions.',
            hi: 'हमलावर जन्मदिन, पालतू नाम, स्कूल या यात्रा की सार्वजनिक जानकारी जुटाकर भरोसेमंद लगने वाले ठगी संदेश बनाते हैं।',
          },
        ],
        miniCheck: {
          question: {
            en: 'Which detail is safe to share publicly in a social media bio?',
            hi: 'सोशल मीडिया बायो में कौन सी जानकारी सार्वजनिक रूप से साझा करना सबसे कम जोखिमपूर्ण है?',
          },
          options: [
            { en: 'Your phone number and full home address', hi: 'आपका फ़ोन नंबर और पूरा घर का पता' },
            { en: 'A general hobby like photography or chess', hi: 'फ़ोटोग्राफ़ी या शतरंज जैसी सामान्य रुचि' },
            { en: 'A photo of your boarding pass barcode', hi: 'आपके बोर्डिंग पास बारकोड की फ़ोटो' },
          ],
          correctIndex: 1,
          explanation: {
            en: 'General hobbies reveal no sensitive identity data, unlike IDs, addresses, or barcodes.',
            hi: 'सामान्य रुचि बताने से कोई संवेदनशील व्यक्तिगत डेटा उजागर नहीं होता।' },
        },
      },
    ],
    finalQuiz: [
      {
        id: 'fq-p-1',
        question: { en: 'What is the main advantage of a long passphrase made of unrelated words?', hi: 'अलग-अलग शब्दों वाले लंबे पासफ़्रेज़ का मुख्य लाभ क्या है?' },
        options: [
          { en: 'It is harder to guess and easier for humans to remember', hi: 'इसका अनुमान लगाना कठिन होता है और याद रखना आसान' },
          { en: 'It removes the need for internet access', hi: 'इससे इंटरनेट की ज़रूरत नहीं रहती' },
          { en: 'It can safely be shared in group chats', hi: 'इसे ग्रुप चैट में साझा किया जा सकता है' },
        ],
        correctIndex: 0,
        explanation: { en: 'Length dramatically increases guessing resistance while remaining memorable.', hi: 'लंबाई अनुमान लगाने के विरुद्ध सुरक्षा बढ़ाती है और शब्द याद रखने में आसान होते हैं।' },
      },
      {
        id: 'fq-p-2',
        question: { en: 'Why are authenticator apps or passkeys generally preferred over SMS codes?', hi: 'SMS कोड की तुलना में ऑथेंटिकेटर ऐप या पासकी को बेहतर क्यों माना जाता है?' },
        options: [
          { en: 'They resist SIM-swap and phishing interception better', hi: 'वे SIM-स्वैप और फ़िशिंग से बेहतर बचाव करते हैं' },
          { en: 'They cost extra every month', hi: 'वे हर महीने महँगे पड़ते हैं' },
          { en: 'They work only on public Wi-Fi', hi: 'वे केवल पब्लिक Wi-Fi पर चलते हैं' },
        ],
        correctIndex: 0,
        explanation: { en: 'SMS codes can be exposed via SIM swapping or tricked phishing forms, whereas passkeys bind to the real site.', hi: 'SIM स्वैप या नकली साइट से SMS कोड जोखिम में आ सकते हैं, जबकि पासकी असली डोमेन से जुड़ी होती हैं।' },
      },
      {
        id: 'fq-p-3',
        question: { en: 'Should you ever paste your real active banking password into a public website tool?', hi: 'क्या आपको अपना असली सक्रिय बैंक पासवर्ड किसी सार्वजनिक वेबसाइट टूल में डालना चाहिए?' },
        options: [
          { en: 'Yes, if it looks colorful', hi: 'हाँ, यदि साइट सुंदर दिखे' },
          { en: 'No—test only made-up examples or verify the checker runs completely offline', hi: 'नहीं—केवल काल्पनिक उदाहरण जाँचें या सुनिश्चित करें कि टूल पूरी तरह ऑफ़लाइन चलता है' },
          { en: 'Yes, after 9 PM', hi: 'हाँ, रात 9 बजे के बाद' },
        ],
        correctIndex: 1,
        explanation: { en: 'Good hygiene means never entering real production passwords into untrusted forms.', hi: 'अच्छी सुरक्षा आदत यही है कि असली पासवर्ड किसी भी बाहरी या अनजान फॉर्म में न डालें।' },
      },
      {
        id: 'fq-p-4',
        question: { en: 'What is a practical privacy step for parents helping a student set up a social account?', hi: 'अभिभावकों के लिए बच्चे का सोशल अकाउंट सेट करते समय कौन सा कदम उपयोगी है?' },
        options: [
          { en: 'Keep the profile private and avoid posting school ID photos', hi: 'प्रोफ़ाइल प्राइवेट रखें और स्कूल आईडी की फ़ोटो पोस्ट करने से बचें' },
          { en: 'Publish the daily school bus route publicly', hi: 'रोज़ का स्कूल बस रूट सार्वजनिक करें' },
          { en: 'Disable all login notifications', hi: 'सभी लॉगिन सूचनाएँ बंद कर दें' },
        ],
        correctIndex: 0,
        explanation: { en: 'Limiting public location and ID exposure protects young users from impersonation and unwanted contact.', hi: 'स्थान और पहचान की जानकारी सीमित करने से छात्र सुरक्षित रहते हैं।' },
      },
      {
        id: 'fq-p-5',
        question: { en: 'Why does reusing the same password across sites create risk?', hi: 'कई वेबसाइटों पर एक ही पासवर्ड दोहराने से जोखिम क्यों बढ़ता है?' },
        options: [
          { en: 'One website breach can expose your other accounts via automated reuse testing', hi: 'एक साइट लीक होने पर हमलावर वही पासवर्ड बाकी खातों पर आज़मा सकते हैं' },
          { en: 'Websites charge higher fees', hi: 'वेबसाइटें अधिक शुल्क लेती हैं' },
          { en: 'It makes browser tabs crash', hi: 'इससे ब्राउज़र टैब क्रैश होते हैं' },
        ],
        correctIndex: 0,
        explanation: { en: 'Credential stuffing uses leaked password pairs across unrelated services automatically.', hi: 'क्रेडेंशियल स्टफ़िंग लीक पासवर्ड का उपयोग अन्य सेवाओं में घुसने के लिए करती है।' },
      },
    ],
  },
  {
    id: 'defense',
    slug: 'responsible-cyber-defense-basics',
    category: 'defense',
    difficulty: 'intermediate',
    title: {
      en: 'Responsible Cyber Defense Basics',
      hi: 'ज़िम्मेदार साइबर रक्षा की मूल बातें',
    },
    description: {
      en: 'Understand defense-in-depth, incident response steps, network hygiene, and ethical learning boundaries inspired by OWASP, CISA, and NIST.',
      hi: 'OWASP, CISA और NIST से प्रेरित डिफ़ेंस-इन-डेप्थ, घटना प्रतिक्रिया, नेटवर्क सुरक्षा और नैतिक सीखने की सीमाएँ समझें।',
    },
    outcomes: [
      { en: 'Apply the CIA triad (Confidentiality, Integrity, Availability) to everyday decisions.', hi: 'CIA त्रय (गोपनीयता, अखंडता, उपलब्धता) को वास्तविक निर्णयों में लागू करना।' },
      { en: 'Follow structured incident response steps after a suspected compromise.', hi: 'संदिग्ध सुरक्षा घटना के बाद व्यवस्थित कदम उठाना।' },
      { en: 'Distinguish authorized defensive practice from unauthorized access.', hi: 'अनुमत रक्षात्मक अभ्यास और अनधिकृत पहुँच के बीच अंतर समझना।' },
    ],
    lessons: [
      {
        id: 'defense-1',
        title: { en: 'The CIA Triad & Defense in Depth', hi: 'CIA त्रय और बहु-स्तरीय सुरक्षा' },
        durationMinutes: 8,
        summary: {
          en: 'Security relies on layered protections—never a single magic tool.',
          hi: 'सुरक्षा किसी एक जादुई टूल पर नहीं, बल्कि कई परतों वाली सुरक्षा पर निर्भर करती है।',
        },
        keyTakeaways: [
          { en: 'Confidentiality keeps data private; Integrity ensures it is unaltered; Availability keeps it accessible.', hi: 'गोपनीयता डेटा को निजी रखती है, अखंडता बदलाव रोकती है और उपलब्धता पहुँच बनाए रखती है।' },
          { en: 'Defense in depth layers updates, strong auth, least privilege, backups, and awareness.', hi: 'बहु-स्तरीय सुरक्षा में अपडेट, 2FA, सीमित अनुमति, बैकअप और जागरूकता शामिल हैं।' },
          { en: 'No tool can promise 100% immunity from every threat.', hi: 'कोई भी टूल 100% पूर्ण सुरक्षा का दावा नहीं कर सकता।' },
        ],
        bodyParagraphs: [
          {
            en: 'Frameworks such as the NIST Cybersecurity Framework emphasize five core functions: Identify, Protect, Detect, Respond, and Recover. Even small families and college teams can apply this same clear cycle.',
            hi: 'NIST साइबर सुरक्षा फ़्रेमवर्क पाँच स्पष्ट चरणों पर ज़ोर देता है: पहचानें, सुरक्षित रखें, पता लगाएँ, प्रतिक्रिया दें और पुनर्प्राप्त करें। छात्र और परिवार भी इसे सरल रूप में अपना सकते हैं।',
          },
        ],
        miniCheck: {
          question: {
            en: 'When someone silently changes the bank account number inside an invoice PDF, which CIA pillar is violated?',
            hi: 'जब कोई इनवॉइस PDF में बैंक खाता नंबर चुपचाप बदल देता है, तो कौन सा स्तंभ प्रभावित होता है?',
          },
          options: [
            { en: 'Integrity', hi: 'अखंडता (Integrity)' },
            { en: 'Battery efficiency', hi: 'बैटरी दक्षता' },
            { en: 'Screen brightness', hi: 'स्क्रीन चमक' },
          ],
          correctIndex: 0,
          explanation: { en: 'Integrity means information remains accurate and untampered.', hi: 'अखंडता का अर्थ है कि जानकारी सटीक और बिना छेड़छाड़ के रहे।' },
        },
      },
      {
        id: 'defense-2',
        title: { en: 'Calm Incident Response Triage', hi: 'संदिग्ध घटना पर शांत प्रतिक्रिया' },
        durationMinutes: 7,
        summary: {
          en: 'Know the exact sequence to follow when a link is clicked, a password is exposed, or an account looks compromised.',
          hi: 'जब कोई संदिग्ध लिंक खुल जाए या पासवर्ड उजागर हो जाए, तो ठीक क्या कदम उठाएँ।',
        },
        keyTakeaways: [
          { en: 'Isolate & contain first: disconnect infected devices and revoke active sessions.', hi: 'पहले रोकथाम करें: प्रभावित डिवाइस डिस्कनेक्ट करें और सक्रिय लॉगिन सत्र बंद करें।' },
          { en: 'Change exposed passwords from a DIFFERENT clean device.', hi: 'उजागर पासवर्ड किसी दूसरे साफ़ डिवाइस से बदलें।' },
          { en: 'Preserve screenshots, URLs, and UTR numbers for bank and official reporting.', hi: 'बैंक और आधिकारिक शिकायत के लिए स्क्रीनशॉट, लिंक और UTR नंबर सुरक्षित रखें।' },
        ],
        bodyParagraphs: [
          {
            en: 'Panic leads to mistakes such as deleting evidence or paying a scammer to "undo" a hack. Work methodically: protect accounts from a clean device, alert your bank or IT team, document facts, and scan/update before resuming normal use.',
            hi: 'घबराहट में लोग सबूत डिलीट कर देते हैं या ठग को और पैसे दे देते हैं। क्रमबद्ध तरीके से काम करें: साफ़ डिवाइस से पासवर्ड बदलें, बैंक/IT को सूचित करें, साक्ष्य सहेजें और अपडेट करें।',
          },
        ],
        miniCheck: {
          question: {
            en: 'If you accidentally installed a suspicious app on your phone and entered your email password, where should you change that password?',
            hi: 'यदि आपने संदिग्ध ऐप इंस्टॉल कर ईमेल पासवर्ड डाल दिया, तो पासवर्ड कहाँ से बदलना चाहिए?',
          },
          options: [
            { en: 'On a separate clean, trusted device', hi: 'किसी अलग साफ़ और भरोसेमंद डिवाइस से' },
            { en: 'Inside the suspicious app settings', hi: 'उसी संदिग्ध ऐप के अंदर से' },
            { en: 'Wait six months before changing it', hi: 'छह महीने इंतज़ार करें' },
          ],
          correctIndex: 0,
          explanation: { en: 'Changing passwords on a compromised device could immediately expose the new password too.', hi: 'प्रभावित डिवाइस पर नया पासवर्ड डालने से वह भी तुरंत उजागर हो सकता है।' },
        },
      },
      {
        id: 'defense-3',
        title: { en: 'Ethical Boundaries & Legal Learning', hi: 'नैतिक सीमाएँ और सुरक्षित अभ्यास' },
        durationMinutes: 6,
        summary: {
          en: 'Learn cybersecurity responsibly using isolated sandboxes, fictional labs, and written authorization.',
          hi: 'हमेशा अलग सैंडबॉक्स, काल्पनिक लैब और लिखित अनुमति के साथ ज़िम्मेदार साइबर सुरक्षा सीखें।',
        },
        keyTakeaways: [
          { en: 'Never test websites, Wi-Fi networks, or accounts you do not own or have written permission to test.', hi: 'बिना लिखित अनुमति किसी वेबसाइट, Wi-Fi या खाते का परीक्षण कभी न करें।' },
          { en: 'Use legal educational platforms, defensive simulations, and local isolated labs.', hi: 'केवल कानूनी शैक्षिक प्लेटफ़ॉर्म और काल्पनिक रक्षात्मक लैब का उपयोग करें।' },
          { en: 'Read public advisories from CERT-In, OWASP, CISA, and NIST.', hi: 'CERT-In, OWASP, CISA और NIST की सार्वजनिक सलाह पढ़ें।' },
        ],
        bodyParagraphs: [
          {
            en: 'Responsible security work protects people and follows the law. In India, unauthorized access to computers or data is a punishable offense under the Information Technology Act. Build your skills through defensive monitoring, log reading, secure coding habits, and awareness education.',
            hi: 'ज़िम्मेदार सुरक्षा कार्य लोगों की रक्षा करता है और कानून का पालन करता है। भारत में बिना अनुमति किसी कंप्यूटर या डेटा तक पहुँच IT एक्ट के तहत दंडनीय अपराध है। अपना कौशल रक्षात्मक विश्लेषण, सुरक्षित कोडिंग और जागरूकता से बढ़ाएँ।',
          },
        ],
        miniCheck: {
          question: {
            en: 'Which practice is safe and ethical for a cybersecurity student?',
            hi: 'एक साइबर सुरक्षा छात्र के लिए कौन सा अभ्यास सुरक्षित और नैतिक है?',
          },
          options: [
            { en: 'Practicing on isolated fictional simulations and authorized training labs', hi: 'अलग काल्पनिक सिमुलेशन और अनुमत प्रशिक्षण लैब पर अभ्यास करना' },
            { en: 'Trying to guess a classmate’s social media password to test strength', hi: 'जाँचने के लिए किसी सहपाठी का पासवर्ड अनुमान लगाना' },
            { en: 'Scanning a local business website without permission', hi: 'बिना अनुमति किसी स्थानीय वेबसाइट को स्कैन करना' },
          ],
          correctIndex: 0,
          explanation: { en: 'Always stay within authorized, isolated learning environments.', hi: 'हमेशा अनुमत और अलग शैक्षिक वातावरण में ही अभ्यास करें।' },
        },
      },
    ],
    finalQuiz: [
      {
        id: 'fq-d-1',
        question: { en: 'Which three properties make up the classic CIA triad?', hi: 'CIA त्रय के तीन मुख्य गुण कौन से हैं?' },
        options: [
          { en: 'Confidentiality, Integrity, Availability', hi: 'गोपनीयता, अखंडता, उपलब्धता' },
          { en: 'Cost, Internet, Automation', hi: 'लागत, इंटरनेट, स्वचालन' },
          { en: 'Clicking, Installing, Allowing', hi: 'क्लिक, इंस्टॉल, अनुमति' },
        ],
        correctIndex: 0,
        explanation: { en: 'Confidentiality, Integrity, and Availability guide nearly all defensive security decisions.', hi: 'गोपनीयता, अखंडता और उपलब्धता सुरक्षा निर्णयों के मुख्य आधार हैं।' },
      },
      {
        id: 'fq-d-2',
        question: { en: 'What does "defense in depth" mean?', hi: '"डिफ़ेंस इन डेप्थ" (बहु-स्तरीय सुरक्षा) का क्या अर्थ है?' },
        options: [
          { en: 'Relying only on one antivirus program', hi: 'केवल एक एंटीवायरस पर निर्भर रहना' },
          { en: 'Layering multiple safeguards such as updates, 2FA, backups, and user awareness', hi: 'अपडेट, 2FA, बैकअप और जागरूकता जैसी कई परतें बनाना' },
          { en: 'Buying the most expensive laptop', hi: 'सबसे महँगा लैपटॉप खरीदना' },
        ],
        correctIndex: 1,
        explanation: { en: 'Layered controls ensure one failure does not lead to total compromise.', hi: 'कई सुरक्षा परतें होने से एक चूक से पूरा नुकसान नहीं होता।' },
      },
      {
        id: 'fq-d-3',
        question: { en: 'After suspecting malware on a laptop, which step should you avoid?', hi: 'लैपटॉप में मैलवेयर का संदेह होने पर क्या नहीं करना चाहिए?' },
        options: [
          { en: 'Disconnect from the network when appropriate', hi: 'आवश्यकता होने पर नेटवर्क से अलग करना' },
          { en: 'Reuse the same compromised laptop to reset banking passwords', hi: 'बैंक पासवर्ड रीसेट करने के लिए उसी संदिग्ध लैपटॉप का उपयोग करना' },
          { en: 'Preserve screenshots and timelines for recovery', hi: 'रिकवरी के लिए स्क्रीनशॉट व समय-सीमा सहेजना' },
        ],
        correctIndex: 1,
        explanation: { en: 'Always reset sensitive credentials from a clean, trusted device.', hi: 'संवेदनशील पासवर्ड हमेशा किसी साफ़ और भरोसेमंद डिवाइस से बदलें।' },
      },
      {
        id: 'fq-d-4',
        question: { en: 'When is it acceptable to run security tests against someone else’s website?', hi: 'किसी और की वेबसाइट पर सुरक्षा परीक्षण कब स्वीकार्य है?' },
        options: [
          { en: 'Only with explicit prior written authorization', hi: 'केवल स्पष्ट पूर्व लिखित अनुमति होने पर' },
          { en: 'Whenever you want to practice', hi: 'जब भी अभ्यास करने का मन हो' },
          { en: 'After midnight when traffic is low', hi: 'आधी रात के बाद' },
        ],
        correctIndex: 0,
        explanation: { en: 'Explicit written authorization is mandatory for ethical and legal security testing.', hi: 'नैतिक और कानूनी सुरक्षा परीक्षण के लिए लिखित अनुमति अनिवार्य है।' },
      },
      {
        id: 'fq-d-5',
        question: { en: 'Which organization publishes free global cybersecurity guidance referenced by defenders?', hi: 'रक्षकों द्वारा संदर्भित मुफ़्त वैश्विक साइबर सुरक्षा दिशानिर्देश कौन जारी करता है?' },
        options: [
          { en: 'OWASP, CISA, NIST, and India’s CERT-In', hi: 'OWASP, CISA, NIST और भारत की CERT-In' },
          { en: 'Anonymous forward chains on chat apps', hi: 'चैट ऐप के अनजान फ़ॉरवर्ड संदेश' },
          { en: 'Popup browser scare banners', hi: 'ब्राउज़र के डराने वाले पॉपअप' },
        ],
        correctIndex: 0,
        explanation: { en: 'Authoritative public agencies and standards groups publish verified defensive guidance.', hi: 'प्रमाणित सरकारी एजेंसियाँ और मानक संस्थान विश्वसनीय सुरक्षा सलाह जारी करते हैं।' },
      },
    ],
  },
];

export const COURSES: Course[] = [...CORE_COURSES, ...EXTRA_COURSES];

