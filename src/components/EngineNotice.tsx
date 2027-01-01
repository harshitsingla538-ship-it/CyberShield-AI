import { BookOpen, Cpu, Globe, ShieldCheck } from 'lucide-react';
import type { Language } from '../types';

export type EngineMode = 'rule-based' | 'educational' | 'browser-signal' | 'local-math';

interface EngineNoticeProps {
  mode: EngineMode;
  language: Language;
  detailEn?: string;
  detailHi?: string;
}

const MODE_COPY: Record<
  EngineMode,
  {
    labelEn: string;
    labelHi: string;
    defaultEn: string;
    defaultHi: string;
    Icon: typeof Cpu;
  }
> = {
  'rule-based': {
    labelEn: 'Rule-Based Local Check · Not Generative AI',
    labelHi: 'नियम-आधारित स्थानीय जाँच · जनरेटिव AI नहीं',
    defaultEn:
      'Results are produced deterministically on your device using transparent defensive rules—not an AI model or live threat database.',
    defaultHi:
      'परिणाम आपके डिवाइस पर पारदर्शी रक्षात्मक नियमों से बनते हैं—यहाँ कोई AI मॉडल या लाइव डेटाबेस नहीं जुड़ा है।',
    Icon: ShieldCheck,
  },
  educational: {
    labelEn: 'Curated Educational Guidance · Offline Library',
    labelHi: 'सत्यापित शैक्षिक मार्गदर्शन · ऑफ़लाइन ज्ञानकोश',
    defaultEn:
      'Content comes from a human-curated offline safety library—not generated dynamically by an AI chatbot.',
    defaultHi:
      'यह जानकारी मानव-समीक्षित ऑफ़लाइन सुरक्षा ज्ञानकोश से आती है—किसी AI चैटबॉट से नहीं।',
    Icon: BookOpen,
  },
  'browser-signal': {
    labelEn: 'Direct Browser Signal · Local Only',
    labelHi: 'प्रत्यक्ष ब्राउज़र संकेत · केवल स्थानीय',
    defaultEn:
      'Shows only standard properties your browser exposes to this page. Nothing is sent to a remote server.',
    defaultHi:
      'यहाँ केवल वे मानक संकेत दिखते हैं जो आपका ब्राउज़र इस पेज को दिखाता है। कुछ भी बाहर नहीं भेजा जाता।',
    Icon: Globe,
  },
  'local-math': {
    labelEn: 'In-Memory Mathematical Estimate · Zero Storage',
    labelHi: 'केवल मेमोरी में गणितीय अनुमान · शून्य संग्रहण',
    defaultEn:
      'Entropy and pattern checks run locally inside RAM. Entered values are never transmitted, logged, or saved.',
    defaultHi:
      'एन्ट्रॉपी और पैटर्न जाँच केवल RAM में चलती है। दर्ज पासवर्ड कभी भेजा, लॉग या सहेजा नहीं जाता।',
    Icon: Cpu,
  },
};

export function EngineNotice({ mode, language, detailEn, detailHi }: EngineNoticeProps) {
  const hi = language === 'hi';
  const cfg = MODE_COPY[mode];
  const Icon = cfg.Icon;

  return (
    <div
      role="note"
      className="mt-4 flex items-start gap-2.5 rounded-lg border border-slate-200/80 bg-slate-100/65 px-4 py-3 text-xs leading-relaxed text-slate-600 dark:border-slate-800/80 dark:bg-slate-900/55 dark:text-slate-300"
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-cyan-400" aria-hidden="true" />
      <div>
        <span className="font-semibold text-slate-900 dark:text-slate-100">
          {hi ? cfg.labelHi : cfg.labelEn}
        </span>
        <span className="mx-1.5 text-slate-400" aria-hidden="true">
          ·
        </span>
        <span>{hi ? detailHi ?? cfg.defaultHi : detailEn ?? cfg.defaultEn}</span>
      </div>
    </div>
  );
}
