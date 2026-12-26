import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Code2,
  Cpu,
  Layers,
  Link2,
  Lock,
  MailWarning,
  PhoneCall,
  Radar,
  Rocket,
  ShieldAlert,
  ShieldCheck,
  Users,
  Wrench,
} from 'lucide-react';
import {
  ARCHITECTURE_LAYERS,
  AUDIENCE_SOLUTIONS,
  PLATFORM_CAPABILITIES,
  PRICING_PLANS,
  TRUST_COMMITMENTS,
  type AudienceId,
} from '../data/enterpriseContent';
import { Hero3DVisual } from './Hero3DVisual';
import { SUPPORTED_LANGUAGES } from '../lib/i18n';
import type { AppView, Language, ToolId } from '../types';

interface HomeViewProps {
  language: Language;
  locale: string;
  completedLessonsCount: number;
  totalLessonsCount: number;
  onNavigate: (view: AppView) => void;
  onOpenTool: (toolId: ToolId) => void;
}

const CAPABILITY_ICONS: Record<string, typeof Radar> = {
  'threat-intel': Radar,
  'phishing-detection': MailWarning,
  'url-risk': Link2,
  'privacy-first': Lock,
  'ai-protection': Cpu,
  'config-ir': ShieldAlert,
};

const AUDIENCE_ICONS: Record<AudienceId, typeof Building2> = {
  businesses: Building2,
  startups: Rocket,
  developers: Code2,
  individuals: Users,
};

export function HomeView({
  language,
  locale,
  completedLessonsCount,
  totalLessonsCount,
  onNavigate,
  onOpenTool,
}: HomeViewProps) {
  const hi = language === 'hi';
  const [selectedAudience, setSelectedAudience] = useState<AudienceId>('businesses');

  const activeAudience =
    AUDIENCE_SOLUTIONS.find((a) => a.id === selectedAudience) ?? AUDIENCE_SOLUTIONS[0];

  const handleOpenTarget = (view: AppView, tool?: ToolId) => {
    if (tool) {
      onOpenTool(tool);
    } else {
      onNavigate(view);
    }
  };

  const featuredTools: { id: ToolId; title: string; desc: string }[] = [
    {
      id: 'url',
      title: hi ? 'URL सुरक्षा एवं होमोग्राफ जाँच' : 'URL Risk & Homograph Inspector',
      desc: hi
        ? 'मिश्रित लिपि डोमेन, Punycode, असामान्य पोर्ट, @ भ्रम और IP होस्ट के संकेत देखें।'
        : 'Flag mixed-script homographs, Punycode, unusual ports, @ tricks, IP literals, and shorteners.',
    },
    {
      id: 'phishing',
      title: hi ? 'फ़िशिंग संदेश डिटेक्टर (लाइव)' : 'Live Phishing Message Detector',
      desc: hi
        ? 'टाइप करते समय OTP माँग, KYC धमकी और डिजिटल अरेस्ट पैटर्न स्थानीय रूप से पकड़ें।'
        : 'Spot urgency, OTP harvesting, KYC scares, and digital arrest coercion offline as you type.',
    },
    {
      id: 'password',
      title: hi ? 'पासवर्ड शक्ति एवं एन्ट्रॉपी जाँच' : 'Password Entropy Analyzer',
      desc: hi
        ? 'बिना किसी सर्वर पर भेजे या सहेजे अपनी पासफ़्रेज़ की अनुमानित मज़बूती देखें।'
        : 'Estimate entropy and weak-pattern exposure strictly in memory—never logged or transmitted.',
    },
    {
      id: 'privacy-checkup',
      title: hi ? 'गोपनीयता एवं खाता सुरक्षा ऑडिट' : 'Privacy & Account Checkup',
      desc: hi
        ? '2FA, ऐप अनुमतियों, डिवाइस लॉक और बैकअप की व्यक्तिगत या टीम चेकलिस्ट पूरी करें।'
        : 'Run through practical 2FA, app permission, device hardening, and backup readiness controls.',
    },
  ];

  // Keep locale referenced cleanly so localized props remain wired
  const isRtlAware = locale === 'ar' || locale === 'ur' || locale === 'he';

  return (
    <div className="animate-view-enter">
      {/* Enterprise Hero Section (2-column balanced split) */}
      <section className="mx-auto max-w-6xl px-4 pt-12 pb-10 sm:px-6 lg:pt-16">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="font-mono-code text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-cyan-400">
              {hi ? 'CyberShield AI · गोपनीयता-प्रथम सुरक्षा प्लेटफ़ॉर्म' : 'CyberShield AI · Privacy-First Security Platform'}
            </p>
            <h1 className="mt-3 text-balance text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-slate-50">
              {hi
                ? 'एकीकृत डिजिटल सुरक्षा। हर स्तर पर पारदर्शी।'
                : 'Practical Cyber Defense. Engineered for Privacy.'}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {hi
                ? 'व्यवसायों, स्टार्टअप, डेवलपर्स और व्यक्तिगत उपयोगकर्ताओं के लिए ब्राउज़र-आधारित सुरक्षा कार्यशाला—URL जोखिम विश्लेषण, फ़िशिंग पहचान, HTTP हेडर व SPF/DMARC ऑडिट, SHA-256 फ़ाइल जाँच और संरचित घटना प्रतिक्रिया प्लेबुक।'
                : 'A browser-local security workbench and training platform built for businesses, startups, developers, and individuals—combining URL risk analysis, phishing triage, Web Crypto file hashing, config auditing, and incident response playbooks.'}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={() => onNavigate('workbench')}
                className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-md bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700 sm:w-auto dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300"
              >
                {hi ? 'कार्यशाला खोलें' : 'Open Workbench'}
                <ArrowRight className={`h-4 w-4 ${isRtlAware ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('solutions')}
                className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 sm:w-auto dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                {hi ? 'आर्किटेक्चर व प्लान' : 'Architecture & Plans'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('academy')}
                className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-md border border-sky-300 bg-sky-50 px-4 py-2.5 text-sm font-semibold text-sky-900 transition-colors hover:bg-sky-100 sm:w-auto dark:border-cyan-800 dark:bg-cyan-950/40 dark:text-cyan-200 dark:hover:bg-cyan-900/50"
              >
                {completedLessonsCount > 0
                  ? `${hi ? 'अकादमी' : 'Academy'} (${completedLessonsCount}/${totalLessonsCount})`
                  : hi ? 'अकादमी' : 'Academy'}
              </button>
            </div>
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
              {hi
                ? 'शून्य डेटा अपलोड · कोई खाता अनिवार्य नहीं · कोई नकली प्रमाणन या विज्ञापन नहीं'
                : 'Zero data upload · No mandatory sign-up · No fake certifications, ads, or tracking'}
            </p>
          </div>

          <div className="lg:col-span-6">
            <Hero3DVisual
              language={language}
              coursesCount={16}
              toolsCount={8}
              scamGuidesCount={10}
            />
          </div>
        </div>

        {/* Verifiable Trust Strip (no fake logos, no fake compliance badges) */}
        <div className="mt-10 grid grid-cols-2 gap-4 border-t border-b border-slate-200 py-6 sm:grid-cols-3 lg:grid-cols-5 dark:border-slate-800">
          {TRUST_COMMITMENTS.map((item) => (
            <div key={item.id}>
              <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                {item.title[language]}
              </p>
              <p className="mt-1 text-xs leading-snug text-slate-600 dark:text-slate-400">
                {item.detail[language]}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Core Security Capabilities */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-mono-code text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-cyan-400">
              {hi ? 'मुख्य सुरक्षा क्षमताएँ' : 'Core Security Capabilities'}
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
              {hi
                ? 'खतरा पहचान से लेकर घटना प्रतिक्रिया तक एकीकृत टूलकिट'
                : 'Defense-in-depth utilities built for immediate verification'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('solutions')}
            className="text-sm font-semibold text-sky-700 hover:underline dark:text-cyan-400"
          >
            {hi ? 'लाइव बनाम रोडमैप मैट्रिक्स देखें →' : 'View Live vs. Roadmap matrix →'}
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {PLATFORM_CAPABILITIES.map((cap) => {
            const Icon = CAPABILITY_ICONS[cap.id] ?? ShieldCheck;
            return (
              <div
                key={cap.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-sky-400 dark:border-slate-800 dark:bg-[#111A26] dark:hover:border-cyan-500/60"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-sky-700 dark:bg-slate-900 dark:text-cyan-400">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span
                      className={`font-mono-code text-[11px] font-semibold ${
                        cap.availability === 'live'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-sky-700 dark:text-cyan-400'
                      }`}
                    >
                      {cap.availability === 'live' ? (hi ? 'लाइव' : 'LIVE') : hi ? 'हाइब्रिड' : 'HYBRID'}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-slate-50">
                    {cap.title[language]}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {cap.subtitle[language]}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {cap.description[language]}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenTarget(cap.targetView, cap.targetTool)}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:underline dark:text-cyan-400"
                >
                  {cap.actionLabel[language]}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Built for Businesses, Startups, Developers & Individuals */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="border-t border-slate-200 pt-12 dark:border-slate-800">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="font-mono-code text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-cyan-400">
                {hi ? 'प्रत्येक वर्ग के लिए डिज़ाइन किया गया' : 'Solutions by Audience'}
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
                {hi
                  ? 'व्यवसाय, स्टार्टअप, डेवलपर्स और व्यक्तिगत उपयोगकर्ता'
                  : 'Built for businesses, startups, developers, and individuals'}
              </h2>
            </div>
            <div role="tablist" aria-label={hi ? 'उपयोगकर्ता वर्ग चुनें' : 'Select audience'} className="flex flex-wrap gap-1.5">
              {AUDIENCE_SOLUTIONS.map((aud) => {
                const Icon = AUDIENCE_ICONS[aud.id];
                const active = aud.id === selectedAudience;
                return (
                  <button
                    key={aud.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedAudience(aud.id)}
                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-sky-600 bg-sky-600 text-white dark:border-cyan-400 dark:bg-cyan-400 dark:text-slate-950'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {aud.label[language]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-8 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:grid-cols-12 dark:border-slate-800 dark:bg-[#111A26]">
            <div className="lg:col-span-6">
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-50">
                {activeAudience.headline[language]}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {activeAudience.summary[language]}
              </p>
              <button
                type="button"
                onClick={() => handleOpenTarget(activeAudience.targetView, activeAudience.targetTool)}
                className="mt-6 inline-flex items-center gap-2 rounded-md bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700 dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300"
              >
                {activeAudience.recommendedAction[language]}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col justify-center lg:col-span-6">
              <ul className="space-y-3">
                {activeAudience.priorities.map((p) => (
                  <li key={p.en} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <span>{p[language]}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Privacy-First Tools */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-slate-200 pt-12 dark:border-slate-800">
          <div>
            <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              <Wrench className="h-5 w-5 text-sky-600 dark:text-cyan-400" aria-hidden="true" />
              {hi ? 'गोपनीयता-प्रथम सुरक्षा टूल' : 'Privacy-first browser toolkit'}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              {hi
                ? 'सभी टूल शैक्षिक व रक्षात्मक नियमों के साथ सीधे आपके ब्राउज़र में चलते हैं—ये किसी एंटीवायरस या पूर्ण मैलवेयर सैंडबॉक्स का स्थान नहीं लेते।'
                : 'All eight checkers execute locally inside your browser. Built for practical red-flag triage—not a replacement for endpoint antivirus or live malware sandboxing.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('workbench')}
              className="text-sm font-medium text-slate-600 hover:text-sky-700 hover:underline dark:text-slate-300 dark:hover:text-cyan-400"
            >
              {hi ? 'सुरक्षा कार्यशाला (फ़ाइल, हेडर, QR, IR)' : 'Security Workbench (Files, Headers, QR, IR)'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tools')}
              className="text-sm font-semibold text-sky-700 hover:underline dark:text-cyan-400"
            >
              {hi ? 'सभी 8 टूल देखें' : 'View all 8 tools'}
            </button>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          {featuredTools.map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => onOpenTool(tool.id)}
              className="group flex flex-col items-start rounded-xl border border-slate-200 bg-white p-6 text-left transition-colors hover:border-sky-500 dark:border-slate-800 dark:bg-[#111A26] dark:hover:border-cyan-400"
            >
              <span className="text-base font-semibold text-slate-900 group-hover:text-sky-700 dark:text-slate-100 dark:group-hover:text-cyan-400">
                {tool.title}
              </span>
              <span className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{tool.desc}</span>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-cyan-400">
                {hi ? 'टूल खोलें' : 'Launch tool'}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Product Architecture Snapshot */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="border-t border-slate-200 pt-12 dark:border-slate-800">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="font-mono-code text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-cyan-400">
                {hi ? 'उत्पाद आर्किटेक्चर' : 'Product Architecture'}
              </p>
              <h2 className="mt-2 flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                <Layers className="h-5 w-5 text-sky-600 dark:text-cyan-400" aria-hidden="true" />
                {hi ? 'शून्य-अपलोड कोर और विस्तार योग्य बैकएंड सीमा' : 'Zero-upload core with opt-in enterprise extensions'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('solutions')}
              className="text-sm font-semibold text-sky-700 hover:underline dark:text-cyan-400"
            >
              {hi ? 'पूर्ण आर्किटेक्चर देखें →' : 'Full architecture & matrix →'}
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ARCHITECTURE_LAYERS.map((layer) => (
              <div
                key={layer.id}
                className={`rounded-xl border p-5 ${
                  layer.scope === 'optional'
                    ? 'border-dashed border-slate-300 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-900/40'
                    : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111A26]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-code text-xs font-bold text-slate-400 dark:text-slate-500">
                    {layer.layerNumber}
                  </span>
                  <span
                    className={`font-mono-code text-[11px] font-semibold ${
                      layer.scope === 'live'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {layer.scope === 'live' ? (hi ? 'सक्रिय' : 'LIVE') : hi ? 'वैकल्पिक' : 'ROADMAP'}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-slate-50">
                  {layer.name[language]}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {layer.description[language]}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Transparent Editions & Pricing Preview */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="border-t border-slate-200 pt-12 dark:border-slate-800">
          <div className="max-w-2xl">
            <p className="font-mono-code text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-cyan-400">
              {hi ? 'संस्करण एवं मूल्य' : 'Editions & Pricing'}
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
              {hi ? 'समुदाय के लिए हमेशा निःशुल्क। संगठनों के लिए स्पष्ट दायरा।' : 'Free for everyone today. Transparent scope for teams.'}
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {PRICING_PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`flex flex-col justify-between rounded-xl border p-6 ${
                  plan.featured
                    ? 'border-sky-500 bg-white dark:border-cyan-500/70 dark:bg-[#111A26]'
                    : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111A26]'
                }`}
              >
                <div>
                  <p className="font-mono-code text-xs font-semibold text-sky-700 dark:text-cyan-400">
                    {plan.statusLabel[language]}
                  </p>
                  <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-slate-50">
                    {plan.name[language]}
                  </h3>
                  <p className="mt-3 font-mono-code text-2xl font-bold text-slate-900 dark:text-slate-50">
                    {plan.priceDisplay[language]}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {plan.billingNote[language]}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {plan.description[language]}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(plan.targetView)}
                  className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold transition-colors ${
                    plan.id === 'community'
                      ? 'bg-sky-600 text-white hover:bg-sky-700 dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300'
                      : 'border border-slate-300 bg-slate-50 text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {plan.ctaLabel[language]}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Academy & Official Scam Reporting Split */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 items-stretch gap-8 md:grid-cols-2">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111A26]">
            <div className="aspect-[4/3] w-full overflow-hidden bg-slate-900">
              <img
                src="/src/assets/images/academy_learning_1798278637463.jpg"
                alt={hi ? 'संरचित डिजिटल सुरक्षा पाठ्यक्रम का चित्रण' : 'Isometric illustration of structured cybersecurity learning layers'}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-6">
              <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-50">
                <BookOpen className="h-5 w-5 text-sky-600 dark:text-cyan-400" aria-hidden="true" />
                {hi ? 'CyberShield अकादमी और प्रमाण पत्र' : 'CyberShield Academy & Certificates'}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {hi
                  ? `16 चरणबद्ध कोर्स (${totalLessonsCount} पाठ) और ${SUPPORTED_LANGUAGES.length}-भाषा रजिस्ट्री के साथ अपनी गति से सीखें। अंतिम मूल्यांकन में 80% अंक लाकर स्थानीय PDF प्रमाण पत्र डाउनलोड करें।`
                  : `Complete 16 structured courses (${totalLessonsCount} lessons) supported by a ${SUPPORTED_LANGUAGES.length}-language registry. Pass final assessments at 80% or higher to download an independent PDF certificate.`}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('academy')}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:underline dark:text-cyan-400"
              >
                {hi ? 'कोर्स देखें' : 'Browse courses'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111A26]">
            <div className="aspect-[4/3] w-full overflow-hidden bg-slate-900">
              <img
                src="/src/assets/images/scam_awareness_1798278636495.jpg"
                alt={hi ? 'संदिग्ध संदेशों की जाँच दर्शाता आवर्धक लेंस का चित्रण' : 'Editorial illustration of magnifying glass inspecting a digital message card'}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-6">
              <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-50">
                <PhoneCall className="h-5 w-5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                {hi ? 'त्वरित साइबर घटना एवं ठगी सहायता' : 'Official Incident Escalation (India)'}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {hi
                  ? 'ऑनलाइन वित्तीय धोखाधड़ी की स्थिति में तुरंत अपने बैंक से संपर्क करें, राष्ट्रीय साइबर क्राइम हेल्पलाइन 1930 पर कॉल करें और cybercrime.gov.in पर आधिकारिक शिकायत दर्ज करें।'
                  : 'For active financial fraud in India, contact your bank immediately, dial National Helpline 1930, and prepare your editable complaint draft for official submission at cybercrime.gov.in.'}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-4 text-sm font-semibold">
                <button
                  type="button"
                  onClick={() => onNavigate('report')}
                  className="text-sky-700 underline underline-offset-4 hover:text-sky-800 dark:text-cyan-400"
                >
                  {hi ? 'रिपोर्टिंग केंद्र खोलें' : 'Open Report Center'}
                </button>
                <span className="text-slate-400" aria-hidden="true">·</span>
                <a
                  href="https://cybercrime.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-800 underline underline-offset-4 hover:text-sky-700 dark:text-slate-200 dark:hover:text-cyan-400"
                >
                  cybercrime.gov.in
                </a>
                <span className="text-slate-400" aria-hidden="true">·</span>
                <span className="font-mono-code text-slate-900 dark:text-slate-100">1930</span>
              </div>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {hi
                  ? 'CyberShield AI आपकी ओर से कोई शिकायत सबमिट नहीं करता।'
                  : 'CyberShield AI prepares drafts locally and never submits complaints on your behalf.'}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
