import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { analyzeUrl, type UrlAnalysisResult } from '../lib/urlAnalyzer';
import {
  analyzePhishingMessage,
  type MessageChannel,
  type PhishingAnalysisResult,
} from '../lib/phishingAnalyzer';
import { analyzePassword, generateSafeSamplePassphrase } from '../lib/passwordAnalyzer';
import { EngineNotice } from './EngineNotice';
import { MiniCyberCore3D } from './MiniCyberCore3D';
import {
  DEEPFAKE_CLUES,
  PRIVACY_CHECKLIST,
  SCAM_EXPLAINER_SCENARIOS,
  WEBSITE_CHECKLIST,
} from '../data/scamsAndLabs';
import type { Language, ToolId } from '../types';

interface ToolsViewProps {
  language: Language;
  activeTool: ToolId;
  onSelectTool: (tool: ToolId) => void;
  privacyChecklistDone: string[];
  onTogglePrivacyItem: (id: string) => void;
  websiteChecklistDone: string[];
  onToggleWebsiteItem: (id: string) => void;
}

const TOOL_TABS: { id: ToolId; en: string; hi: string }[] = [
  { id: 'url', en: 'URL Checker', hi: 'URL जाँच' },
  { id: 'phishing', en: 'Phishing Detector', hi: 'फ़िशिंग जाँच' },
  { id: 'password', en: 'Password Strength', hi: 'पासवर्ड शक्ति' },
  { id: 'website', en: 'Website Guide', hi: 'वेबसाइट गाइड' },
  { id: 'privacy-checkup', en: 'Privacy Checkup', hi: 'गोपनीयता चेकअप' },
  { id: 'browser', en: 'Browser Check', hi: 'ब्राउज़र जाँच' },
  { id: 'deepfake', en: 'Deepfake Guide', hi: 'डीपफेक जागरूकता' },
  { id: 'scam-explainer', en: 'Scam Explainer', hi: 'ठगी व्याख्या' },
];

export function ToolsView({
  language,
  activeTool,
  onSelectTool,
  privacyChecklistDone,
  onTogglePrivacyItem,
  websiteChecklistDone,
  onToggleWebsiteItem,
}: ToolsViewProps) {
  const hi = language === 'hi';

  // Tool 1: URL checker state (kept strictly in React memory)
  const [urlInput, setUrlInput] = useState('');
  const [urlResult, setUrlResult] = useState<UrlAnalysisResult | null>(null);
  const [defangedCopied, setDefangedCopied] = useState(false);

  // Tool 2: Phishing detector state (never saved to localStorage)
  const [msgInput, setMsgInput] = useState('');
  const [msgChannel, setMsgChannel] = useState<MessageChannel>('general');
  const [msgResult, setMsgResult] = useState<PhishingAnalysisResult | null>(null);

  // Optional live local heuristic evaluation as the user types (zero network calls)
  const [liveCheck, setLiveCheck] = useState(true);

  // Tool 3: Password strength state (never saved, logged, or sent)
  const [pwInput, setPwInput] = useState('');
  const [pwVisible, setPwVisible] = useState(false);
  const [pwNotice, setPwNotice] = useState('');
  const pwResult = useMemo(() => analyzePassword(pwInput), [pwInput]);

  // Tool 8: Scam explainer scenario
  const [selectedScenarioId, setSelectedScenarioId] = useState(SCAM_EXPLAINER_SCENARIOS[0].id);

  // Tool 6: Real browser-exposed checks only (honest client signals)
  const browserChecks = useMemo(() => {
    if (typeof window === 'undefined') return [];
    const nav = window.navigator;
    const isHttps = window.location.protocol === 'https:' || window.location.hostname === 'localhost';
    const dnt = nav.doNotTrack === '1' || (nav as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
    const cookiesEnabled = nav.cookieEnabled;
    const notificationState =
      typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';
    const online = nav.onLine;
    return [
      {
        label: hi ? 'कनेक्शन एन्क्रिप्शन (HTTPS)' : 'Connection Encryption (HTTPS)',
        status: isHttps ? (hi ? 'सुरक्षित / लोकलहोस्ट' : 'Encrypted / Localhost') : (hi ? 'HTTP (असुरक्षित)' : 'HTTP (Unencrypted)'),
        ok: isHttps,
        note: hi
          ? 'यह जाँच केवल वर्तमान पृष्ठ के कनेक्शन की स्थिति बताती है।'
          : 'Reflects only the protocol of this current page.',
      },
      {
        label: hi ? 'ब्राउज़र कुकीज़ उपलब्धता' : 'Browser Cookies Enabled',
        status: cookiesEnabled ? (hi ? 'चालू' : 'Enabled') : (hi ? 'बंद' : 'Disabled'),
        ok: true,
        note: hi
          ? 'CyberShield AI ट्रैकिंग कुकीज़ का उपयोग नहीं करता।'
          : 'CyberShield AI does not set tracking cookies.',
      },
      {
        label: hi ? 'डू नॉट ट्रैक / GPC संकेत' : 'Do Not Track / Global Privacy Control',
        status: dnt ? (hi ? 'चालू' : 'Enabled') : (hi ? 'बंद / सेट नहीं' : 'Off / Not set'),
        ok: dnt,
        note: hi
          ? 'गोपनीयता के लिए ब्राउज़र सेटिंग में GPC चालू करना उपयोगी है।'
          : 'Enabling GPC in browser settings signals privacy preference to websites.',
      },
      {
        label: hi ? 'सूचना (Notification) अनुमति' : 'Notification Permission (This Site)',
        status: notificationState,
        ok: notificationState !== 'granted',
        note: hi
          ? 'अनजान वेबसाइटों को नोटिफिकेशन अनुमति देने से फ़िशिंग पॉपअप आ सकते हैं।'
          : 'Be cautious granting notification permission to unfamiliar websites.',
      },
      {
        label: hi ? 'नेटवर्क स्थिति' : 'Network Status',
        status: online ? (hi ? 'ऑनलाइन' : 'Online') : (hi ? 'ऑफ़लाइन' : 'Offline'),
        ok: true,
        note: hi
          ? 'यहाँ के सभी ऑफ़लाइन टूल बिना इंटरनेट के भी काम करते हैं।'
          : 'All client-side checkers here continue to function offline.',
      },
    ];
  }, [hi]);

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDefangedCopied(false);
    setUrlResult(analyzeUrl(urlInput));
  };

  const handleMsgSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMsgResult(analyzePhishingMessage(msgInput, msgChannel));
  };

  const handleCopyDefanged = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setDefangedCopied(true);
      setTimeout(() => setDefangedCopied(false), 1800);
    } catch {
      setDefangedCopied(false);
    }
  };

  const handleInspectEmbeddedUrl = (rawUrl: string) => {
    const clean = rawUrl.startsWith('www.') ? `https://${rawUrl}` : rawUrl;
    setUrlInput(clean);
    setUrlResult(analyzeUrl(clean));
    setDefangedCopied(false);
    onSelectTool('url');
  };

  const privacyDoneCount = PRIVACY_CHECKLIST.filter((i) => privacyChecklistDone.includes(i.id)).length;
  const websiteDoneCount = WEBSITE_CHECKLIST.filter((i) => websiteChecklistDone.includes(i.id)).length;

  const activeScenario =
    SCAM_EXPLAINER_SCENARIOS.find((s) => s.id === selectedScenarioId) ?? SCAM_EXPLAINER_SCENARIOS[0];

  return (
    <div className="animate-view-enter mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <p className="cs-kicker">
            {hi ? 'गोपनीयता-प्रथम जांच उपकरण' : 'Local browser inspection suite'}
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {hi ? 'साइबर सुरक्षा टूल' : 'Cybersecurity Tools'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {hi
              ? 'ये सभी जाँच टूल पूरी तरह आपके ब्राउज़र के भीतर चलते हैं। आपका कोई भी पासवर्ड, लिंक या संदेश किसी सर्वर पर नहीं भेजा जाता।'
              : 'All eight tools execute strictly inside your browser for privacy. Passwords and pasted messages are never transmitted or saved.'}
          </p>
        </div>
        <div className="cs-core-frame h-[156px] w-full sm:h-[176px] lg:col-span-4">
          <MiniCyberCore3D
            variant="scanner"
            className="h-full w-full"
            label={hi ? '3D जांच स्कैनर' : '3D Inspection Scanner'}
          />
        </div>
      </div>

      {/* Interactive Tool Selector Tabs */}
      <div
        role="tablist"
        aria-label={hi ? 'सुरक्षा टूल चुनें' : 'Select cybersecurity tool'}
        className="mt-6 flex flex-wrap gap-1.5 border-b border-slate-200 pb-4 dark:border-slate-800"
      >
        {TOOL_TABS.map((tab) => {
          const active = activeTool === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectTool(tab.id)}
              className={`min-h-[40px] whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {tab[language]}
            </button>
          );
        })}
      </div>

      {/* Active Tool Panel */}
      <div className="mt-8">
        {activeTool === 'url' && (
          <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#111A26]">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
              {hi ? 'URL सुरक्षा जाँच (ऑफ़लाइन संरचनात्मक विश्लेषण)' : 'URL Safety Checker (Offline Heuristic Check)'}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {hi
                ? 'किसी वेबसाइट के लिंक की संरचना जाँचें—जैसे नकली ब्रांड नाम, असुरक्षित HTTP, @ चिह्न या छोटा (shortened) लिंक।'
                : 'Inspect link structure for lookalike brands, unencrypted HTTP, @ tricks, IP hosts, shorteners, and executable downloads.'}
            </p>

            <EngineNotice mode="rule-based" language={language} />

            <form onSubmit={handleUrlSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="url-check-input" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                  {hi ? 'जाँचने के लिए लिंक (URL) दर्ज करें' : 'Enter a link (URL) to inspect'}
                </label>
                <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                  <input
                    id="url-check-input"
                    type="text"
                    maxLength={2048}
                    autoComplete="off"
                    spellCheck={false}
                    value={urlInput}
                    onChange={(e) => {
                      const next = e.target.value;
                      setUrlInput(next);
                      setDefangedCopied(false);
                      if (liveCheck) {
                        setUrlResult(next.trim() ? analyzeUrl(next) : null);
                      }
                    }}
                    placeholder="https://example.com"
                    className="font-mono-code w-full rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                  <button
                    type="submit"
                    className="whitespace-nowrap shrink-0 rounded-md bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                  >
                    {hi ? 'लिंक जाँचें' : 'Inspect URL'}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
                  <span>{hi ? 'काल्पनिक उदाहरण आज़माएँ:' : 'Try fictional examples:'}</span>
                  <button
                    type="button"
                    onClick={() => {
                      const ex = 'http://sbi-kyc-verify.alert-demo.xyz/update.apk';
                      setUrlInput(ex);
                      setUrlResult(analyzeUrl(ex));
                    }}
                    className="underline hover:text-sky-600 dark:hover:text-sky-400"
                  >
                    {hi ? 'संदिग्ध KYC उदाहरण' : 'Suspicious KYC sample'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const ex = 'https://cybercrime.gov.in/';
                      setUrlInput(ex);
                      setUrlResult(analyzeUrl(ex));
                    }}
                    className="underline hover:text-sky-600 dark:hover:text-sky-400"
                  >
                    {hi ? 'आधिकारिक पोर्टल उदाहरण' : 'Official portal sample'}
                  </button>
                  {urlInput && (
                    <button
                      type="button"
                      onClick={() => {
                        setUrlInput('');
                        setUrlResult(null);
                      }}
                      className="underline hover:text-slate-900 dark:hover:text-slate-100"
                    >
                      {hi ? 'साफ़ करें' : 'Clear'}
                    </button>
                  )}
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <input
                    type="checkbox"
                    checked={liveCheck}
                    onChange={(e) => {
                      const enabled = e.target.checked;
                      setLiveCheck(enabled);
                      if (enabled && urlInput.trim()) {
                        setUrlResult(analyzeUrl(urlInput));
                      }
                    }}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                  />
                  <span>{hi ? 'टाइप करते समय लाइव स्थानीय जाँच' : 'Live local check as you type'}</span>
                </label>
              </div>
            </form>

            {urlResult && (
              <div
                role="status"
                aria-live="polite"
                className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-900/70"
              >
                {urlResult.riskLevel === 'invalid' ? (
                  <div className="flex items-start gap-3 text-amber-800 dark:text-amber-300">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                    <div>
                      <p className="font-semibold">{hi ? urlResult.errorHi : urlResult.errorEn}</p>
                      <p className="mt-1 text-sm">{hi ? urlResult.recommendationHi : urlResult.recommendationEn}</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        {urlResult.riskLevel === 'high' ? (
                          <ShieldAlert className="h-5 w-5 text-red-600 dark:text-red-400" aria-hidden="true" />
                        ) : urlResult.riskLevel === 'caution' ? (
                          <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                        ) : (
                          <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                        )}
                        <span className="text-base font-bold text-slate-900 dark:text-slate-50">
                          {urlResult.riskLevel === 'high'
                            ? hi ? 'उच्च जोखिम संकेत' : 'High Risk Indicators'
                            : urlResult.riskLevel === 'caution'
                            ? hi ? 'सावधानी आवश्यक' : 'Caution Recommended'
                            : hi ? 'कोई स्पष्ट संरचनात्मक खतरा नहीं' : 'No Obvious Structural Red Flags'}
                        </span>
                      </div>
                      <span className="font-mono-code text-xs text-slate-600 dark:text-slate-400">
                        {hi ? 'जोखिम संकेतक:' : 'Heuristic score:'} {urlResult.riskScore}/100 ·{' '}
                        {hi ? 'विश्वास:' : 'Confidence:'}{' '}
                        {urlResult.confidence === 'high'
                          ? hi ? 'उच्च' : 'High'
                          : urlResult.confidence === 'medium'
                          ? hi ? 'मध्यम' : 'Medium'
                          : hi ? 'कम' : 'Low'}
                      </span>
                    </div>

                    {/* URL Anatomy breakdown */}
                    {urlResult.anatomy && (
                      <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-md border border-slate-200 bg-white p-3.5 text-xs sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-950/70">
                        <div>
                          <p className="text-slate-500 dark:text-slate-400">{hi ? 'प्रोटोकॉल' : 'Protocol'}</p>
                          <p className="mt-0.5 font-mono-code font-semibold text-slate-900 dark:text-slate-100">
                            {urlResult.anatomy.protocol}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500 dark:text-slate-400">{hi ? 'सबडोमेन (उपसर्ग)' : 'Subdomain'}</p>
                          <p className="mt-0.5 truncate font-mono-code font-medium text-slate-700 dark:text-slate-300">
                            {urlResult.anatomy.subdomain || '—'}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500 dark:text-slate-400">{hi ? 'असली मुख्य डोमेन' : 'Registered Domain'}</p>
                          <p className="mt-0.5 truncate font-mono-code font-bold text-sky-700 dark:text-cyan-400">
                            {urlResult.anatomy.registeredDomain}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500 dark:text-slate-400">{hi ? 'पथ / पोर्ट' : 'Path / Port'}</p>
                          <p className="mt-0.5 truncate font-mono-code text-slate-700 dark:text-slate-300">
                            {urlResult.anatomy.path}
                            {urlResult.anatomy.port ? ` :${urlResult.anatomy.port}` : ''}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Defanged safe copy box */}
                    {urlResult.defangedUrl && (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-950/60">
                        <span className="truncate font-mono-code text-slate-700 dark:text-slate-300">
                          {hi ? 'सुरक्षित रूप (Defanged): ' : 'Safe non-clickable form: '}
                          {urlResult.defangedUrl}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleCopyDefanged(urlResult.defangedUrl)}
                          className="inline-flex shrink-0 items-center gap-1 rounded border border-slate-300 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          {defangedCopied ? <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" /> : <Copy className="h-3 w-3" aria-hidden="true" />}
                          {defangedCopied ? (hi ? 'कॉपी हुआ' : 'Copied') : hi ? 'सुरक्षित कॉपी' : 'Copy Safe'}
                        </button>
                      </div>
                    )}

                    <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {hi ? urlResult.recommendationHi : urlResult.recommendationEn}
                    </p>

                    {urlResult.signals.length > 0 && (
                      <ul className="mt-4 space-y-2.5 border-t border-slate-200 pt-4 dark:border-slate-700">
                        {urlResult.signals.map((sig) => (
                          <li key={sig.id} className="text-sm">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="font-semibold text-slate-900 dark:text-slate-100">
                                {sig.severity === 'danger' ? '▲ ' : sig.severity === 'warning' ? '! ' : '· '}
                                {hi ? sig.titleHi : sig.titleEn}
                              </p>
                              <span className="font-mono-code text-[11px] text-slate-500 dark:text-slate-400">
                                +{sig.points}
                              </span>
                            </div>
                            <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                              {hi ? sig.detailHi : sig.detailEn}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}

                    {(hi ? urlResult.whatToDoHi : urlResult.whatToDoEn).length > 0 && (
                      <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-700">
                        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {hi ? 'आपको अब क्या करना चाहिए:' : 'What you should do next:'}
                        </p>
                        <ol className="mt-1.5 list-decimal space-y-1 ps-5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                          {(hi ? urlResult.whatToDoHi : urlResult.whatToDoEn).map((step) => (
                            <li key={step}>{step}</li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            <p className="mt-5 flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {hi
                ? 'सीमा सूचना: यह टूल लाइव मैलवेयर डेटाबेस या वेबसाइट की वास्तविक सामग्री स्कैन नहीं करता। यह केवल ऑफ़लाइन संरचनात्मक संकेत बताता है।'
                : 'Limitation: This tool runs offline structural heuristics only—it does not query live threat intelligence or scan website files for malware.'}
            </p>
          </section>
        )}

        {activeTool === 'phishing' && (
          <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#111A26]">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
              {hi ? 'फ़िशिंग संदेश जाँच (शून्य-संग्रहण)' : 'Phishing Message Detector (Zero Storage)'}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {hi
                ? 'कोई संदिग्ध SMS, WhatsApp संदेश या ईमेल यहाँ पेस्ट करें। यह कभी अपलोड या सहेजा नहीं जाता।'
                : 'Paste a suspicious SMS, WhatsApp text, or email to inspect common scam triggers locally. Nothing is ever uploaded or saved.'}
            </p>

            <EngineNotice mode="rule-based" language={language} />

            <form onSubmit={handleMsgSubmit} className="mt-6 space-y-4">
              {/* Channel selector */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {hi ? 'संदेश का माध्यम:' : 'Message source:'}
                </span>
                {(
                  [
                    { id: 'general', en: 'Any / General', hi: 'कोई भी' },
                    { id: 'sms', en: 'SMS', hi: 'SMS' },
                    { id: 'whatsapp', en: 'WhatsApp', hi: 'WhatsApp' },
                    { id: 'email', en: 'Email', hi: 'ईमेल' },
                  ] as const
                ).map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    aria-pressed={msgChannel === ch.id}
                    onClick={() => {
                      setMsgChannel(ch.id);
                      if (liveCheck && msgInput.trim()) {
                        setMsgResult(analyzePhishingMessage(msgInput, ch.id));
                      }
                    }}
                    className={`min-h-[34px] rounded-md border px-3 text-xs font-semibold transition-colors ${
                      msgChannel === ch.id
                        ? 'border-sky-600 bg-sky-600 text-white dark:border-cyan-400 dark:bg-cyan-400 dark:text-slate-950'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {ch[language]}
                  </button>
                ))}
              </div>

              <div>
                <label htmlFor="phishing-input" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                  {hi ? 'संदिग्ध संदेश का टेक्स्ट' : 'Suspicious message text'}
                </label>
                <textarea
                  id="phishing-input"
                  rows={5}
                  maxLength={8000}
                  value={msgInput}
                  onChange={(e) => {
                    const next = e.target.value;
                    setMsgInput(next);
                    if (liveCheck) {
                      setMsgResult(next.trim() ? analyzePhishingMessage(next, msgChannel) : null);
                    }
                  }}
                  placeholder={
                    hi
                      ? 'उदाहरण: प्रिय ग्राहक, आपका KYC आज बंद हो जाएगा, तुरंत लिंक खोलें...'
                      : 'Example: Dear customer, your bank KYC expires today. Share OTP or click...'
                  }
                  className="mt-2 w-full rounded-md border border-slate-300 bg-white p-3.5 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    className="rounded-md bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                  >
                    {hi ? 'संदेश का विश्लेषण करें' : 'Analyze Message'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const sample =
                        'URGENT: Dear customer, your bank account KYC is suspended today. Share your OTP immediately or install AnyDesk via bit.ly/demo-kyc to avoid blocking.';
                      setMsgInput(sample);
                      setMsgResult(analyzePhishingMessage(sample, msgChannel));
                    }}
                    className="text-xs font-medium text-slate-600 underline hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400"
                  >
                    {hi ? 'काल्पनिक ठगी उदाहरण भरें' : 'Load fictional scam sample'}
                  </button>
                  {msgInput && (
                    <button
                      type="button"
                      onClick={() => {
                        setMsgInput('');
                        setMsgResult(null);
                      }}
                      className="text-xs font-medium text-slate-600 underline hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                    >
                      {hi ? 'टेक्स्ट हटाएँ' : 'Clear text'}
                    </button>
                  )}
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <input
                    type="checkbox"
                    checked={liveCheck}
                    onChange={(e) => {
                      const enabled = e.target.checked;
                      setLiveCheck(enabled);
                      if (enabled && msgInput.trim()) {
                        setMsgResult(analyzePhishingMessage(msgInput, msgChannel));
                      }
                    }}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                  />
                  <span>{hi ? 'टाइप करते समय लाइव स्थानीय जाँच' : 'Live local check as you type'}</span>
                </label>
              </div>
            </form>

            {msgResult && (
              <div
                role="status"
                aria-live="polite"
                className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-900/70"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold text-slate-900 dark:text-slate-50">
                    {msgResult.riskLevel === 'empty'
                      ? hi ? 'कृपया पहले संदेश पेस्ट करें' : 'Paste a message to analyze'
                      : msgResult.riskLevel === 'high'
                      ? hi ? '▲ उच्च ठगी जोखिम संकेत' : '▲ High Scam Indicator Match'
                      : msgResult.riskLevel === 'suspicious'
                      ? hi ? '! संदिग्ध संकेत मिले' : '! Suspicious Indicators Found'
                      : hi ? '✓ कोई प्रमुख नियम मिलान नहीं' : '✓ No Strong Pattern Match'}
                  </p>
                  {msgResult.riskLevel !== 'empty' && (
                    <span className="font-mono-code text-xs text-slate-600 dark:text-slate-400">
                      {msgResult.score}/100
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                  {hi ? msgResult.summaryHi : msgResult.summaryEn}
                </p>

                {msgResult.matches.length > 0 && (
                  <ul className="mt-4 space-y-3 border-t border-slate-200 pt-4 dark:border-slate-700">
                    {msgResult.matches.map((m) => (
                      <li key={m.id} className="text-sm">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                          {hi ? m.categoryHi : m.categoryEn}{' '}
                          <span className="font-mono-code text-xs font-normal text-slate-500 dark:text-slate-400">
                            (“{m.matchedText}”)
                          </span>
                        </p>
                        <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                          {hi ? m.explanationHi : m.explanationEn}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}

                {msgResult.urlFindings.length > 0 && (
                  <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 dark:border-slate-700">
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {hi ? 'संदेश में पाए गए लिंक (सुरक्षित रूप में):' : 'Links detected inside message (defanged):'}
                    </p>
                    {msgResult.urlFindings.map((uf) => (
                      <div
                        key={uf.rawUrl}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-950/70"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-mono-code font-semibold text-slate-900 dark:text-slate-100">
                            {uf.defangedUrl}
                          </p>
                          <p className="mt-0.5 text-slate-600 dark:text-slate-400">
                            {hi ? uf.topReasonHi : uf.topReasonEn} ({uf.riskScore}/100)
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleInspectEmbeddedUrl(uf.rawUrl)}
                          className="shrink-0 rounded border border-sky-600 px-2.5 py-1 text-[11px] font-semibold text-sky-700 hover:bg-sky-50 dark:border-cyan-400 dark:text-cyan-400 dark:hover:bg-cyan-950/40"
                        >
                          {hi ? 'URL जाँचें →' : 'Inspect URL →'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {(hi ? msgResult.nextStepsHi : msgResult.nextStepsEn).length > 0 && (
                  <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-700">
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {hi ? 'सुझाए गए अगले कदम:' : 'Recommended next steps:'}
                    </p>
                    <ul className="mt-2 list-disc space-y-1 ps-5 text-sm text-slate-700 dark:text-slate-300">
                      {(hi ? msgResult.nextStepsHi : msgResult.nextStepsEn).map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {activeTool === 'password' && (
          <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#111A26]">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
              {hi ? 'पासवर्ड शक्ति जाँच (केवल मेमोरी में)' : 'Password Strength Checker (In-Memory Only)'}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {hi
                ? 'आपका पासवर्ड कभी भी भेजा, लॉग या सहेजा नहीं जाता। फिर भी सुरक्षा अभ्यास के लिए एक काल्पनिक पासफ़्रेज़ आज़माना सबसे अच्छा है।'
                : 'Nothing typed here is ever transmitted, logged, or stored. For best hygiene, test made-up examples rather than your real banking password.'}
            </p>

            <EngineNotice mode="local-math" language={language} />

            <div className="mt-6 max-w-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="pw-check-input" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                  {hi ? 'उदाहरण पासवर्ड या पासफ़्रेज़ लिखें' : 'Type a sample password or passphrase'}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    try {
                      setPwInput(generateSafeSamplePassphrase(4));
                      setPwVisible(true);
                      setPwNotice(
                        hi
                          ? 'यह उदाहरण Web Crypto द्वारा केवल मेमोरी में बनाया गया है।'
                          : 'Generated locally in memory via Web Crypto CSPRNG.'
                      );
                    } catch {
                      setPwNotice(hi ? 'इस ब्राउज़र में सुरक्षित रैंडम उपलब्ध नहीं।' : 'Secure random unavailable.');
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <KeyRound className="h-3.5 w-3.5 text-sky-600 dark:text-cyan-400" aria-hidden="true" />
                  {hi ? 'सुरक्षित उदाहरण बनाएँ' : 'Generate Sample Passphrase'}
                </button>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <input
                  id="pw-check-input"
                  type={pwVisible ? 'text' : 'password'}
                  maxLength={128}
                  autoComplete="new-password"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  data-lpignore="true"
                  data-1p-ignore="true"
                  value={pwInput}
                  onChange={(e) => {
                    setPwInput(e.target.value);
                    if (pwNotice) setPwNotice('');
                  }}
                  placeholder={hi ? 'जैसे: Mango-River-Cloud-47!' : 'e.g. River-Mango-Bicycle-47!'}
                  className="font-mono-code w-full rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => setPwVisible((v) => !v)}
                  aria-label={pwVisible ? (hi ? 'पासवर्ड छुपाएँ' : 'Hide password') : (hi ? 'पासवर्ड दिखाएँ' : 'Show password')}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {pwVisible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
              {pwNotice && (
                <p className="mt-1.5 text-xs text-sky-700 dark:text-cyan-400">{pwNotice}</p>
              )}

              {/* Strength meter */}
              <div className="mt-5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-700 dark:text-slate-200">
                    {hi ? 'अनुमानित स्तर: ' : 'Estimated strength: '}
                    {pwResult.level === 'empty'
                      ? '—'
                      : pwResult.level === 'very-strong'
                      ? hi ? 'बहुत मज़बूत' : 'Very Strong'
                      : pwResult.level === 'strong'
                      ? hi ? 'मज़बूत' : 'Strong'
                      : pwResult.level === 'fair'
                      ? hi ? 'सामान्य' : 'Fair'
                      : hi ? 'कमज़ोर' : 'Weak'}
                  </span>
                  <span className="font-mono-code text-slate-600 dark:text-slate-400">
                    {pwResult.entropyBits} bits · {pwResult.length} {hi ? 'अक्षर' : 'chars'}
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className={`h-full transition-all duration-200 ${
                      pwResult.level === 'very-strong'
                        ? 'bg-emerald-500'
                        : pwResult.level === 'strong'
                        ? 'bg-sky-500'
                        : pwResult.level === 'fair'
                        ? 'bg-amber-500'
                        : 'bg-red-500'
                    }`}
                    style={{ width: `${pwResult.score}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                  {hi ? 'ऑफ़लाइन अनुमानित टूटने का समय: ' : 'Conservative offline guess estimate: '}
                  <strong className="text-slate-900 dark:text-slate-100">
                    {hi ? pwResult.crackTimeHi : pwResult.crackTimeEn}
                  </strong>
                </p>
              </div>

              <ul className="mt-5 space-y-2 text-sm">
                {pwResult.checklist.map((item) => (
                  <li key={item.id} className="flex items-center gap-2">
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${
                        item.passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-600'
                      }`}
                      aria-hidden="true"
                    />
                    <span className={item.passed ? 'text-slate-900 dark:text-slate-100' : 'text-slate-500 dark:text-slate-400'}>
                      {hi ? item.labelHi : item.labelEn}
                    </span>
                  </li>
                ))}
              </ul>

              {(hi ? pwResult.warningsHi : pwResult.warningsEn).length > 0 && (
                <div className="mt-4 rounded-md border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
                  {(hi ? pwResult.warningsHi : pwResult.warningsEn).map((w) => (
                    <p key={w}>{w}</p>
                  ))}
                </div>
              )}

              <p className="mt-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {hi ? pwResult.guidanceHi : pwResult.guidanceEn}
              </p>

              {pwInput && (
                <button
                  type="button"
                  onClick={() => {
                    setPwInput('');
                    setPwNotice('');
                  }}
                  className="mt-3 text-xs font-medium text-slate-600 underline hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                >
                  {hi ? 'मेमोरी से तुरंत साफ़ करें' : 'Clear from memory now'}
                </button>
              )}
            </div>
          </section>
        )}

        {activeTool === 'website' && (
          <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#111A26]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
                {hi ? 'वेबसाइट सुरक्षा जाँच मार्गदर्शिका' : 'Website Safety Guide'}
              </h2>
              <span className="font-mono-code text-xs text-slate-600 dark:text-slate-400">
                {websiteDoneCount}/{WEBSITE_CHECKLIST.length} {hi ? 'पूर्ण' : 'checked'}
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {hi
                ? 'किसी नई वेबसाइट पर भुगतान या लॉगिन करने से पहले इन छह बातों की पुष्टि करें।'
                : 'Walk through these six practical checks before shopping or signing into an unfamiliar website.'}
            </p>
            <div className="mt-6 divide-y divide-slate-200 dark:divide-slate-800">
              {WEBSITE_CHECKLIST.map((item) => {
                const checked = websiteChecklistDone.includes(item.id);
                return (
                  <label key={item.id} className="flex cursor-pointer items-start gap-3 py-4">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleWebsiteItem(item.id)}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                    />
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {item.label[language]}
                        <span className="ms-2 text-xs font-normal text-slate-500 dark:text-slate-400">
                          · {item.category[language]}
                        </span>
                      </p>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        {item.tip[language]}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>
        )}

        {activeTool === 'privacy-checkup' && (
          <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#111A26]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
                {hi ? 'दैनिक गोपनीयता चेकअप' : 'Personal Privacy Checkup'}
              </h2>
              <span className="font-mono-code text-xs text-slate-600 dark:text-slate-400">
                {privacyDoneCount}/{PRIVACY_CHECKLIST.length} {hi ? 'पूर्ण' : 'completed'}
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {hi
                ? 'आपकी प्रगति केवल इस ब्राउज़र में सहेजी जाती है। अपने फ़ोन और खातों की सुरक्षा मज़बूत करें।'
                : 'Checklist state stays locally in this browser. Work through each habit at your own pace.'}
            </p>
            <div className="mt-6 divide-y divide-slate-200 dark:divide-slate-800">
              {PRIVACY_CHECKLIST.map((item) => {
                const checked = privacyChecklistDone.includes(item.id);
                return (
                  <label key={item.id} className="flex cursor-pointer items-start gap-3 py-4">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onTogglePrivacyItem(item.id)}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                    />
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {item.label[language]}
                        <span className="ms-2 text-xs font-normal text-slate-500 dark:text-slate-400">
                          · {item.category[language]}
                        </span>
                      </p>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        {item.tip[language]}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>
        )}

        {activeTool === 'browser' && (
          <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#111A26]">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
              {hi ? 'ब्राउज़र सुरक्षा जाँच (वास्तविक ब्राउज़र संकेत)' : 'Browser Safety Checker'}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {hi
                ? 'यहाँ केवल वे वास्तविक संकेत दिखाए गए हैं जो आपका ब्राउज़र इस पेज को देखने देता है। यह आपके डिवाइस के अन्य ऐप्स या फ़ाइलों को स्कैन नहीं कर सकता।'
                : 'Shows only real properties exposed to this web page by your browser. No website can inspect your full device, installed apps, or local files.'}
            </p>
            <EngineNotice mode="browser-signal" language={language} />
            <div className="mt-6 divide-y divide-slate-200 dark:divide-slate-800">
              {browserChecks.map((check) => (
                <div key={check.label} className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{check.label}</p>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">{check.note}</p>
                  </div>
                  <span
                    className={`font-mono-code text-xs font-semibold ${
                      check.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {check.status}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTool === 'deepfake' && (
          <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#111A26]">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
              {hi ? 'डीपफेक जागरूकता मार्गदर्शिका' : 'Deepfake Awareness Tool'}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {hi
                ? 'ईमानदार सीमा सूचना: CyberShield AI कोई स्वचालित AI डीपफेक वीडियो/ऑडियो डिटेक्टर नहीं चलाता। यह मार्गदर्शिका आपको नकली मीडिया के सामान्य संकेत और सत्यापन के उपाय सिखाती है।'
                : 'Honest limitation: CyberShield AI does not run automated AI deepfake detection on uploaded videos or audio. Use these practical inspection cues and always verify through a trusted second channel.'}
            </p>
            <EngineNotice mode="educational" language={language} />
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              {DEEPFAKE_CLUES.map((clue) => (
                <div
                  key={clue.id}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {clue.title[language]}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {clue.detail[language]}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTool === 'scam-explainer' && (
          <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#111A26]">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
              {hi ? 'ठगी कैसे बढ़ती है — व्याख्याकार' : 'Scam Risk Explainer'}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {hi
                ? 'एक स्थिति चुनें और देखें कि ठग किस क्रम में दबाव बनाते हैं और किस बिंदु पर उसे रोकना सबसे आसान होता है।'
                : 'Select a common scam pattern to see how manipulation escalates step-by-step and how to break the chain safely.'}
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {SCAM_EXPLAINER_SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setSelectedScenarioId(sc.id)}
                  className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                    activeScenario.id === sc.id
                      ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {sc.title[language]}
                </button>
              ))}
            </div>

            <ol className="mt-6 space-y-3 border-t border-slate-200 pt-6 dark:border-slate-800">
              {activeScenario.steps.map((step) => (
                <li
                  key={step.en}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200"
                >
                  {step[language]}
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
    </div>
  );
}
