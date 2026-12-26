import type { BilingualText } from '../types';

export interface IncidentPlaybookStep {
  id: string;
  timeframe: BilingualText;
  action: BilingualText;
}

export interface IncidentPlaybook {
  id: string;
  title: BilingualText;
  summary: BilingualText;
  steps: IncidentPlaybookStep[];
}

export const INCIDENT_PLAYBOOKS: IncidentPlaybook[] = [
  {
    id: 'otp-upi-loss',
    title: { en: 'Shared OTP / UPI PIN or Unauthorized Debit', hi: 'OTP/UPI पिन साझा हो गया या पैसे कट गए' },
    summary: {
      en: 'Time-sensitive financial recovery sequence. Act within minutes.',
      hi: 'वित्तीय हानि रोकने के लिए पहले कुछ मिनट सबसे महत्वपूर्ण हैं।',
    },
    steps: [
      { id: 'otp-1', timeframe: { en: 'Minute 0–5', hi: '0–5 मिनट' }, action: { en: 'Call your bank’s official fraud helpline (on the back of your card) and freeze UPI/cards/netbanking.', hi: 'अपने बैंक की आधिकारिक हेल्पलाइन (कार्ड के पीछे लिखे नंबर) पर कॉल कर खाता/कार्ड/UPI तुरंत ब्लॉक करवाएँ।' } },
      { id: 'otp-2', timeframe: { en: 'Minute 5–15', hi: '5–15 मिनट' }, action: { en: 'In India, dial 1930 immediately and save the exact transaction UTR/reference number.', hi: 'भारत में तुरंत 1930 डायल करें और बैंक लेन-देन का UTR/रेफ़रेंस नंबर सुरक्षित रखें।' } },
      { id: 'otp-3', timeframe: { en: 'Same Hour', hi: 'उसी घंटे' }, action: { en: 'File an official complaint on https://cybercrime.gov.in/ with screenshots, phone numbers, and bank receipts.', hi: 'स्क्रीनशॉट, मोबाइल नंबर और बैंक रसीद के साथ https://cybercrime.gov.in/ पर आधिकारिक शिकायत दर्ज करें।' } },
      { id: 'otp-4', timeframe: { en: 'Same Day', hi: 'उसी दिन' }, action: { en: 'Change passwords for your email and banking apps from a clean, separate device and enable 2FA.', hi: 'किसी अलग सुरक्षित डिवाइस से ईमेल व बैंक पासवर्ड बदलें और 2FA चालू करें।' } },
    ],
  },
  {
    id: 'clicked-phishing',
    title: { en: 'Clicked a Suspicious Phishing Link', hi: 'संदिग्ध फ़िशिंग लिंक पर क्लिक हो गया' },
    summary: {
      en: 'What to do if you clicked a fake link—whether or not you typed anything.',
      hi: 'लिंक खुलने के बाद जानकारी भरी हो या न भरी हो, ये कदम उठाएँ।',
    },
    steps: [
      { id: 'ph-1', timeframe: { en: 'Immediate', hi: 'तुरंत' }, action: { en: 'Close the browser tab immediately and do not download any file or enter any OTP/password.', hi: 'ब्राउज़र टैब तुरंत बंद करें और कोई फ़ाइल डाउनलोड न करें न पासवर्ड/OTP डालें।' } },
      { id: 'ph-2', timeframe: { en: 'If Credentials Typed', hi: 'यदि पासवर्ड डाला हो' }, action: { en: 'Change that account password right away and everywhere else you reused the same password.', hi: 'उस खाते और जहाँ भी वही पासवर्ड उपयोग किया है, तुरंत पासवर्ड बदलें।' } },
      { id: 'ph-3', timeframe: { en: 'Check Sessions', hi: 'लॉगिन जाँचें' }, action: { en: 'Sign out of unknown active sessions/devices inside your account security settings.', hi: 'खाता सुरक्षा सेटिंग से किसी भी अनजान लॉग-इन डिवाइस को लॉग-आउट करें।' } },
      { id: 'ph-4', timeframe: { en: 'Report', hi: 'रिपोर्ट करें' }, action: { en: 'In India, report suspected spam/phishing numbers or links on Sanchar Saathi / Chakshu (sancharsaathi.gov.in).', hi: 'भारत में संदिग्ध कॉल/SMS/लिंक की रिपोर्ट Sanchar Saathi / Chakshu (sancharsaathi.gov.in) पर करें।' } },
    ],
  },
  {
    id: 'installed-apk',
    title: { en: 'Installed an Unknown APK / Malicious Attachment', hi: 'अनजान APK या संदिग्ध फ़ाइल इंस्टॉल हो गई' },
    summary: {
      en: 'Containment steps to stop OTP theft or remote screen access.',
      hi: 'OTP चोरी या रिमोट एक्सेस रोकने के तुरंत कदम।',
    },
    steps: [
      { id: 'apk-1', timeframe: { en: 'Immediate', hi: 'तुरंत' }, action: { en: 'Turn ON Airplane Mode (disconnect Wi-Fi & mobile data) to cut off remote control or data exfiltration.', hi: 'रिमोट कंट्रोल व डेटा चोरी रोकने के लिए तुरंत Airplane Mode चालू करें (इंटरनेट बंद)।' } },
      { id: 'apk-2', timeframe: { en: 'Immediate', hi: 'तुरंत' }, action: { en: 'Uninstall the suspicious app (use Android Safe Mode if it hides itself or resists removal).', hi: 'संदिग्ध ऐप अनइंस्टॉल करें (यदि न हटे तो Android Safe Mode उपयोग करें)।' } },
      { id: 'apk-3', timeframe: { en: 'From Clean Device', hi: 'अलग डिवाइस से' }, action: { en: 'From another trusted phone/computer, change banking and primary email passwords and alert your bank.', hi: 'किसी दूसरे सुरक्षित फ़ोन/लैपटॉप से बैंक व ईमेल पासवर्ड बदलें और बैंक को सूचित करें।' } },
      { id: 'apk-4', timeframe: { en: 'Recovery', hi: 'सुरक्षा पुनःस्थापना' }, action: { en: 'If tampering persists or financial apps behaved oddly, back up personal photos and factory reset the device.', hi: 'यदि गड़बड़ी बनी रहे तो ज़रूरी फ़ोटो का बैकअप लेकर फ़ोन फ़ैक्टरी रीसेट करें।' } },
    ],
  },
  {
    id: 'hacked-account',
    title: { en: 'Email, WhatsApp, or Social Account Hijacked', hi: 'ईमेल, WhatsApp या सोशल मीडिया खाता हैक' },
    summary: {
      en: 'Regain control and prevent scammers from messaging your contacts.',
      hi: 'खाता वापस पाएँ और परिचितों से होने वाली ठगी रोकें।',
    },
    steps: [
      { id: 'hk-1', timeframe: { en: 'Immediate', hi: 'तुरंत' }, action: { en: 'Use the official account recovery flow (never pay anyone offering "account recovery" on social media).', hi: 'केवल आधिकारिक रिकवरी प्रक्रिया का उपयोग करें (सोशल मीडिया पर पैसे लेकर खाता वापस दिलाने का वादा ठगी है)।' } },
      { id: 'hk-2', timeframe: { en: 'Warn Contacts', hi: 'परिचितों को सावधान करें' }, action: { en: 'Tell close family and friends via a phone call NOT to send money to requests from the compromised account.', hi: 'परिवार और दोस्तों को फ़ोन करके बताएँ कि उस खाते से आए पैसे के अनुरोध पर भरोसा न करें।' } },
      { id: 'hk-3', timeframe: { en: 'Lock Down', hi: 'खाता सुरक्षित करें' }, action: { en: 'Revoke third-party app permissions, update recovery phone/email, and enable 2FA or a WhatsApp Two-Step PIN.', hi: 'थर्ड-पार्टी ऐप अनुमतियाँ हटाएँ, रिकवरी नंबर/ईमेल सुधारें और 2FA / टू-स्टेप पिन चालू करें।' } },
    ],
  },
  {
    id: 'lost-device',
    title: { en: 'Lost or Stolen Smartphone', hi: 'फ़ोन खो गया या चोरी हो गया' },
    summary: {
      en: 'Protect SIM-based OTPs, UPI apps, and private photos remotely.',
      hi: 'SIM-आधारित OTP, UPI ऐप और निजी डेटा को दूर से सुरक्षित करें।',
    },
    steps: [
      { id: 'ld-1', timeframe: { en: 'Immediate', hi: 'तुरंत' }, action: { en: 'Use official Find My Device / Find My iPhone to ring, lock, or erase the phone remotely.', hi: 'आधिकारिक Find My Device / Find My iPhone से फ़ोन लॉक करें या ज़रूरत पड़ने पर डेटा हटाएँ।' } },
      { id: 'ld-2', timeframe: { en: 'Same Hour', hi: 'उसी घंटे' }, action: { en: 'Ask your mobile carrier to block the SIM immediately to stop SMS OTP hijacking.', hi: 'OTP का दुरुपयोग रोकने के लिए टेलीकॉम कंपनी से SIM तुरंत ब्लॉक करवाएँ।' } },
      { id: 'ld-3', timeframe: { en: 'India Portal', hi: 'सरकारी पोर्टल' }, action: { en: 'In India, request IMEI blocking via CEIR on https://sancharsaathi.gov.in/ after filing a police report.', hi: 'भारत में पुलिस रिपोर्ट के बाद https://sancharsaathi.gov.in/ (CEIR) से IMEI ब्लॉक करवाएँ।' } },
    ],
  },
  {
    id: 'exposed-secret',
    title: { en: 'Password Reuse Breach or Exposed API Key', hi: 'पासवर्ड लीक या API कुंजी सार्वजनिक हो गई' },
    summary: {
      en: 'Remediation checklist for students, developers, and website owners.',
      hi: 'छात्रों, डेवलपर्स और वेबसाइट मालिकों के लिए त्वरित सुधार क्रम।',
    },
    steps: [
      { id: 'ex-1', timeframe: { en: 'Immediate', hi: 'तुरंत' }, action: { en: 'Revoke and rotate the leaked API key or token first—deleting it from git history alone is NOT enough.', hi: 'पहले लीक हुई API कुंजी/टोकन को तुरंत रद्द (revoke) कर नई बनाएँ—केवल कोड से हटाना पर्याप्त नहीं है।' } },
      { id: 'ex-2', timeframe: { en: 'Audit Usage', hi: 'उपयोग जाँचें' }, action: { en: 'Check billing/access logs for unexpected usage spikes or unknown IPs.', hi: 'अनपेक्षित बिलिंग या अनजान IP एक्सेस के लिए लॉग्स की जाँच करें।' } },
      { id: 'ex-3', timeframe: { en: 'Prevent Repeat', hi: 'भविष्य की सुरक्षा' }, action: { en: 'Store secrets in server-side environment variables (.env excluded from git) and enable unique passwords + passkeys.', hi: 'गोपनीय कुंजियाँ केवल सर्वर के एनवायरनमेंट वेरिएबल में रखें और .env को git से बाहर रखें।' } },
    ],
  },
];
