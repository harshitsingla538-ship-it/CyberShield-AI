import type { AppView, BilingualText, ToolId } from '../types';

export type AudienceId = 'businesses' | 'startups' | 'developers' | 'individuals';

export interface PlatformCapability {
  id: string;
  title: BilingualText;
  subtitle: BilingualText;
  description: BilingualText;
  availability: 'live' | 'hybrid';
  availabilityLabel: BilingualText;
  highlights: BilingualText[];
  actionLabel: BilingualText;
  targetView: AppView;
  targetTool?: ToolId;
}

export interface AudienceSolution {
  id: AudienceId;
  label: BilingualText;
  headline: BilingualText;
  summary: BilingualText;
  priorities: BilingualText[];
  recommendedAction: BilingualText;
  targetView: AppView;
  targetTool?: ToolId;
}

export interface ArchitectureLayer {
  id: string;
  layerNumber: string;
  name: BilingualText;
  scope: 'live' | 'optional';
  scopeLabel: BilingualText;
  description: BilingualText;
  components: BilingualText[];
}

export interface PricingTier {
  id: 'community' | 'team' | 'enterprise';
  name: BilingualText;
  statusLabel: BilingualText;
  priceDisplay: BilingualText;
  billingNote: BilingualText;
  description: BilingualText;
  features: BilingualText[];
  ctaLabel: BilingualText;
  targetView: AppView;
  featured?: boolean;
}

export interface TrustCommitment {
  id: string;
  title: BilingualText;
  detail: BilingualText;
}

export const PLATFORM_CAPABILITIES: PlatformCapability[] = [
  {
    id: 'threat-intel',
    title: { en: 'Threat Intelligence', hi: 'खतरा आसूचना (Threat Intelligence)' },
    subtitle: { en: 'Structured local rules + feed-ready architecture', hi: 'स्थानीय नियम इंजन एवं विस्तार योग्य संरचना' },
    description: {
      en: 'Today, CyberShield AI evaluates URLs, scam lures, and file headers using deterministic local rulesets covering common Indian and global fraud patterns. Its modular analyzer layer is structured to plug in external threat-intel feeds when self-hosted with a backend.',
      hi: 'वर्तमान में CyberShield AI भारत और वैश्विक ठगी पैटर्न पर आधारित स्थानीय नियमों से URL, संदेश और फ़ाइल हेडर की जाँच करता है। इसकी संरचना बैकएंड के साथ बाहरी थ्रेट-इंटेल फ़ीड जोड़ने के लिए तैयार है।',
    },
    availability: 'hybrid',
    availabilityLabel: { en: 'Local Rules Live · Feed Adapter Roadmap', hi: 'स्थानीय नियम सक्रिय · फ़ीड एडाप्टर रोडमैप' },
    highlights: [
      { en: '10 Indian scam category dossiers & global regional guides', hi: '10 भारतीय ठगी श्रेणियाँ और वैश्विक गाइड' },
      { en: 'Magic-byte file header inspection (PE, ELF, PDF, ZIP, scripts)', hi: 'फ़ाइल हेडर (Magic Bytes) जाँच' },
      { en: 'No fabricated reputation feeds or fake malware verdicts', hi: 'कोई नकली रेप्युटेशन स्कोर या झूठा परिणाम नहीं' },
    ],
    actionLabel: { en: 'Open Security Workbench', hi: 'सुरक्षा कार्यशाला खोलें' },
    targetView: 'workbench',
  },
  {
    id: 'phishing-detection',
    title: { en: 'Phishing Detection', hi: 'फ़िशिंग एवं ठगी पहचान' },
    subtitle: { en: 'Real-time client-side message & QR triage', hi: 'ब्राउज़र के भीतर त्वरित संदेश और QR विश्लेषण' },
    description: {
      en: 'Inspect SMS, WhatsApp, and email lures as you type. Detects urgency pressure, OTP/PIN harvesting, remote-access app traps, digital arrest coercion, and pre-filled UPI deduction QR codes strictly in memory.',
      hi: 'टाइप करते समय SMS, WhatsApp और ईमेल में OTP माँग, तत्काल दबाव, डिजिटल अरेस्ट धमकी और भुगतान काटने वाले QR कोड के संकेत केवल मेमोरी में पकड़ें।',
    },
    availability: 'live',
    availabilityLabel: { en: 'Live · Browser-Local', hi: 'सक्रिय · ब्राउज़र-स्थानीय' },
    highlights: [
      { en: 'Optional live check as you type with zero network requests', hi: 'बिना नेटवर्क कॉल टाइप करते समय लाइव जाँच' },
      { en: '11 incident types in the Smart Scam Reporting Center', hi: 'स्मार्ट रिपोर्टिंग केंद्र में 11 घटना श्रेणियाँ' },
      { en: 'Direct editable draft routing to 1930, cybercrime.gov.in & Sanchar Saathi', hi: '1930, cybercrime.gov.in व संचार साथी हेतु ड्राफ्ट' },
    ],
    actionLabel: { en: 'Launch Phishing Detector', hi: 'फ़िशिंग जाँच खोलें' },
    targetView: 'tools',
    targetTool: 'phishing',
  },
  {
    id: 'url-risk',
    title: { en: 'URL Risk Analysis', hi: 'URL जोखिम विश्लेषण' },
    subtitle: { en: 'Structural spoofing, homograph & port inspection', hi: 'नकली डोमेन, होमोग्राफ और पोर्ट जाँच' },
    description: {
      en: 'Deconstruct unfamiliar links before opening them. Flags mixed-script Latin/Cyrillic homograph domains, Punycode (xn--), @ authority confusion, raw IP hosts, unusual ports, URL shorteners, and risky file extensions.',
      hi: 'खोलने से पहले संदिग्ध लिंक की संरचना जाँचें—मिश्रित लिपि (होमोग्राफ), Punycode (xn--), @ भ्रम, IP पता, असामान्य पोर्ट और जोखिम भरे फ़ाइल एक्सटेंशन पकड़ता है।',
    },
    availability: 'live',
    availabilityLabel: { en: 'Live · Browser-Local', hi: 'सक्रिय · ब्राउज़र-स्थानीय' },
    highlights: [
      { en: 'Pre-punycode mixed-script homograph detection', hi: 'प्यूनीकोड रूपांतरण से पहले मिश्रित लिपि जाँच' },
      { en: 'Unique explainable findings for every triggered rule', hi: 'प्रत्येक नियम का स्पष्ट व समझने योग्य विवरण' },
      { en: 'Zero automatic redirects or outbound URL fetches', hi: 'लिंक को कभी स्वचालित रूप से खोला या फ़ेच नहीं किया जाता' },
    ],
    actionLabel: { en: 'Inspect a URL', hi: 'URL जाँचें' },
    targetView: 'tools',
    targetTool: 'url',
  },
  {
    id: 'privacy-first',
    title: { en: 'Privacy-First Architecture', hi: 'गोपनीयता-प्रथम संरचना' },
    subtitle: { en: 'Zero-upload inspection with local Web Crypto', hi: 'शून्य-अपलोड विश्लेषण और स्थानीय Web Crypto' },
    description: {
      en: 'Sensitive inputs stay on your device. Passwords are evaluated solely in volatile memory, files are hashed locally via SubtleCrypto (SHA-256 / SHA-1), and users can export or wipe local learning data in one click.',
      hi: 'संवेदनशील जानकारी आपके डिवाइस पर ही रहती है। पासवर्ड केवल मेमोरी में जाँचे जाते हैं, फ़ाइल हैश Web Crypto से स्थानीय बनते हैं और डेटा एक क्लिक में हटाया जा सकता है।',
    },
    availability: 'live',
    availabilityLabel: { en: 'Live · Zero Upload', hi: 'सक्रिय · शून्य अपलोड' },
    highlights: [
      { en: 'No advertising scripts, behavioral trackers, or account walls', hi: 'कोई विज्ञापन, ट्रैकर या अनिवार्य खाता नहीं' },
      { en: 'One-click localStorage reset & plain-text/JSON export', hi: 'एक क्लिक में रीसेट एवं रिपोर्ट निर्यात' },
      { en: 'Clear separation between browser capabilities and backend limits', hi: 'ब्राउज़र क्षमताओं और सीमाओं की पारदर्शी जानकारी' },
    ],
    actionLabel: { en: 'Review Privacy Policy', hi: 'गोपनीयता एवं सीमाएँ पढ़ें' },
    targetView: 'privacy',
  },
  {
    id: 'ai-protection',
    title: { en: 'AI-Assisted Protection', hi: 'AI-सहायक सुरक्षा एवं मार्गदर्शन' },
    subtitle: { en: 'Curated defensive guidance + optional LLM gateway', hi: 'सत्यापित रक्षात्मक मार्गदर्शन + वैकल्पिक AI एडाप्टर' },
    description: {
      en: 'Includes an offline, hallucination-free Cyber Tutor grounded in curated defensive playbooks—paired with a clean architecture ready for organization-controlled, server-side AI triage gateways when privacy policies allow.',
      hi: 'सत्यापित सुरक्षा प्लेबुक पर आधारित ऑफ़लाइन साइबर ट्यूटर शामिल है, साथ ही संगठन-नियंत्रित सर्वर-साइड AI ट्राएज के लिए विस्तार योग्य संरचना तैयार है।',
    },
    availability: 'hybrid',
    availabilityLabel: { en: 'Offline Tutor Live · LLM Gateway Optional', hi: 'ऑफ़लाइन ट्यूटर सक्रिय · LLM गेटवे वैकल्पिक' },
    highlights: [
      { en: 'Transparently labels curated guidance vs. live model inference', hi: 'सत्यापित मार्गदर्शन और लाइव AI में स्पष्ट अंतर' },
      { en: 'Never sends user passwords or private incidents to third-party APIs', hi: 'पासवर्ड या निजी डेटा बाहरी API पर नहीं भेजा जाता' },
      { en: 'Actionable next steps tailored to beginner and defender contexts', hi: 'शुरुआती व सुरक्षा टीम दोनों के लिए स्पष्ट अगले कदम' },
    ],
    actionLabel: { en: 'Ask Offline Cyber Tutor', hi: 'ऑफ़लाइन ट्यूटर खोलें' },
    targetView: 'tutor',
  },
  {
    id: 'config-ir',
    title: { en: 'Config Auditing & Incident Response', hi: 'कॉन्फ़िगरेशन ऑडिट व घटना प्रतिक्रिया' },
    subtitle: { en: 'HTTP headers, SPF/DMARC & 6 recovery playbooks', hi: 'HTTP हेडर, SPF/DMARC और 6 रिकवरी प्लेबुक' },
    description: {
      en: 'Evaluate raw HTTP security headers (CSP, HSTS, X-Content-Type-Options, Frame, Referrer, Permissions) with copyable fixes, audit SPF/DMARC DNS policies, and follow persistent minute-by-minute recovery checklists during active incidents.',
      hi: 'वेबसाइट के HTTP सुरक्षा हेडर और ईमेल SPF/DMARC रिकॉर्ड की जाँच करें तथा वास्तविक साइबर घटना के दौरान चरणबद्ध रिकवरी प्लेबुक का पालन करें।',
    },
    availability: 'live',
    availabilityLabel: { en: 'Live · Browser-Local', hi: 'सक्रिय · ब्राउज़र-स्थानीय' },
    highlights: [
      { en: 'A–D configuration grading with copyable remediation headers', hi: 'A–D ग्रेडिंग और कॉपी करने योग्य सुधार हेडर' },
      { en: '6 time-ordered incident response playbooks with saved state', hi: 'प्रगति सहेजने वाली 6 समयबद्ध रिकवरी प्लेबुक' },
      { en: 'Covers UPI loss, phishing click, APK install, hijacked accounts & secret leaks', hi: 'UPI हानि, फ़िशिंग, APK, हैक खाता व लीक सीक्रेट कवर' },
    ],
    actionLabel: { en: 'Open Playbooks & Auditors', hi: 'प्लेबुक एवं ऑडिटर खोलें' },
    targetView: 'workbench',
  },
];

export const AUDIENCE_SOLUTIONS: AudienceSolution[] = [
  {
    id: 'businesses',
    label: { en: 'Businesses', hi: 'व्यवसाय' },
    headline: {
      en: 'Practical security hygiene and phishing readiness for non-technical teams',
      hi: 'गैर-तकनीकी टीमों के लिए व्यावहारिक सुरक्षा और फ़िशिंग बचाव तैयारी',
    },
    summary: {
      en: 'Equip staff to verify payment requests, QR codes, suspicious invoices, and customer impersonation scams—without deploying intrusive endpoint agents or risking confidential text in third-party forms.',
      hi: 'कर्मचारियों को भुगतान अनुरोध, QR कोड, संदिग्ध चालान और नकली सहायता संदेशों की निजी जाँच तथा तुरंत सही कदम उठाने का प्रशिक्षण दें।',
    },
    priorities: [
      { en: '16 bilingual courses with 80% pass assessment & downloadable completion certificates', hi: '80% उत्तीर्णता परीक्षा एवं प्रमाण पत्र सहित 16 द्विभाषी कोर्स' },
      { en: 'Time-ordered incident playbooks for compromised email, lost devices, or payment fraud', hi: 'खाता हैक, खोए फ़ोन या भुगतान धोखाधड़ी के लिए समयबद्ध प्लेबुक' },
      { en: 'SPF / DMARC DNS policy validation to reduce domain spoofing risk', hi: 'डोमेन स्पूफ़िंग रोकने हेतु SPF / DMARC नीति जाँच' },
    ],
    recommendedAction: { en: 'View Business Readiness', hi: 'व्यवसाय तैयारी देखें' },
    targetView: 'dashboard',
  },
  {
    id: 'startups',
    label: { en: 'Startups', hi: 'स्टार्टअप' },
    headline: {
      en: 'Baseline security posture before hiring a dedicated security team',
      hi: 'समर्पित सुरक्षा टीम रखने से पहले मज़बूत आधारभूत सुरक्षा व्यवस्था',
    },
    summary: {
      en: 'Ship safer web applications and protect founders’ accounts on a zero-cost foundation. Audit launch headers, train early employees quickly, and keep incident steps ready before something goes wrong.',
      hi: 'शून्य लागत पर सुरक्षित वेब ऐप लॉन्च करें। सुरक्षा हेडर जाँचें, टीम को जल्दी प्रशिक्षित करें और आपात प्रतिक्रिया योजना तैयार रखें।',
    },
    priorities: [
      { en: 'HTTP header auditing (CSP, HSTS, X-Frame-Options, Referrer & Permissions)', hi: 'HTTP सुरक्षा हेडर ऑडिट (CSP, HSTS, आदि)' },
      { en: 'Exposed API key / leaked secret containment playbook', hi: 'लीक API कुंजी / सीक्रेट के लिए रिकवरी प्लेबुक' },
      { en: 'Transparent security & privacy documentation patterns', hi: 'पारदर्शी सुरक्षा एवं गोपनीयता नीति संरचना' },
    ],
    recommendedAction: { en: 'Open Config Auditors', hi: 'कॉन्फ़िगरेशन ऑडिटर खोलें' },
    targetView: 'workbench',
  },
  {
    id: 'developers',
    label: { en: 'Developers', hi: 'डेवलपर्स' },
    headline: {
      en: 'Zero-upload inspection utilities and clean client-side cryptographic checks',
      hi: 'शून्य-अपलोड विश्लेषण टूल और स्वच्छ क्लाइंट-साइड क्रिप्टोग्राफ़िक जाँच',
    },
    summary: {
      en: 'Verify file digests locally with native Web Crypto, spot spoofed magic bytes or RTLO filenames, test URL homograph handling, and inspect security headers directly in the browser without uploading artifacts.',
      hi: 'Web Crypto से स्थानीय फ़ाइल SHA-256 हैश बनाएँ, नकली फ़ाइल हेडर व RTLO नाम पकड़ें और बिना डेटा अपलोड किए HTTP हेडर सत्यापित करें।',
    },
    priorities: [
      { en: 'Web Crypto SubtleCrypto SHA-256 & SHA-1 file hashing in memory', hi: 'मेमोरी में SHA-256 व SHA-1 फ़ाइल हैशिंग' },
      { en: 'Copyable CSP, HSTS, nosniff, and Permissions-Policy fix headers', hi: 'तुरंत कॉपी करने योग्य CSP, HSTS व nosniff सुधार हेडर' },
      { en: 'Modular TypeScript architecture & decoupled unit tests', hi: 'मॉड्यूलर TypeScript संरचना और यूनिट टेस्ट' },
    ],
    recommendedAction: { en: 'Inspect Platform Architecture', hi: 'प्लेटफ़ॉर्म आर्किटेक्चर देखें' },
    targetView: 'solutions',
  },
  {
    id: 'individuals',
    label: { en: 'Individual Users', hi: 'व्यक्तिगत उपयोगकर्ता' },
    headline: {
      en: 'Private, accessible everyday protection for students, seniors, and families',
      hi: 'छात्रों, वरिष्ठ नागरिकों और परिवारों के लिए सरल व निजी दैनिक सुरक्षा',
    },
    summary: {
      en: 'Free forever with no sign-up walls. Check suspicious links and messages privately, test passphrase strength safely, learn real Indian scam tactics, and prepare accurate official report drafts.',
      hi: 'बिना खाता बनाए हमेशा निःशुल्क। संदिग्ध लिंक व संदेश निजी रूप से जाँचें, पासवर्ड की शक्ति समझें और सही आधिकारिक शिकायत ड्राफ्ट बनाएँ।',
    },
    priorities: [
      { en: 'Easy Reading mode, dark/light themes, RTL & 40-language selector', hi: 'इज़ी रीडिंग मोड, डार्क/लाइट थीम और 40-भाषा चयनकर्ता' },
      { en: '10 Indian scam guides including UPI, QR, KYC, and digital arrest', hi: 'UPI, QR, KYC और डिजिटल अरेस्ट सहित 10 ठगी गाइड' },
      { en: 'Guided complaint drafting for 1930, cybercrime.gov.in & Sanchar Saathi', hi: '1930, cybercrime.gov.in और संचार साथी हेतु गाइडेड ड्राफ्ट' },
    ],
    recommendedAction: { en: 'Start Free Learning', hi: 'निःशुल्क सीखना शुरू करें' },
    targetView: 'academy',
  },
];

export const ARCHITECTURE_LAYERS: ArchitectureLayer[] = [
  {
    id: 'presentation',
    layerNumber: '01',
    name: { en: 'Experience & Accessibility Layer', hi: 'अनुभव एवं सुलभता परत' },
    scope: 'live',
    scopeLabel: { en: 'Live in browser', hi: 'ब्राउज़र में सक्रिय' },
    description: {
      en: 'Code-split React 19 + TypeScript interface built for responsive desktop/mobile layouts, keyboard navigation, high-contrast themes, and RTL support.',
      hi: 'तेज़ लोड, मोबाइल-फ़्रेंडली लेआउट, कीबोर्ड नेविगेशन, उच्च-कंट्रास्ट थीम और RTL समर्थन के साथ React 19 + TypeScript इंटरफ़ेस।',
    },
    components: [
      { en: 'Lazy-loaded feature views', hi: 'लेज़ी-लोडेड फ़ीचर व्यू' },
      { en: '40-language i18n registry (EN/HI full)', hi: '40-भाषा i18n रजिस्ट्री (EN/HI पूर्ण)' },
      { en: 'Global typo-tolerant search (Ctrl+K)', hi: 'टाइपो-सहनशील ग्लोबल खोज' },
    ],
  },
  {
    id: 'local-engine',
    layerNumber: '02',
    name: { en: 'Browser-Local Analysis Engine', hi: 'ब्राउज़र-स्थानीय विश्लेषण इंजन' },
    scope: 'live',
    scopeLabel: { en: 'Live · Zero upload', hi: 'सक्रिय · शून्य अपलोड' },
    description: {
      en: 'Pure TypeScript security modules executed strictly inside client memory with zero outbound telemetry or hidden API calls.',
      hi: 'बिना किसी बाहरी डेटा ट्रांसमिशन के सीधे क्लाइंट मेमोरी में चलने वाले शुद्ध TypeScript सुरक्षा मॉड्यूल।',
    },
    components: [
      { en: 'URL homograph, Punycode & port parser', hi: 'URL होमोग्राफ, Punycode व पोर्ट विश्लेषक' },
      { en: 'Web Crypto SHA-256/SHA-1 & magic-byte inspector', hi: 'Web Crypto हैशिंग एवं फ़ाइल हेडर निरीक्षक' },
      { en: 'HTTP header, SPF/DMARC & QR/UPI parsers', hi: 'HTTP हेडर, SPF/DMARC और QR/UPI पार्सर' },
    ],
  },
  {
    id: 'knowledge-state',
    layerNumber: '03',
    name: { en: 'Knowledge, Playbooks & Local Persistence', hi: 'ज्ञान, प्लेबुक एवं स्थानीय संग्रहण' },
    scope: 'live',
    scopeLabel: { en: 'Live · localStorage', hi: 'सक्रिय · स्थानीय' },
    description: {
      en: 'Structured bilingual curriculum, incident response checklists, reporting templates, and independent Canvas-to-PDF certificate generation stored exclusively in your browser.',
      hi: 'द्विभाषी पाठ्यक्रम, घटना प्रतिक्रिया चेकलिस्ट, शिकायत टेम्पलेट और स्थानीय PDF प्रमाण पत्र—केवल आपके ब्राउज़र में सहेजे जाते हैं।',
    },
    components: [
      { en: '16 courses, 4 virtual labs, 6 IR playbooks', hi: '16 कोर्स, 4 लैब, 6 IR प्लेबुक' },
      { en: 'Client-side PDF-1.4 certificate builder', hi: 'क्लाइंट-साइड PDF-1.4 प्रमाण पत्र जनरेटर' },
      { en: 'One-click JSON / text report export & reset', hi: 'एक क्लिक में JSON/टेक्स्ट निर्यात व रीसेट' },
    ],
  },
  {
    id: 'enterprise-ext',
    layerNumber: '04',
    name: { en: 'Optional Self-Hosted Backend & Integrations', hi: 'वैकल्पिक सेल्फ़-होस्टेड बैकएंड एवं एकीकरण' },
    scope: 'optional',
    scopeLabel: { en: 'Roadmap · Requires Backend', hi: 'रोडमैप · बैकएंड आवश्यक' },
    description: {
      en: 'Features that inherently require server infrastructure—not faked in the frontend—designed as clean opt-in extension points for organizations.',
      hi: 'वे उन्नत सुविधाएँ जिनके लिए सर्वर आवश्यक है—इन्हें फ़र्ज़ी रूप से दिखाने के बजाय वैकल्पिक बैकएंड विस्तार के रूप में स्पष्ट किया गया है।',
    },
    components: [
      { en: 'Live threat-intel feeds & AV sandbox APIs', hi: 'लाइव थ्रेट-इंटेल फ़ीड और सैंडबॉक्स API' },
      { en: 'SSO/SAML, RBAC & team compliance dashboards', hi: 'SSO/SAML, RBAC एवं टीम डैशबोर्ड' },
      { en: 'Org-controlled server-side AI triage gateways', hi: 'संगठन-नियंत्रित AI ट्राएज गेटवे' },
    ],
  },
];

export const PRICING_PLANS: PricingTier[] = [
  {
    id: 'community',
    name: { en: 'Individual & Community', hi: 'व्यक्तिगत एवं समुदाय' },
    statusLabel: { en: 'Available Now', hi: 'अभी उपलब्ध' },
    priceDisplay: { en: '₹0 / Forever', hi: '₹0 / हमेशा निःशुल्क' },
    billingNote: { en: 'No credit card · No account required', hi: 'कोई कार्ड नहीं · कोई खाता अनिवार्य नहीं' },
    description: {
      en: 'Full access to every working tool, course, lab, playbook, and reporting draft right in your browser.',
      hi: 'सभी सुरक्षा टूल, कोर्स, लैब, प्लेबुक और शिकायत ड्राफ्ट बिना किसी शुल्क के सीधे ब्राउज़र में उपलब्ध।',
    },
    features: [
      { en: '8 privacy-first tools + live URL/phishing checks', hi: '8 सुरक्षा टूल + लाइव URL/फ़िशिंग जाँच' },
      { en: 'Security Workbench (SHA-256, headers, SPF/DMARC, QR)', hi: 'सुरक्षा कार्यशाला (हैश, हेडर, SPF/DMARC, QR)' },
      { en: '16 bilingual courses, 4 labs & local PDF certificates', hi: '16 द्विभाषी कोर्स, 4 लैब व स्थानीय PDF प्रमाण पत्र' },
      { en: '6 incident playbooks & Smart Scam Report drafter', hi: '6 घटना प्लेबुक व स्मार्ट रिपोर्ट ड्राफ्टर' },
    ],
    ctaLabel: { en: 'Start Using Free', hi: 'निःशुल्क शुरू करें' },
    targetView: 'tools',
  },
  {
    id: 'team',
    name: { en: 'Startup & Team Blueprint', hi: 'स्टार्टअप एवं टीम ब्लूप्रिंट' },
    statusLabel: { en: 'Architecture Ready · Pilot', hi: 'आर्किटेक्चर तैयार · पायलट' },
    priceDisplay: { en: 'Self-Hosted', hi: 'सेल्फ़-होस्टेड' },
    billingNote: { en: 'Not billed online · Deploy on your infrastructure', hi: 'ऑनलाइन बिलिंग नहीं · अपने इंफ़्रास्ट्रक्चर पर चलाएँ' },
    description: {
      en: 'Designed for startups, schools, and small organizations wanting internal awareness portals and custom policy playbooks.',
      hi: 'स्टार्टअप, विद्यालयों और छोटी टीमों के लिए आंतरिक जागरूकता पोर्टल और कस्टम नीति प्लेबुक हेतु डिज़ाइन किया गया।',
    },
    features: [
      { en: 'Everything in Individual & Community', hi: 'व्यक्तिगत संस्करण की सभी सुविधाएँ' },
      { en: 'Custom brand, internal escalation contacts & playbooks', hi: 'कस्टम ब्रांड, आंतरिक हेल्पलाइन व प्लेबुक' },
      { en: 'Exportable JSON/text readiness snapshots', hi: 'निर्यात योग्य JSON/टेक्स्ट तैयारी रिपोर्ट' },
      { en: 'Optional private backend API extension points', hi: 'वैकल्पिक निजी बैकएंड API एकीकरण बिंदु' },
    ],
    ctaLabel: { en: 'Explore Architecture', hi: 'आर्किटेक्चर देखें' },
    targetView: 'solutions',
    featured: true,
  },
  {
    id: 'enterprise',
    name: { en: 'Enterprise Deployment', hi: 'एंटरप्राइज़ परिनियोजन' },
    statusLabel: { en: 'Roadmap / Inquiry Only', hi: 'रोडमैप / केवल पूछताछ' },
    priceDisplay: { en: 'Custom Scope', hi: 'कस्टम स्कोप' },
    billingNote: { en: 'Requires dedicated backend & security review', hi: 'समर्पित बैकएंड व सुरक्षा समीक्षा आवश्यक' },
    description: {
      en: 'Reference scope for regulated teams requiring centralized governance, threat-intel connectors, and server-side AI triage.',
      hi: 'केंद्रीकृत प्रबंधन, थ्रेट-इंटेल कनेक्टर और सर्वर-साइड AI ट्राएज की आवश्यकता वाले बड़े संगठनों के लिए संदर्भ संरचना।',
    },
    features: [
      { en: 'Centralized SSO/SAML & role-based team analytics (backend)', hi: 'केंद्रीकृत SSO/SAML व टीम एनालिटिक्स (बैकएंड)' },
      { en: 'Licensed threat-intelligence & sandbox feed adapters', hi: 'लाइसेंस प्राप्त थ्रेट-इंटेल व सैंडबॉक्स एडाप्टर' },
      { en: 'Dedicated privacy & data-residency deployment review', hi: 'समर्पित गोपनीयता व डेटा-रेजीडेंसी समीक्षा' },
      { en: 'No pre-claimed SOC 2/ISO badges until audited independently', hi: 'स्वतंत्र ऑडिट तक कोई पूर्व-घोषित SOC 2/ISO दावा नहीं' },
    ],
    ctaLabel: { en: 'View Inquiry Details', hi: 'पूछताछ विवरण देखें' },
    targetView: 'contact',
  },
];

export const TRUST_COMMITMENTS: TrustCommitment[] = [
  {
    id: 'zero-upload',
    title: { en: 'Zero Data Upload', hi: 'शून्य डेटा अपलोड' },
    detail: { en: 'Pasted messages, headers, passwords & files stay in browser memory.', hi: 'संदेश, हेडर, पासवर्ड व फ़ाइलें ब्राउज़र मेमोरी में रहती हैं।' },
  },
  {
    id: 'web-crypto',
    title: { en: 'Native Web Crypto', hi: 'नेटिव Web Crypto' },
    detail: { en: 'Standard SubtleCrypto SHA-256 & SHA-1 file digests.', hi: 'मानक SubtleCrypto SHA-256 व SHA-1 हैशिंग।' },
  },
  {
    id: 'no-trackers',
    title: { en: 'No Ads or Trackers', hi: 'कोई विज्ञापन या ट्रैकर नहीं' },
    detail: { en: 'No third-party analytics pixels, cookies, or ad networks.', hi: 'कोई थर्ड-पार्टी एनालिटिक्स या विज्ञापन नेटवर्क नहीं।' },
  },
  {
    id: 'no-fake-badges',
    title: { en: 'Zero Fabricated Claims', hi: 'कोई नकली दावा नहीं' },
    detail: { en: 'No fake SOC 2 badges, customer logos, or invented threat counters.', hi: 'कोई झूठे बैज, नकली ग्राहक लोगो या काल्पनिक आँकड़े नहीं।' },
  },
  {
    id: 'official-routing',
    title: { en: 'Official Escalation', hi: 'आधिकारिक सहायता' },
    detail: { en: 'Direct guidance to 1930, cybercrime.gov.in, Sanchar Saathi & CERT-In.', hi: '1930, cybercrime.gov.in, संचार साथी व CERT-In के लिंक।' },
  },
];
