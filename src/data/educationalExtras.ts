import type { BilingualText } from '../types';

export interface GlossaryItem {
  term: string;
  definition: BilingualText;
  category: BilingualText;
}

export const GLOSSARY_ITEMS: GlossaryItem[] = [
  { term: 'Phishing (फ़िशिंग)', category: { en: 'Scams', hi: 'ठगी' }, definition: { en: 'Deceptive messages or fake websites pretending to be trusted organizations to steal logins, OTPs, or money.', hi: 'भरोसेमंद संस्था बनकर लॉगिन, OTP या पैसे चुराने वाले धोखेबाज़ संदेश या नकली वेबसाइट।' } },
  { term: 'Two-Factor Authentication (2FA)', category: { en: 'Accounts', hi: 'खाते' }, definition: { en: 'A second verification step—such as an authenticator code or passkey—required in addition to a password.', hi: 'पासवर्ड के साथ दूसरा सत्यापन चरण, जैसे ऑथेंटिकेटर कोड या पासकी।' } },
  { term: 'Passkey (पासकी)', category: { en: 'Accounts', hi: 'खाते' }, definition: { en: 'A phishing-resistant sign-in method tied to your device lock and the genuine website domain.', hi: 'आपके डिवाइस लॉक और असली वेबसाइट डोमेन से जुड़ा फ़िशिंग-प्रतिरोधी लॉगिन तरीका।' } },
  { term: 'HTTPS / TLS', category: { en: 'Web', hi: 'वेब' }, definition: { en: 'Encrypts traffic moving between your browser and a website; does not by itself prove the site is trustworthy.', hi: 'ब्राउज़र और वेबसाइट के बीच डेटा एन्क्रिप्ट करता है, पर वेबसाइट ईमानदार होने की गारंटी नहीं देता।' } },
  { term: 'OTP (One-Time Password)', category: { en: 'Accounts', hi: 'खाते' }, definition: { en: 'A temporary single-use code confirming a login or transaction. Never share it with anyone on calls or chats.', hi: 'एक बार उपयोग होने वाला गुप्त कोड। इसे कभी किसी को कॉल या चैट पर न बताएँ।' } },
  { term: 'UPI Collect Request', category: { en: 'Payments', hi: 'भुगतान' }, definition: { en: 'A request asking YOU to pay money. Approving it with your PIN deducts funds from your account.', hi: 'ऐसा अनुरोध जो आपसे पैसे भेजने को कहता है। पिन डालने पर पैसे कट जाते हैं।' } },
  { term: 'Social Engineering', category: { en: 'Scams', hi: 'ठगी' }, definition: { en: 'Manipulating people through urgency, fear, authority, or trust instead of breaking software directly.', hi: 'तकनीक तोड़ने के बजाय डर, जल्दबाज़ी या भरोसे से लोगों को धोखा देना।' } },
  { term: 'Digital Arrest Scam', category: { en: 'Scams', hi: 'ठगी' }, definition: { en: 'A fraud where callers impersonate police/customs on video calls and demand transfers. Law enforcement never arrests via video.', hi: 'वीडियो कॉल पर पुलिस/कस्टम्स बनकर पैसों की माँग करने वाली ठगी।' } },
  { term: 'Malware / APK Trojan', category: { en: 'Devices', hi: 'डिवाइस' }, definition: { en: 'Harmful software disguised as helpful updates or invites that can read SMS/OTPs or control a device.', hi: 'मददगार ऐप या कार्ड बनकर भेजा गया खतरनाक सॉफ़्टवेयर जो OTP पढ़ सकता है।' } },
  { term: 'Ransomware', category: { en: 'Devices', hi: 'डिवाइस' }, definition: { en: 'Malware that locks or encrypts files and demands payment. Regular separate backups help recover safely.', hi: 'फ़ाइलों को लॉक कर फिरौती माँगने वाला मैलवेयर। अलग बैकअप इससे बचाता है।' } },
  { term: 'Entropy (एंट्रॉपी)', category: { en: 'Passwords', hi: 'पासवर्ड' }, definition: { en: 'A measure of how unpredictable a password is; higher length and variety increase entropy.', hi: 'पासवर्ड का अनुमान लगाना कितना कठिन है—लंबाई और विविधता इसे बढ़ाते हैं।' } },
  { term: 'Punycode (xn--)', category: { en: 'Web', hi: 'वेब' }, definition: { en: 'An encoding that lets websites register lookalike characters from different alphabets to imitate familiar brands.', hi: 'अलग लिपियों के मिलते-जुलते अक्षरों से नकली डोमेन बनाने की तकनीक।' } },
  { term: 'Least Privilege', category: { en: 'Defense', hi: 'रक्षा' }, definition: { en: 'Giving every app, account, and user only the minimum permissions needed to perform its job.', hi: 'हर ऐप और उपयोगकर्ता को केवल आवश्यक न्यूनतम अनुमति देना।' } },
  { term: 'CIA Triad', category: { en: 'Defense', hi: 'रक्षा' }, definition: { en: 'Core security goals: Confidentiality (privacy), Integrity (accuracy), and Availability (reliable access).', hi: 'मुख्य सुरक्षा लक्ष्य: गोपनीयता, अखंडता और उपलब्धता।' } },
  { term: 'Deepfake (डीपफेक)', category: { en: 'AI', hi: 'AI' }, definition: { en: 'Synthetic audio, image, or video altered using AI to imitate someone’s voice or likeness.', hi: 'AI से बनाई गई नकली आवाज़, फ़ोटो या वीडियो।' } },
  { term: 'Backup (बैकअप)', category: { en: 'Recovery', hi: 'रिकवरी' }, definition: { en: 'A separate copy of important files stored safely so loss, theft, or failure does not erase them.', hi: 'ज़रूरी फ़ाइलों की अलग सुरक्षित प्रति।' } },
];

export interface FlashcardItem {
  id: string;
  front: BilingualText;
  back: BilingualText;
}

export const FLASHCARDS: FlashcardItem[] = [
  { id: 'fc-1', front: { en: 'Do you ever need a UPI PIN to receive money?', hi: 'क्या पैसे पाने के लिए कभी UPI पिन चाहिए?' }, back: { en: 'No. Entering a UPI PIN or scanning a QR code always sends money OUT.', hi: 'नहीं। UPI पिन या QR कोड स्कैन से हमेशा पैसे कटते हैं।' } },
  { id: 'fc-2', front: { en: 'In https://bank.alert-demo.xyz/login, who owns the site?', hi: 'https://bank.alert-demo.xyz/login का असली मालिक कौन है?' }, back: { en: 'alert-demo.xyz — always read the domain immediately before the first "/".', hi: 'alert-demo.xyz — हमेशा पहले "/" से ठीक पहले वाला डोमेन पढ़ें।' } },
  { id: 'fc-3', front: { en: 'What is India’s official financial cyber fraud helpline?', hi: 'भारत की आधिकारिक वित्तीय साइबर ठगी हेल्पलाइन क्या है?' }, back: { en: '1930, plus the official portal https://cybercrime.gov.in/.', hi: '1930, और आधिकारिक पोर्टल https://cybercrime.gov.in/।' } },
  { id: 'fc-4', front: { en: 'Does HTTPS guarantee a website is honest?', hi: 'क्या HTTPS गारंटी देता है कि वेबसाइट असली है?' }, back: { en: 'No. HTTPS encrypts the connection in transit, but phishing sites can also have HTTPS.', hi: 'नहीं। HTTPS केवल कनेक्शन एन्क्रिप्ट करता है।' } },
  { id: 'fc-5', front: { en: 'Which account should get 2FA first?', hi: 'सबसे पहले किस खाते पर 2FA चालू करना चाहिए?' }, back: { en: 'Your primary email account—it can reset passwords for almost every other account.', hi: 'आपका मुख्य ईमेल—इससे बाकी लगभग सभी खाते रीसेट होते हैं।' } },
  { id: 'fc-6', front: { en: 'What is a "Digital Arrest" video call?', hi: '"डिजिटल अरेस्ट" वीडियो कॉल क्या होती है?' }, back: { en: 'A scam. Real police and investigative agencies never conduct arrests over video calls.', hi: 'यह ठगी है। असली पुलिस वीडियो कॉल पर गिरफ्तारी नहीं करती।' } },
];

export const MYTH_BUSTERS: { myth: BilingualText; fact: BilingualText }[] = [
  { myth: { en: '“A padlock icon means a site is 100% safe to pay.”', hi: '“ताले का निशान दिखने का मतलब है साइट 100% सुरक्षित है।”' }, fact: { en: 'It only means encrypted transit (HTTPS). Always verify the domain name independently.', hi: 'इसका अर्थ केवल एन्क्रिप्टेड कनेक्शन (HTTPS) है। हमेशा डोमेन की अलग से पुष्टि करें।' } },
  { myth: { en: '“Complex short passwords like P@ss1! are unbreakable.”', hi: '“P@ss1! जैसे छोटे कठिन पासवर्ड कोई नहीं तोड़ सकता।”' }, fact: { en: 'Length and uniqueness beat complexity. Prefer 12–16+ character passphrases unique to each account.', hi: 'लंबाई और हर खाते पर अलग होना अधिक सुरक्षित है। 12–16+ अक्षरों का पासफ़्रेज़ चुनें।' } },
  { myth: { en: '“Students or small families are never targeted by scammers.”', hi: '“छात्रों या सामान्य परिवारों को ठग निशाना नहीं बनाते।”' }, fact: { en: 'Mass SMS, fake job, QR, and parcel scams target everyday mobile users indiscriminately.', hi: 'SMS, नकली जॉब, QR और पार्सल ठगी आम मोबाइल उपयोगकर्ताओं को ही निशाना बनाती है।' } },
  { myth: { en: '“CyberShield AI can guarantee zero malware on any link.”', hi: '“CyberShield AI हर लिंक के मैलवेयर-मुक्त होने की गारंटी देता है।”' }, fact: { en: 'No offline heuristic checker can guarantee safety—it highlights structural warning signs for education.', hi: 'कोई भी ऑफ़लाइन टूल पूर्ण सुरक्षा की गारंटी नहीं दे सकता; यह केवल चेतावनी संकेत समझाता है।' } },
];

export const CHALLENGES: { id: string; cadence: 'daily' | 'weekly' | 'monthly'; title: BilingualText }[] = [
  { id: 'ch-d1', cadence: 'daily', title: { en: 'Inspect one fictional suspicious URL in the URL Safety Checker', hi: 'URL जाँच टूल में एक काल्पनिक संदिग्ध लिंक परखें' } },
  { id: 'ch-d2', cadence: 'daily', title: { en: 'Review 2 flashcards in the Learning Hub', hi: 'लर्निंग हब में 2 फ़्लैशकार्ड दोहराएँ' } },
  { id: 'ch-w1', cadence: 'weekly', title: { en: 'Audit permissions on 3 rarely used smartphone apps', hi: '3 कम उपयोग होने वाले ऐप की अनुमतियाँ जाँचें' } },
  { id: 'ch-w2', cadence: 'weekly', title: { en: 'Share the UPI QR golden rule with one family member', hi: 'परिवार के एक सदस्य को UPI QR का सुनहरा नियम बताएँ' } },
  { id: 'ch-m1', cadence: 'monthly', title: { en: 'Confirm primary email 2FA and device backups are current', hi: 'मुख्य ईमेल 2FA और डिवाइस बैकअप की पुष्टि करें' } },
];

export const DAILY_FACTS: BilingualText[] = [
  { en: 'Pause for 10 seconds before tapping any link promising urgent account fixes or surprise prizes.', hi: 'किसी भी अत्यावश्यक खाते या अचानक इनाम वाले लिंक पर क्लिक करने से पहले 10 सेकंड रुकें।' },
  { en: 'Your primary email controls password resets for most other services—protect it with a unique passphrase and 2FA.', hi: 'आपका मुख्य ईमेल बाकी खातों की कुंजी है—इसे अलग पासफ़्रेज़ और 2FA से सुरक्षित रखें।' },
  { en: 'You never need to scan a QR code or enter a UPI PIN to receive money into your account.', hi: 'अपने खाते में पैसे प्राप्त करने के लिए कभी भी QR स्कैन या UPI पिन नहीं चाहिए।' },
];

export const FAQ_ITEMS: { q: BilingualText; a: BilingualText }[] = [
  { q: { en: 'Is CyberShield AI completely free?', hi: 'क्या CyberShield AI पूरी तरह निःशुल्क है?' }, a: { en: 'Yes. All tools, 15+ courses, labs, and local certificates require ₹0 and no account sign-up.', hi: 'हाँ। सभी टूल, 15+ कोर्स, लैब और स्थानीय प्रमाण पत्र बिना खाता बनाए पूरी तरह निःशुल्क हैं।' } },
  { q: { en: 'Are my passwords or pasted messages uploaded anywhere?', hi: 'क्या मेरे पासवर्ड या संदेश कहीं अपलोड होते हैं?' }, a: { en: 'No. Password checks stay strictly in memory and pasted messages are processed locally inside your browser.', hi: 'नहीं। पासवर्ड केवल मेमोरी में रहते हैं और संदेश आपके ब्राउज़र में ही जाँचे जाते हैं।' } },
  { q: { en: 'Does CyberShield AI file cybercrime complaints?', hi: 'क्या CyberShield AI साइबर शिकायत दर्ज करता है?' }, a: { en: 'No. For official reporting in India, call 1930 or visit https://cybercrime.gov.in/.', hi: 'नहीं। आधिकारिक रिपोर्टिंग के लिए 1930 पर कॉल करें या https://cybercrime.gov.in/ पर जाएँ।' } },
  { q: { en: 'Are certificates government-accredited?', hi: 'क्या प्रमाण पत्र सरकारी मान्यता प्राप्त हैं?' }, a: { en: 'No. They are independent CyberShield AI certificates of completion stored locally in your browser.', hi: 'नहीं। ये स्वतंत्र CyberShield AI पूर्णता प्रमाण पत्र हैं जो केवल इस ब्राउज़र में सहेजे जाते हैं।' } },
];

export const TRUSTED_SOURCES = [
  { name: 'National Cyber Crime Reporting Portal (India)', url: 'https://cybercrime.gov.in/', desc: { en: 'Official Government of India portal for reporting cybercrime (Helpline 1930).', hi: 'साइबर अपराध रिपोर्टिंग के लिए भारत सरकार का आधिकारिक पोर्टल (हेल्पलाइन 1930)।' } },
  { name: 'CERT-In', url: 'https://www.cert-in.org.in/', desc: { en: 'Indian Computer Emergency Response Team public advisories and alerts.', hi: 'भारतीय कंप्यूटर आपातकालीन प्रतिक्रिया दल की सार्वजनिक सुरक्षा सलाह।' } },
  { name: 'OWASP Foundation', url: 'https://owasp.org/', desc: { en: 'Open web application security best practices and educational guides.', hi: 'वेब एप्लिकेशन सुरक्षा के मुफ़्त मानक और शैक्षिक गाइड।' } },
  { name: 'CISA', url: 'https://www.cisa.gov/', desc: { en: 'Public cybersecurity hygiene and phishing awareness guidance.', hi: 'सार्वजनिक साइबर स्वच्छता और फ़िशिंग जागरूकता दिशानिर्देश।' } },
  { name: 'NIST Cybersecurity Framework', url: 'https://www.nist.gov/cyberframework', desc: { en: 'Widely referenced risk-management functions: Identify, Protect, Detect, Respond, Recover.', hi: 'व्यापक रूप से उपयोगी जोखिम-प्रबंधन फ़्रेमवर्क।' } },
];
