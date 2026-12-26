import { COURSES } from '../data/courses';
import { FAQ_ITEMS, GLOSSARY_ITEMS } from '../data/educationalExtras';
import { ARTICLES, CAREER_ROADMAPS, INDIAN_SCAM_CATEGORIES, LAB_SCENARIOS } from '../data/scamsAndLabs';
import type { AppView, Language, ToolId } from '../types';

export type SearchCategory =
  | 'all'
  | 'tool'
  | 'course'
  | 'lesson'
  | 'scam'
  | 'lab'
  | 'career'
  | 'glossary'
  | 'guide'
  | 'faq'
  | 'page';

export interface SearchDocument {
  id: string;
  category: Exclude<SearchCategory, 'all'>;
  titleEn: string;
  titleHi: string;
  keywords: string;
  snippetEn: string;
  snippetHi: string;
  view: AppView;
  toolId?: ToolId;
}

export interface SearchResult extends SearchDocument {
  score: number;
}

const TOOL_DOCS: SearchDocument[] = [
  { id: 'tool-url', category: 'tool', titleEn: 'URL Safety Checker', titleHi: 'URL सुरक्षा जाँच', keywords: 'link website domain http phishing spoof', snippetEn: 'Inspect suspicious links locally', snippetHi: 'संदिग्ध लिंक स्थानीय रूप से जाँचें', view: 'tools', toolId: 'url' },
  { id: 'tool-phishing', category: 'tool', titleEn: 'Phishing Message Detector', titleHi: 'फ़िशिंग संदेश जाँच', keywords: 'sms whatsapp otp kyc scam email urgency', snippetEn: 'Analyze pasted scam messages offline', snippetHi: 'संदेश में ठगी के संकेत देखें', view: 'tools', toolId: 'phishing' },
  { id: 'tool-password', category: 'tool', titleEn: 'Password Strength Checker', titleHi: 'पासवर्ड शक्ति जाँच', keywords: 'entropy passphrase security login strong', snippetEn: 'In-memory only password strength estimate', snippetHi: 'केवल मेमोरी में पासवर्ड शक्ति जाँच', view: 'tools', toolId: 'password' },
  { id: 'tool-website', category: 'tool', titleEn: 'Website Safety Guide', titleHi: 'वेबसाइट सुरक्षा गाइड', keywords: 'https tls padlock browser warning domain', snippetEn: 'Interactive checklist for unfamiliar websites', snippetHi: 'अनजान वेबसाइट जाँच सूची', view: 'tools', toolId: 'website' },
  { id: 'tool-privacy', category: 'tool', titleEn: 'Privacy Checkup', titleHi: 'गोपनीयता चेकअप', keywords: '2fa passkey permissions backup lock phone', snippetEn: '8-point personal privacy checklist', snippetHi: '8-बिंदु गोपनीयता जाँच सूची', view: 'tools', toolId: 'privacy-checkup' },
  { id: 'tool-browser', category: 'tool', titleEn: 'Browser Safety Checker', titleHi: 'ब्राउज़र सुरक्षा जाँच', keywords: 'chrome firefox extensions cookies updates', snippetEn: 'Practical browser hardening tips', snippetHi: 'ब्राउज़र सुरक्षित करने के सुझाव', view: 'tools', toolId: 'browser' },
  { id: 'tool-deepfake', category: 'tool', titleEn: 'Deepfake Awareness Tool', titleHi: 'डीपफेक जागरूकता टूल', keywords: 'ai voice clone video fake emergency scam', snippetEn: 'Learn signs of manipulated media', snippetHi: 'नकली आवाज़ और वीडियो के संकेत', view: 'tools', toolId: 'deepfake' },
  { id: 'tool-explainer', category: 'tool', titleEn: 'Scam Risk Explainer', titleHi: 'ठगी जोखिम व्याख्या', keywords: 'social engineering fear urgency authority', snippetEn: 'Why scammers pressure victims', snippetHi: 'ठग दबाव क्यों बनाते हैं', view: 'tools', toolId: 'scam-explainer' },
];

const PAGE_DOCS: SearchDocument[] = [
  { id: 'page-workbench-file', category: 'page', titleEn: 'Suspicious File & SHA-256 Hash Inspector', titleHi: 'फ़ाइल एवं SHA-256 हैश निरीक्षक', keywords: 'malware apk exe magic bytes sha256 sha1 double extension hash attachment', snippetEn: 'Inspect local file headers and compute SHA-256/SHA-1 hashes offline', snippetHi: 'स्थानीय रूप से फ़ाइल हेडर और SHA-256 हैश जाँचें', view: 'workbench' },
  { id: 'page-workbench-vuln', category: 'page', titleEn: 'Vulnerability & HTTP Header / SPF / DMARC Auditor', titleHi: 'कमज़ोरी, HTTP हेडर एवं SPF/DMARC ऑडिटर', keywords: 'csp hsts nosniff x-frame-options vulnerability config header spf dmarc dns email spoofing', snippetEn: 'Audit HTTP security headers and email authentication DNS records', snippetHi: 'वेबसाइट हेडर और ईमेल स्पूफ़िंग सुरक्षा रिकॉर्ड जाँचें', view: 'workbench' },
  { id: 'page-workbench-qr', category: 'page', titleEn: 'QR Code & UPI Payload Safety Inspector', titleHi: 'QR कोड और UPI पेलोड सुरक्षा निरीक्षक', keywords: 'qr upi pay refund trap javascript link payload inspect', snippetEn: 'Inspect decoded QR payment or redirect payloads before opening', snippetHi: 'खोलने से पहले QR/UPI लिंक की जाँच करें', view: 'workbench' },
  { id: 'page-workbench-ir', category: 'page', titleEn: 'Incident Response Playbooks & Recovery Checklists', titleHi: 'घटना प्रतिक्रिया एवं रिकवरी चेकलिस्ट', keywords: 'hacked account stolen phone otp loss apk installed api key leak recovery playbook', snippetEn: 'Step-by-step emergency checklists for 6 real cyber incidents', snippetHi: '6 साइबर आपात स्थितियों के चरणबद्ध रिकवरी कदम', view: 'workbench' },
  { id: 'page-report', category: 'page', titleEn: 'Smart Scam Detection & Reporting Center', titleHi: 'स्मार्ट ठगी पहचान और रिपोर्टिंग केंद्र', keywords: 'sanchar saathi chakshu 1930 cybercrime complaint draft phone number report', snippetEn: 'Analyze suspicious incidents & prepare official complaint drafts', snippetHi: 'संदिग्ध घटनाएँ जाँचें और आधिकारिक शिकायत ड्राफ्ट बनाएँ', view: 'report' },
  { id: 'page-global', category: 'page', titleEn: 'Global Cybersecurity Awareness Center', titleHi: 'ग्लोबल साइबर सुरक्षा जागरूकता केंद्र', keywords: 'international dpdp gdpr ccpa reporting world ai fraud', snippetEn: 'Global safety guides and regional reporting agencies', snippetHi: 'अंतर्राष्ट्रीय सुरक्षा गाइड और क्षेत्रीय रिपोर्टिंग पोर्टल', view: 'global' },
  { id: 'page-solutions', category: 'page', titleEn: 'Enterprise Solutions, Architecture & Editions', titleHi: 'समाधान, आर्किटेक्चर एवं संस्करण', keywords: 'enterprise business startup developer pricing plans saas architecture roadmap threat intelligence', snippetEn: 'Solutions for businesses, startups, developers & individuals, 4-layer architecture and transparent pricing', snippetHi: 'व्यवसाय, स्टार्टअप, डेवलपर व व्यक्तियों के लिए समाधान और पारदर्शी संस्करण', view: 'solutions' },
  { id: 'page-certs', category: 'page', titleEn: 'Certificates & Help', titleHi: 'प्रमाण पत्र और सहायता', keywords: 'pdf download csai verify completion 80', snippetEn: 'Independent local PDF completion certificates', snippetHi: 'स्वतंत्र स्थानीय PDF पूर्णता प्रमाण पत्र', view: 'certificates' },
  { id: 'page-privacy', category: 'page', titleEn: 'Privacy Center & Limitations', titleHi: 'गोपनीयता केंद्र एवं सीमाएँ', keywords: 'localStorage clear reset data delete honest', snippetEn: 'What stays local and how to clear data', snippetHi: 'डेटा संग्रह और एक क्लिक में डेटा हटाने के नियम', view: 'privacy' },
  { id: 'page-tutor', category: 'page', titleEn: 'Cyber Tutor (Offline Knowledge Base)', titleHi: 'साइबर ट्यूटर', keywords: 'ask question beginner help guidance quiz', snippetEn: 'Curated bilingual Q&A and study recommendations', snippetHi: 'सत्यापित ऑफ़लाइन प्रश्नोत्तर और मार्गदर्शन', view: 'tutor' },
];

export function buildSearchIndex(): SearchDocument[] {
  const docs: SearchDocument[] = [...TOOL_DOCS, ...PAGE_DOCS];

  for (const c of COURSES) {
    docs.push({
      id: `course-${c.id}`,
      category: 'course',
      titleEn: c.title.en,
      titleHi: c.title.hi,
      keywords: `${c.category} ${c.difficulty} ${c.description.en} ${c.description.hi}`,
      snippetEn: c.description.en,
      snippetHi: c.description.hi,
      view: 'academy',
    });
    for (const l of c.lessons) {
      docs.push({
        id: `lesson-${l.id}`,
        category: 'lesson',
        titleEn: l.title.en,
        titleHi: l.title.hi,
        keywords: `${c.title.en} ${l.summary.en} ${l.summary.hi}`,
        snippetEn: `${c.title.en} · ${l.summary.en}`,
        snippetHi: `${c.title.hi} · ${l.summary.hi}`,
        view: 'academy',
      });
    }
  }

  for (const s of INDIAN_SCAM_CATEGORIES) {
    docs.push({
      id: `scam-${s.id}`,
      category: 'scam',
      titleEn: s.title.en,
      titleHi: s.title.hi,
      keywords: `${s.summary.en} ${s.summary.hi} 1930 cybercrime`,
      snippetEn: s.summary.en,
      snippetHi: s.summary.hi,
      view: 'scams',
    });
  }

  for (const lab of LAB_SCENARIOS) {
    docs.push({
      id: `lab-${lab.id}`,
      category: 'lab',
      titleEn: lab.title.en,
      titleHi: lab.title.hi,
      keywords: `${lab.difficulty} ${lab.description.en} practice simulation`,
      snippetEn: lab.description.en,
      snippetHi: lab.description.hi,
      view: 'labs',
    });
  }

  for (const rm of CAREER_ROADMAPS) {
    docs.push({
      id: `career-${rm.id}`,
      category: 'career',
      titleEn: rm.title.en,
      titleHi: rm.title.hi,
      keywords: `${rm.summary.en} ${rm.skills.map((k) => k.en).join(' ')} job roadmap`,
      snippetEn: rm.summary.en,
      snippetHi: rm.summary.hi,
      view: 'careers',
    });
  }

  for (const g of GLOSSARY_ITEMS) {
    docs.push({
      id: `glossary-${g.term}`,
      category: 'glossary',
      titleEn: g.term,
      titleHi: g.term,
      keywords: `${g.definition.en} ${g.definition.hi} ${g.category}`,
      snippetEn: g.definition.en,
      snippetHi: g.definition.hi,
      view: 'hub',
    });
  }

  for (const a of ARTICLES) {
    docs.push({
      id: `guide-${a.id}`,
      category: 'guide',
      titleEn: a.title.en,
      titleHi: a.title.hi,
      keywords: `${a.excerpt.en} ${a.excerpt.hi} article guide`,
      snippetEn: a.excerpt.en,
      snippetHi: a.excerpt.hi,
      view: 'articles',
    });
  }

  FAQ_ITEMS.forEach((f, idx) => {
    docs.push({
      id: `faq-${idx}`,
      category: 'faq',
      titleEn: f.q.en,
      titleHi: f.q.hi,
      keywords: `${f.a.en} ${f.a.hi} help question`,
      snippetEn: f.a.en,
      snippetHi: f.a.hi,
      view: 'faq',
    });
  });

  return docs;
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 2) return 3;
  const dp: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 0; j <= b.length; j += 1) dp[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
}

export function searchPlatform(
  docs: SearchDocument[],
  rawQuery: string,
  category: SearchCategory,
  language: Language,
  limit = 20
): SearchResult[] {
  const q = rawQuery.trim().toLowerCase();
  const filtered = category === 'all' ? docs : docs.filter((d) => d.category === category);

  if (!q) {
    return filtered.slice(0, limit).map((d) => ({ ...d, score: 1 }));
  }

  const tokens = q.split(/\s+/).filter(Boolean);
  const scored: SearchResult[] = [];

  for (const d of filtered) {
    const primaryTitle = (language === 'hi' ? d.titleHi : d.titleEn).toLowerCase();
    const otherTitle = (language === 'hi' ? d.titleEn : d.titleHi).toLowerCase();
    const haystack = `${primaryTitle} ${otherTitle} ${d.keywords} ${d.snippetEn} ${d.snippetHi}`.toLowerCase();
    const titleWords = `${primaryTitle} ${otherTitle}`.split(/[\s\-/,()]+/).filter(Boolean);

    let score = 0;
    if (primaryTitle.includes(q)) score += 60;
    if (otherTitle.includes(q)) score += 45;
    if (haystack.includes(q)) score += 25;

    for (const t of tokens) {
      if (primaryTitle.includes(t)) score += 18;
      else if (haystack.includes(t)) score += 8;
      else if (t.length >= 4) {
        // Typo tolerance: allow edit distance <= 2 against words in titles/keywords
        const nearTitle = titleWords.some((w) => levenshtein(t, w) <= (t.length <= 5 ? 1 : 2));
        if (nearTitle) score += 12;
      }
    }

    if (score > 0) {
      scored.push({ ...d, score });
    }
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}

export const SEARCH_SUGGESTIONS: string[] = [
  'Phishing',
  'UPI QR',
  '1930',
  'Password',
  'Sanchar Saathi',
  'Digital Arrest',
  'Deepfake',
  'SOC Analyst',
  'Certificate',
];
