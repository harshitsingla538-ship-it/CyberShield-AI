import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Layers,
  Rocket,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  ARCHITECTURE_LAYERS,
  AUDIENCE_SOLUTIONS,
  PLATFORM_CAPABILITIES,
  PRICING_PLANS,
  TRUST_COMMITMENTS,
  type AudienceId,
} from '../data/enterpriseContent';
import { MiniCyberCore3D } from './MiniCyberCore3D';
import { ScrollRevealSection, Tilt3DCard } from './MotionPrimitives';
import type { AppView, Language, ToolId } from '../types';

interface SolutionsViewProps {
  language: Language;
  onNavigate: (view: AppView) => void;
  onOpenTool: (toolId: ToolId) => void;
}

const AUDIENCE_ICONS: Record<AudienceId, typeof Building2> = {
  businesses: Building2,
  startups: Rocket,
  developers: Code2,
  individuals: Users,
};

export function SolutionsView({ language, onNavigate, onOpenTool }: SolutionsViewProps) {
  const hi = language === 'hi';
  const [selectedAudience, setSelectedAudience] = useState<AudienceId>('businesses');
  const [copiedBrief, setCopiedBrief] = useState(false);

  const activeAudience =
    AUDIENCE_SOLUTIONS.find((a) => a.id === selectedAudience) ?? AUDIENCE_SOLUTIONS[0];

  const handleOpenTarget = (view: AppView, tool?: ToolId) => {
    if (tool) {
      onOpenTool(tool);
    } else {
      onNavigate(view);
    }
  };

  const handleCopyBrief = async () => {
    const brief = [
      'CyberShield AI — Self-Hosted / Enterprise Architecture Inquiry Brief',
      'Organization / Team Name: [Enter name]',
      'Team Size & Primary Audience: [Businesses / Startups / Developers / School]',
      'Deployment Preference: [Static Self-Hosted Portal / Backend + Threat-Intel Adapters]',
      'Desired Capabilities: [Awareness Training / Config Auditors / IR Playbooks / SSO / Threat Feeds]',
      'Note: Prepared locally in CyberShield AI. Share through your own verified contact channel.',
    ].join('\n');
    try {
      await navigator.clipboard.writeText(brief);
      setCopiedBrief(true);
      setTimeout(() => setCopiedBrief(false), 2500);
    } catch {
      setCopiedBrief(false);
    }
  };

  return (
    <div className="animate-view-enter mx-auto max-w-6xl px-4 py-12 sm:px-6">
      {/* Header with 3D 4-Layer Architecture Prism Stack */}
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="cs-kicker">
            {hi ? 'प्लेटफ़ॉर्म आर्किटेक्चर एवं संस्करण' : 'Platform architecture & editions'}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
            {hi
              ? 'हर टीम के लिए पारदर्शी, गोपनीयता-प्रथम सुरक्षा आर्किटेक्चर'
              : 'Transparent, privacy-first security architecture built to scale'}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {hi
              ? 'जानें कि कौन-सी सुरक्षा क्षमताएँ अभी आपके ब्राउज़र में लाइव चलती हैं और कौन-सी एंटरप्राइज़ क्षमताएँ वैकल्पिक सेल्फ़-होस्टेड बैकएंड के साथ जोड़ी जा सकती हैं—बिना किसी नकली प्रमाणन या झूठे दावे के।'
              : 'Review exactly which security capabilities execute live inside the browser today and how optional self-hosted backend integrations extend the platform for organizations—without fake certifications or inflated claims.'}
          </p>
        </div>
        <div className="cs-core-frame h-[220px] w-full sm:h-[250px] lg:col-span-5">
          <MiniCyberCore3D
            variant="stack"
            className="h-full w-full"
            label={hi ? '3D चार-स्तरीय सुरक्षा आर्किटेक्चर' : '3D Four-layer Architecture Stack'}
          />
        </div>
      </div>

      {/* Audience Selector Tabs */}
      <section className="cs-hairline-divider mt-12 pt-10">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          {hi ? 'उपयोगकर्ता वर्ग के अनुसार समाधान' : 'Solutions by audience'}
        </h2>
        <div
          role="tablist"
          aria-label={hi ? 'समाधान श्रेणी चुनें' : 'Select solution audience'}
          className="mt-5 flex flex-wrap gap-2"
        >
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
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-md border px-4 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? 'border-sky-600 bg-sky-600 text-white dark:border-cyan-400 dark:bg-cyan-400 dark:text-slate-950'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {aud.label[language]}
              </button>
            );
          })}
        </div>

        <div className="cs-hairline-card mt-6 grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-12">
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
              className="cs-btn-primary mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold"
            >
              {activeAudience.recommendedAction[language]}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {hi ? 'मुख्य प्राथमिकताएँ (लाइव उपलब्ध)' : 'Key priorities available today'}
            </p>
            <ul className="mt-4 space-y-3">
              {activeAudience.priorities.map((p) => (
                <li key={p.en} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span>{p[language]}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Capability Availability Matrix */}
      <section className="cs-hairline-divider mt-14 pt-10">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {hi ? 'क्षमता स्थिति मैट्रिक्स (लाइव बनाम रोडमैप)' : 'Capability matrix: Live vs. Roadmap'}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {hi
              ? 'प्रत्येक मुख्य सुरक्षा मॉड्यूल की वास्तविक निष्पादन स्थिति।'
              : 'Honest execution status for every core security pillar in the platform.'}
          </p>
        </div>

        <div className="cs-hairline-card mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-slate-50/80 text-xs text-slate-600 dark:border-slate-800/80 dark:bg-slate-900/60 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3.5 font-semibold">{hi ? 'क्षमता' : 'Capability'}</th>
                <th className="px-5 py-3.5 font-semibold">{hi ? 'वर्तमान स्थिति' : 'Current Execution'}</th>
                <th className="px-5 py-3.5 font-semibold">{hi ? 'मुख्य विशेषताएँ' : 'Highlights'}</th>
                <th className="px-5 py-3.5 font-semibold text-right">{hi ? 'कार्रवाई' : 'Action'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {PLATFORM_CAPABILITIES.map((cap) => (
                <tr key={cap.id} className="align-top">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">{cap.title[language]}</p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{cap.subtitle[language]}</p>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`font-mono-code text-xs font-semibold ${
                        cap.availability === 'live'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-sky-700 dark:text-cyan-400'
                      }`}
                    >
                      {cap.availabilityLabel[language]}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-600 dark:text-slate-300">
                    {cap.highlights[0][language]}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleOpenTarget(cap.targetView, cap.targetTool)}
                      className="whitespace-nowrap text-xs font-semibold text-sky-700 hover:underline dark:text-cyan-400"
                    >
                      {cap.actionLabel[language]}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4-Layer Product Architecture */}
      <section className="cs-hairline-divider mt-14 pt-10">
        <ScrollRevealSection staggerChildren>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                <Layers className="h-5 w-5 text-sky-600 dark:text-cyan-400" aria-hidden="true" />
                {hi ? '4-स्तरीय उत्पाद आर्किटेक्चर' : 'Four-layer product architecture'}
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                {hi
                  ? 'क्लाइंट-साइड गोपनीयता और वैकल्पिक एंटरप्राइज़ बैकएंड विस्तार के बीच स्वच्छ सीमा।'
                  : 'Clear boundary between zero-upload client execution and opt-in enterprise backend extensions.'}
              </p>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {ARCHITECTURE_LAYERS.map((layer) => (
              <div key={layer.id} data-reveal-item className="h-full">
                {layer.scope === 'optional' ? (
                  <div className="flex h-full flex-col justify-between rounded-xl border border-dashed border-slate-300/90 bg-slate-50/70 p-5 dark:border-slate-700/80 dark:bg-slate-900/35">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-code text-xs font-medium tabular-nums text-slate-400 dark:text-slate-500">
                          Layer {layer.layerNumber}
                        </span>
                        <span className="text-xs font-medium text-amber-700 dark:text-amber-400">
                          {layer.scopeLabel[language]}
                        </span>
                      </div>
                      <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-slate-50">
                        {layer.name[language]}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {layer.description[language]}
                      </p>
                    </div>
                    <ul className="mt-4 space-y-1.5 border-t border-slate-200/80 pt-3 text-xs text-slate-700 dark:border-slate-800/80 dark:text-slate-300">
                      {layer.components.map((c) => (
                        <li key={c.en} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-cyan-400" aria-hidden="true" />
                          <span>{c[language]}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <Tilt3DCard className="flex h-full flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-code text-xs font-medium tabular-nums text-slate-400 dark:text-slate-500">
                          Layer {layer.layerNumber}
                        </span>
                        <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                          {layer.scopeLabel[language]}
                        </span>
                      </div>
                      <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-slate-50">
                        {layer.name[language]}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {layer.description[language]}
                      </p>
                    </div>
                    <ul className="mt-4 space-y-1.5 border-t border-slate-200/80 pt-3 text-xs text-slate-700 dark:border-slate-800/80 dark:text-slate-300">
                      {layer.components.map((c) => (
                        <li key={c.en} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-cyan-400" aria-hidden="true" />
                          <span>{c[language]}</span>
                        </li>
                      ))}
                    </ul>
                  </Tilt3DCard>
                )}
              </div>
            ))}
          </div>
        </ScrollRevealSection>
      </section>

      {/* Transparent Editions & Pricing */}
      <section className="cs-hairline-divider mt-14 pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {hi ? 'संस्करण एवं पारदर्शी मूल्य संरचना' : 'Editions & transparent pricing'}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {hi
                ? 'वर्तमान में पूरा प्लेटफ़ॉर्म सभी के लिए ₹0 में निःशुल्क है। कोई ऑनलाइन भुगतान या छिपी सदस्यता नहीं है।'
                : 'Every live feature in CyberShield AI is free at ₹0 today. Team and Enterprise tiers document self-hosted deployment scope—no fake checkout or hidden subscriptions.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyBrief}
            className="cs-btn-secondary inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold"
          >
            {copiedBrief ? <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
            {copiedBrief
              ? hi ? 'पूछताछ ड्राफ्ट कॉपी हुआ' : 'Inquiry brief copied'
              : hi ? 'एंटरप्राइज़ पूछताछ ड्राफ्ट कॉपी करें' : 'Copy deployment inquiry brief'}
          </button>
        </div>

        <ScrollRevealSection staggerChildren>
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {PRICING_PLANS.map((plan) => (
              <div key={plan.id} data-reveal-item className="h-full">
                <Tilt3DCard featured={plan.featured} className="flex h-full flex-col justify-between p-6">
                  <div>
                    <p className="font-mono-code text-xs font-semibold text-sky-700 dark:text-cyan-400">
                      {plan.statusLabel[language]}
                    </p>
                    <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-slate-50">
                      {plan.name[language]}
                    </h3>
                    <p className="mt-3 font-mono-code text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                      {plan.priceDisplay[language]}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {plan.billingNote[language]}
                    </p>
                    <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {plan.description[language]}
                    </p>
                    <ul className="mt-5 space-y-2.5 border-t border-slate-200 pt-5 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-200">
                      {plan.features.map((feat) => (
                        <li key={feat.en} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                          <span>{feat[language]}</span>
                        </li>
                      ))}
                    </ul>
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
                </Tilt3DCard>
              </div>
            ))}
          </div>
        </ScrollRevealSection>
      </section>

      {/* Verifiable Trust Commitments */}
      <section className="cs-hairline-divider mt-14 pt-10">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-50">
          <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          {hi ? 'सत्यापित इंजीनियरिंग एवं गोपनीयता प्रतिबद्धताएँ' : 'Verifiable engineering & privacy commitments'}
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {TRUST_COMMITMENTS.map((item) => (
            <div key={item.id} className="cs-hairline-card p-4">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{item.title[language]}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{item.detail[language]}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
