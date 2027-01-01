import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  PhoneCall,
  ShieldCheck,
} from 'lucide-react';
import { getRegionalResource, REGIONAL_RESOURCES } from '../lib/i18n';
import { getSafeExternalHref } from '../lib/safeUrl';
import {
  analyzeScamIncident,
  buildComplaintDraft,
  INCIDENT_TYPES,
  type IncidentType,
  type ScamAssessment,
  type ScamEvidenceChecklist,
  type ScamIncidentInput,
} from '../lib/scamReporter';
import { EngineNotice } from './EngineNotice';
import { MiniCyberCore3D } from './MiniCyberCore3D';
import type { Language, RegionCode } from '../types';

interface ScamReportCenterProps {
  language: Language;
  region: RegionCode;
  onChangeRegion: (region: RegionCode) => void;
  onDraftCreated: (label: string) => void;
}

export function ScamReportCenter({
  language,
  region,
  onChangeRegion,
  onDraftCreated,
}: ScamReportCenterProps) {
  const hi = language === 'hi';
  const [incidentType, setIncidentType] = useState<IncidentType>('sms');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [senderHandle, setSenderHandle] = useState('');
  const [url, setUrl] = useState('');
  const [messageText, setMessageText] = useState('');
  const [moneyLost, setMoneyLost] = useState(false);
  const [amountLost, setAmountLost] = useState('');
  const [dateObserved, setDateObserved] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  });
  const [assessment, setAssessment] = useState<ScamAssessment | null>(null);
  const [draftText, setDraftText] = useState('');
  const [showDraftEditor, setShowDraftEditor] = useState(false);
  const [copied, setCopied] = useState(false);
  const [evidence, setEvidence] = useState<ScamEvidenceChecklist>({
    screenshots: false,
    utrNoted: false,
    senderSaved: false,
    bankNotified: false,
  });

  const regionalInfo = getRegionalResource(region);
  const safeRegionalHref = getSafeExternalHref(regionalInfo.portalUrl) ?? 'https://cybercrime.gov.in/';

  const buildInput = (): ScamIncidentInput => ({
    type: incidentType,
    phoneNumber,
    url,
    senderHandle,
    messageText,
    moneyLost,
    amountLost,
    dateObserved,
    region,
    evidence,
  });

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    const res = analyzeScamIncident(buildInput(), language);
    setAssessment(res);
    setShowDraftEditor(false);
    setDraftText('');
    setCopied(false);
  };

  const handleGenerateDraft = () => {
    const activeAssessment = assessment ?? analyzeScamIncident(buildInput(), language);
    if (!assessment) setAssessment(activeAssessment);
    const draft = buildComplaintDraft(buildInput(), activeAssessment, language);
    setDraftText(draft);
    setShowDraftEditor(true);
    setCopied(false);
    const label = INCIDENT_TYPES.find((t) => t.id === incidentType)?.[language] ?? incidentType;
    onDraftCreated(hi ? `शिकायत ड्राफ्ट तैयार: ${label}` : `Prepared report draft: ${label}`);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(draftText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([draftText], { type: 'text/plain;charset=utf-8' });
    const dlUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = dlUrl;
    a.download = `CyberShield-Scam-Report-Draft-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(dlUrl), 1000);
  };

  const handleReset = () => {
    setPhoneNumber('');
    setSenderHandle('');
    setUrl('');
    setMessageText('');
    setMoneyLost(false);
    setAmountLost('');
    setAssessment(null);
    setDraftText('');
    setShowDraftEditor(false);
    setCopied(false);
    setEvidence({ screenshots: false, utrNoted: false, senderSaved: false, bankNotified: false });
  };

  return (
    <div className="animate-view-enter mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <p className="cs-kicker">
            {hi ? 'आपातकालीन सहायता और ड्राफ्ट निर्माण' : 'Local triage & complaint draft center'}
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {hi ? 'स्मार्ट ठगी पहचान और सरकारी रिपोर्टिंग केंद्र' : 'Smart Scam Detection & Reporting Center'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {hi
              ? 'संदिग्ध नंबर, कॉल, WhatsApp/SMS संदेश, लिंक या निवेश ठगी का विश्लेषण स्थानीय रूप से करें। शिकायत ड्राफ्ट केवल आपके दिए गए डेटा से बनता है—आपको स्वयं आधिकारिक पोर्टल पर सबमिट करना होता है।'
              : 'Inspect suspicious mobile numbers, WhatsApp/SMS alerts, calls, phishing links, shopping, job, or investment scams privately in your browser. Drafts contain only details you provide and are never auto-submitted.'}
          </p>

          <div className="mt-4 max-w-xs">
            <label htmlFor="report-region" className="block text-xs font-semibold text-slate-600 dark:text-slate-400">
              {hi ? 'देश / रिपोर्टिंग क्षेत्र' : 'Reporting region'}
            </label>
            <select
              id="report-region"
              value={region}
              onChange={(e) => onChangeRegion(e.target.value as RegionCode)}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {REGIONAL_RESOURCES.map((r) => (
                <option key={r.region} value={r.region}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="cs-core-frame h-[168px] w-full sm:h-[188px] lg:col-span-4">
          <MiniCyberCore3D
            variant="beacon"
            className="h-full w-full"
            label={hi ? '3D रिपोर्टिंग सुरक्षा बीकन' : '3D Incident Response Beacon'}
          />
        </div>
      </div>

      <EngineNotice mode="rule-based" language={language} />

      {/* Quick official destination strip */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {region === 'IN' ? (
          <>
            <a
              href="https://sancharsaathi.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="cs-glass-card rounded-xl border border-slate-200 bg-white p-4 hover:border-sky-500 dark:border-slate-800 dark:bg-[#111A26]"
            >
              <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                {hi ? 'कॉल / SMS / WhatsApp रिपोर्ट' : 'Calls, SMS & WhatsApp'}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-slate-50">
                Sanchar Saathi / Chakshu
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">sancharsaathi.gov.in</p>
            </a>
            <a
              href="https://cybercrime.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="cs-glass-card rounded-xl border border-slate-200 bg-white p-4 hover:border-sky-500 dark:border-slate-800 dark:bg-[#111A26]"
            >
              <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                {hi ? 'वित्तीय ठगी एवं ऑनलाइन अपराध' : 'Financial Fraud & Cybercrime'}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-slate-50">
                cybercrime.gov.in
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {hi ? 'राष्ट्रीय साइबर अपराध रिपोर्टिंग पोर्टल' : 'National Cyber Crime Reporting Portal'}
              </p>
            </a>
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/35">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
                <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                {hi ? 'आपातकालीन वित्तीय हेल्पलाइन' : 'Financial Fraud Helpline (India)'}
              </p>
              <p className="mt-1 font-mono-code text-2xl font-bold text-slate-900 dark:text-slate-50">1930</p>
              <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                {hi ? 'पैसे कटने पर तुरंत बैंक और 1930 पर कॉल करें।' : 'Call immediately if money was debited.'}
              </p>
            </div>
          </>
        ) : (
          <div className="md:col-span-3 rounded-xl border border-sky-200 bg-sky-50/70 p-4 dark:border-sky-900 dark:bg-sky-950/40">
            <p className="text-xs font-semibold text-sky-800 dark:text-sky-300">
              {hi ? `${regionalInfo.label} आधिकारिक पोर्टल` : `Official Portal — ${regionalInfo.label}`}
            </p>
            <a
              href={safeRegionalHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 underline underline-offset-4 dark:text-slate-50"
            >
              {regionalInfo.agency} ({regionalInfo.portalUrl})
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">{regionalInfo.note}</p>
          </div>
        )}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Intake Form */}
        <form
          onSubmit={handleAnalyze}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-[#111A26]"
        >
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
            {hi ? '1. संदिग्ध घटना का विवरण भरें' : '1. Enter suspicious incident details'}
          </h2>

          <div>
            <label htmlFor="incident-type" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {hi ? 'घटना का प्रकार' : 'Incident category'}
            </label>
            <select
              id="incident-type"
              value={incidentType}
              onChange={(e) => setIncidentType(e.target.value as IncidentType)}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {INCIDENT_TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t[language]}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="scam-phone" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {hi ? 'संदिग्ध मोबाइल नंबर (वैकल्पिक)' : 'Suspicious phone number (optional)'}
              </label>
              <input
                id="scam-phone"
                type="text"
                maxLength={24}
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="scam-date" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {hi ? 'दिनांक' : 'Date observed'}
              </label>
              <input
                id="scam-date"
                type="date"
                value={dateObserved}
                onChange={(e) => setDateObserved(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="scam-url" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {hi ? 'संदिग्ध लिंक / वेबसाइट (वैकल्पिक)' : 'Suspicious link / website (optional)'}
              </label>
              <input
                id="scam-url"
                type="text"
                maxLength={2048}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="http://example-verify.xyz"
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="scam-handle" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {hi ? 'भेजने वाले का हैंडल / नाम (वैकल्पिक)' : 'Sender / handle / app (optional)'}
              </label>
              <input
                id="scam-handle"
                type="text"
                maxLength={120}
                value={senderHandle}
                onChange={(e) => setSenderHandle(e.target.value)}
                placeholder="@unknown_hr / VM-TEST"
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label htmlFor="scam-msg" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {hi ? 'संदेश या कॉल का सारांश पेस्ट करें' : 'Paste SMS / WhatsApp text or call summary'}
            </label>
            <textarea
              id="scam-msg"
              rows={4}
              maxLength={8000}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder={
                hi
                  ? 'उदाहरण: आज KYC बंद होने वाला है, तुरंत लिंक खोलें और OTP बताएँ...'
                  : 'Paste suspicious text (analyzed locally, never uploaded)...'
              }
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-800 dark:text-slate-200">
              <input
                type="checkbox"
                checked={moneyLost}
                onChange={(e) => setMoneyLost(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
              />
              {hi ? 'क्या कोई वित्तीय हानि (पैसे कटना) हुई?' : 'Did any money loss occur?'}
            </label>
            {moneyLost && (
              <input
                type="text"
                maxLength={40}
                value={amountLost}
                onChange={(e) => setAmountLost(e.target.value)}
                aria-label={hi ? 'अनुमानित राशि' : 'Approximate amount'}
                placeholder={hi ? 'राशि (जैसे ₹5,000)' : 'Approx. amount'}
                className="w-40 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            )}
          </div>

          {/* Evidence Checklist */}
          <fieldset className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/50">
            <legend className="px-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
              {hi ? 'संकलित साक्ष्य (ड्राफ्ट में शामिल होगा)' : 'Evidence gathered (included in draft)'}
            </legend>
            <div className="mt-1 grid grid-cols-1 gap-2 text-xs text-slate-700 sm:grid-cols-2 dark:text-slate-300">
              {(
                [
                  { key: 'screenshots', en: 'Screenshots saved', hi: 'स्क्रीनशॉट सहेजे गए' },
                  { key: 'senderSaved', en: 'Number / handle saved', hi: 'नंबर / हैंडल सहेजा गया' },
                  { key: 'utrNoted', en: 'Bank UTR / Ref ID noted', hi: 'बैंक UTR / रेफ़रेंस नोट किया' },
                  { key: 'bankNotified', en: 'Bank / app notified', hi: 'बैंक / ऐप को सूचित किया' },
                ] as const
              ).map((item) => (
                <label key={item.key} className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(evidence[item.key])}
                    onChange={(e) =>
                      setEvidence((prev) => ({ ...prev, [item.key]: e.target.checked }))
                    }
                    className="h-3.5 w-3.5 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                  />
                  {item[language]}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              className="rounded-md bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
            >
              {hi ? 'जोखिम विश्लेषण करें' : 'Analyze Risk'}
            </button>
            <button
              type="button"
              onClick={handleGenerateDraft}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              {hi ? 'शिकायत ड्राफ्ट बनाएँ' : 'Generate Complaint'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-md px-3 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            >
              {hi ? 'साफ़ करें' : 'Clear'}
            </button>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {hi
              ? 'गोपनीयता: आपके द्वारा पेस्ट किया गया टेक्स्ट या नंबर किसी सर्वर पर नहीं भेजा जाता।'
              : 'Privacy: details you enter stay strictly in your browser memory during this session.'}
          </p>
        </form>

        {/* Assessment & Smart Report Panel */}
        <div className="space-y-6 lg:col-span-6">
          {!assessment ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#111A26]">
              <ShieldCheck className="mx-auto h-10 w-10 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-slate-50">
                {hi ? 'विश्लेषण के लिए तैयार' : 'Ready for local heuristic check'}
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                {hi
                  ? 'संदिग्ध विवरण दर्ज करके "जोखिम विश्लेषण करें" चुनें। हम बिना सत्यापित सबूत के किसी नंबर को कभी निश्चित रूप से फ़र्ज़ी घोषित नहीं करते।'
                  : 'Fill in any available clues and select Analyze Risk. CyberShield AI never falsely marks a phone number as fraudulent without verified evidence.'}
              </p>
            </div>
          ) : (
            <section
              role="status"
              className={`rounded-xl border p-6 ${
                assessment.riskLevel === 'high'
                  ? 'border-red-300 bg-red-50/70 dark:border-red-800 dark:bg-red-950/30'
                  : assessment.riskLevel === 'suspicious'
                  ? 'border-amber-300 bg-amber-50/70 dark:border-amber-800 dark:bg-amber-950/30'
                  : 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-50">
                  {assessment.riskLevel === 'low' ? (
                    <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  ) : (
                    <AlertTriangle
                      className={`h-5 w-5 ${
                        assessment.riskLevel === 'high'
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-amber-600 dark:text-amber-400'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  {assessment.riskLevel === 'high'
                    ? hi ? 'उच्च जोखिम संकेत' : 'High Risk Indicators'
                    : assessment.riskLevel === 'suspicious'
                    ? hi ? 'संदिग्ध संकेत मिले' : 'Suspicious Indicators'
                    : hi ? 'कम स्थानीय संकेत' : 'Low Local Indicators'}
                </h2>
                <span className="font-mono-code text-sm font-bold text-slate-800 dark:text-slate-200">
                  {assessment.riskScore}/100
                </span>
              </div>

              {(assessment.riskLevel === 'suspicious' || assessment.riskLevel === 'high') && (
                <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-950/80">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                    {hi
                      ? 'संभावित ठगी का संकेत मिला। क्या आप इसकी रिपोर्ट करना चाहेंगे?'
                      : 'Potential Scam Detected. Would you like to report it?'}
                  </p>
                  <button
                    type="button"
                    onClick={handleGenerateDraft}
                    className="mt-3 rounded-md bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950"
                  >
                    {hi ? 'स्मार्ट रिपोर्ट ड्राफ्ट बनाएँ' : 'Smart Report'}
                  </button>
                </div>
              )}

              {assessment.patterns.length > 0 && (
                <div className="mt-4">
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {hi ? 'मिले संदिग्ध पैटर्न' : 'Suspicious patterns matched'}
                  </h3>
                  <ul className="mt-1.5 list-disc space-y-1 ps-5 text-sm text-slate-800 dark:text-slate-200">
                    {assessment.patterns.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-4">
                <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {hi ? 'आकलन के कारण' : 'Assessment reasons'}
                </h3>
                <ul className="mt-1.5 list-disc space-y-1 ps-5 text-sm text-slate-800 dark:text-slate-200">
                  {assessment.reasons.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-4">
                <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {hi ? 'सुरक्षा एवं रिपोर्टिंग सुझाव' : 'Safety & reporting recommendations'}
                </h3>
                <ul className="mt-1.5 list-disc space-y-1 ps-5 text-sm text-slate-800 dark:text-slate-200">
                  {assessment.safetyRecommendations.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 border-t border-slate-300/60 pt-4 dark:border-slate-700/60">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {hi ? 'अनुशंसित आधिकारिक पोर्टल' : 'Recommended official destination'}
                </p>
                <a
                  href={getSafeExternalHref(assessment.primaryDestination.url) ?? safeRegionalHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-sky-800 underline underline-offset-4 dark:text-sky-300"
                >
                  {assessment.primaryDestination.name}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                {assessment.primaryDestination.helpline && (
                  <p className="mt-1 font-mono-code text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {hi ? 'हेल्पलाइन:' : 'Helpline:'} {assessment.primaryDestination.helpline}
                  </p>
                )}
                <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                  {hi ? assessment.primaryDestination.reasonHi : assessment.primaryDestination.reasonEn}
                </p>
              </div>

              <p className="mt-4 text-xs text-slate-600 dark:text-slate-400">{assessment.disclaimer}</p>
            </section>
          )}

          {/* Editable Complaint Draft Box */}
          {showDraftEditor && (
            <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                {hi ? '2. शिकायत ड्राफ्ट की समीक्षा और संपादन करें' : '2. Review & Edit Complaint Draft'}
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {hi
                  ? 'यह केवल स्थानीय ड्राफ्ट है। कोई शिकायत ID नहीं बनाई गई है और कोई डेटा स्वतः सबमिट नहीं हुआ है।'
                  : 'Local draft only — review all facts carefully before submitting personally on the official portal.'}
              </p>
              <label htmlFor="editable-draft" className="sr-only">
                {hi ? 'संपादन योग्य शिकायत ड्राफ्ट' : 'Editable complaint draft'}
              </label>
              <textarea
                id="editable-draft"
                rows={12}
                maxLength={12000}
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
                className="mt-3 w-full rounded-md border border-slate-300 bg-slate-50 p-3 font-mono-code text-xs leading-relaxed text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <div className="mt-4 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                  {copied ? (hi ? 'कॉपी हुआ' : 'Copied') : hi ? 'ड्राफ्ट कॉपी करें' : 'Copy Complaint'}
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  {hi ? 'ड्राफ्ट डाउनलोड करें' : 'Download Complaint'}
                </button>
                <a
                  href={getSafeExternalHref(assessment?.primaryDestination.url) ?? safeRegionalHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950"
                >
                  {hi ? 'आधिकारिक पोर्टल खोलें' : 'Open Official Portal'}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
