import { ExternalLink, Globe, ShieldCheck } from 'lucide-react';
import { REGIONAL_RESOURCES } from '../lib/i18n';
import { getSafeExternalHref } from '../lib/safeUrl';
import type { AppView, Language, RegionCode } from '../types';

interface GlobalAwarenessViewProps {
  language: Language;
  region: RegionCode;
  onChangeRegion: (region: RegionCode) => void;
  onNavigate: (view: AppView) => void;
}

const GLOBAL_TOPICS = [
  {
    enTitle: 'AI-Generated Fraud Awareness',
    hiTitle: 'AI-जनित धोखाधड़ी जागरूकता',
    enBody:
      'Synthetic voice notes, deepfake video calls, and polished AI-written phishing messages remove old grammar red flags. Always verify identity through an independent callback or family safe-word.',
    hiBody:
      'नकली आवाज़, डीपफेक वीडियो कॉल और सटीक AI-लिखित फ़िशिंग संदेश पुरानी भाषागत गलतियों को छिपा सकते हैं। हमेशा अलग कॉल या परिवार के गुप्त शब्द से पुष्टि करें।',
  },
  {
    enTitle: 'Safe Social Media Practices',
    hiTitle: 'सुरक्षित सोशल मीडिया आदतें',
    enBody:
      'Limit public visibility of birthdates, phone numbers, school names, and live travel locations. Enable app-based 2FA or passkeys and review active logged-in devices regularly.',
    hiBody:
      'जन्मतिथि, फ़ोन नंबर, स्कूल/कॉलेज और यात्रा स्थान की सार्वजनिक पहुँच सीमित रखें। 2FA या पासकी चालू करें और लॉग-इन डिवाइस नियमित जाँचें।',
  },
  {
    enTitle: 'Common Cross-Border Online Scams',
    hiTitle: 'वैश्विक ऑनलाइन ठगी के प्रकार',
    enBody:
      'Task/job scams, fake crypto or trading groups, romance/pig-butchering schemes, QR payment traps, and fake tech-support popups follow the same pressure tactics worldwide.',
    hiBody:
      'टास्क/जॉब ठगी, नकली निवेश ग्रुप, QR भुगतान जाल और नकली टेक-सपोर्ट पॉपअप दुनिया भर में एक ही मानसिक दबाव (डर और जल्दबाज़ी) का उपयोग करते हैं।',
  },
  {
    enTitle: 'Responsible AI & Digital Ethics',
    hiTitle: 'ज़िम्मेदार AI और डिजिटल नैतिकता',
    enBody:
      'Never paste passwords, OTPs, private medical records, or confidential work files into public AI tools. Verify critical legal, financial, or security advice against official sources.',
    hiBody:
      'सार्वजनिक AI टूल में कभी पासवर्ड, OTP, निजी दस्तावेज़ या गोपनीय जानकारी न डालें। किसी भी महत्वपूर्ण सुरक्षा सलाह की आधिकारिक स्रोत से पुष्टि करें।',
  },
];

export function GlobalAwarenessView({
  language,
  region,
  onChangeRegion,
  onNavigate,
}: GlobalAwarenessViewProps) {
  const hi = language === 'hi';

  return (
    <div className="animate-view-enter mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <h1 className="flex items-center gap-2.5 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            <Globe className="h-7 w-7 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            {hi ? 'ग्लोबल साइबर सुरक्षा जागरूकता केंद्र' : 'Global Cybersecurity Awareness Center'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {hi
              ? 'शैक्षिक संसाधन सूचना: यह अनुभाग स्थिर शैक्षिक मार्गदर्शन प्रदान करता है, लाइव थ्रेट-इंटेलिजेंस या ब्रेकिंग न्यूज़ फ़ीड नहीं।'
              : 'Educational resource notice: this center provides curated international awareness guidance rather than live breaking alerts or real-time threat-intelligence feeds.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('report')}
          className="rounded-md bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950"
        >
          {hi ? 'ठगी रिपोर्टिंग केंद्र खोलें' : 'Open Scam Reporting Center'}
        </button>
      </div>

      {/* Global awareness themes */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        {GLOBAL_TOPICS.map((t) => (
          <article
            key={t.enTitle}
            className="cs-glass-card rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]"
          >
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              {hi ? t.hiTitle : t.enTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {hi ? t.hiBody : t.enBody}
            </p>
          </article>
        ))}
      </div>

      {/* Official Regional Reporting & Privacy Law Directory */}
      <section className="mt-10">
        <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          {hi ? 'क्षेत्रीय आधिकारिक रिपोर्टिंग और गोपनीयता निर्देशिका' : 'Official Regional Reporting & Privacy Directory'}
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          {hi
            ? 'हर देश की रिपोर्टिंग प्रक्रिया अलग होती है। किसी भी संवेदनशील जानकारी को जमा करने से पहले आधिकारिक सरकारी डोमेन अवश्य जाँचें।'
            : 'Reporting procedures vary by jurisdiction. Select your preferred region to highlight its verified official agency and applicable privacy framework.'}
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {REGIONAL_RESOURCES.map((item) => {
            const isSelected = region === item.region;
            return (
              <div
                key={item.region}
                className={`rounded-xl border p-5 transition-colors ${
                  isSelected
                    ? 'border-sky-600 bg-sky-50/70 dark:border-sky-400 dark:bg-sky-950/35'
                    : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111A26]'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">{item.label}</h3>
                  <button
                    type="button"
                    onClick={() => onChangeRegion(item.region)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                      isSelected
                        ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
                        : 'border border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {isSelected ? (hi ? 'चयनित' : 'Active') : hi ? 'चुनें' : 'Set region'}
                  </button>
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-200">{item.agency}</p>
                {item.helpline && (
                  <p className="mt-1 font-mono-code text-xs text-amber-700 dark:text-amber-300">
                    Helpline: {item.helpline}
                  </p>
                )}
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">{item.note}</p>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  <strong>{hi ? 'गोपनीयता ढाँचा: ' : 'Privacy framework: '}</strong>
                  {item.privacyLaw}
                </p>
                {(() => {
                  const safeHref = getSafeExternalHref(item.portalUrl);
                  return safeHref ? (
                    <a
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-sky-700 underline underline-offset-4 dark:text-sky-400"
                    >
                      {item.portalUrl}
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ) : null;
                })()}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
