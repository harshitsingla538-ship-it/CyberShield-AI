import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  FileSearch,
  LifeBuoy,
  QrCode,
  ServerCog,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { INCIDENT_PLAYBOOKS } from '../data/incidentPlaybooks';
import {
  analyzeQrPayload,
  auditDnsEmailAuth,
  auditHttpHeaders,
  computeHashes,
  inspectSuspiciousFile,
  type DnsAuthResult,
  type FileInspectionResult,
  type HeaderAuditResult,
  type QrPayloadResult,
} from '../lib/securityAuditors';
import { MiniCyberCore3D } from './MiniCyberCore3D';
import type { AppView, Language, ToolId } from '../types';

interface SecurityWorkbenchViewProps {
  language: Language;
  incidentStepsDone: string[];
  onToggleIncidentStep: (stepId: string) => void;
  onNavigate: (view: AppView) => void;
  onOpenTool: (tool: ToolId) => void;
}

const SAMPLE_WEAK_HEADERS = `Content-Security-Policy: default-src * 'unsafe-inline'
Strict-Transport-Security: max-age=86400
Server: Apache/2.4.52`;

const SAMPLE_STRONG_HEADERS = `Content-Security-Policy: default-src 'self'; object-src 'none'; frame-ancestors 'none'
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()`;

export function SecurityWorkbenchView({
  language,
  incidentStepsDone,
  onToggleIncidentStep,
  onNavigate,
  onOpenTool,
}: SecurityWorkbenchViewProps) {
  const hi = language === 'hi';
  const [tab, setTab] = useState<'file' | 'vuln' | 'qr' | 'incident'>('file');

  // Tab 1: Suspicious File & Hash Inspector
  const [fileResult, setFileResult] = useState<FileInspectionResult | null>(null);
  const [hashes, setHashes] = useState<{ sha256: string; sha1: string } | null>(null);
  const [hashError, setHashError] = useState('');
  const [hashing, setHashing] = useState(false);
  const [copiedHash, setCopiedHash] = useState<'sha256' | 'sha1' | null>(null);

  // Tab 2: Vulnerability / HTTP Header & DNS Email Auth Auditor
  const [headerInput, setHeaderInput] = useState('');
  const [headerResult, setHeaderResult] = useState<HeaderAuditResult | null>(null);
  const [dnsInput, setDnsInput] = useState('');
  const [dnsResult, setDnsResult] = useState<DnsAuthResult | null>(null);
  const [copiedRemediation, setCopiedRemediation] = useState<string | null>(null);

  // Tab 3: QR / UPI Payload Inspector
  const [qrInput, setQrInput] = useState('');
  const [qrResult, setQrResult] = useState<QrPayloadResult | null>(null);

  // Tab 4: Incident Response Playbook selector
  const [activePlaybookId, setActivePlaybookId] = useState(INCIDENT_PLAYBOOKS[0].id);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setHashError('');
    setHashes(null);
    setHashing(true);
    try {
      // Read max 64 bytes for magic-byte check, full buffer (up to 50 MB) for SHA-256/SHA-1
      const headerBuf = await file.slice(0, 64).arrayBuffer();
      const inspection = inspectSuspiciousFile(file.name, new Uint8Array(headerBuf), file.size);
      setFileResult(inspection);

      if (file.size <= 50 * 1024 * 1024) {
        const fullBuf = await file.arrayBuffer();
        const computed = await computeHashes(fullBuf);
        setHashes(computed);
      } else {
        setHashError(hi ? '50 MB से बड़ी फ़ाइलों का हैश ब्राउज़र मेमोरी बचाने के लिए छोड़ा गया।' : 'Files over 50 MB skip in-browser hashing to avoid excessive memory use.');
      }
    } catch {
      setHashError(hi ? 'फ़ाइल पढ़ने में समस्या आई।' : 'Could not inspect this file in the browser.');
    } finally {
      setHashing(false);
    }
  };

  const handleCopyText = async (text: string, key: string, kind: 'hash256' | 'hash1' | 'rem') => {
    try {
      await navigator.clipboard.writeText(text);
      if (kind === 'hash256') {
        setCopiedHash('sha256');
        setTimeout(() => setCopiedHash(null), 1600);
      } else if (kind === 'hash1') {
        setCopiedHash('sha1');
        setTimeout(() => setCopiedHash(null), 1600);
      } else {
        setCopiedRemediation(key);
        setTimeout(() => setCopiedRemediation(null), 1600);
      }
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  const activePlaybook = INCIDENT_PLAYBOOKS.find((p) => p.id === activePlaybookId) ?? INCIDENT_PLAYBOOKS[0];

  const tabs: { id: typeof tab; label: string; icon: React.ReactNode }[] = [
    { id: 'file', label: hi ? 'फ़ाइल एवं हैश जाँच' : 'File & Hash Inspector', icon: <FileSearch className="h-4 w-4" aria-hidden="true" /> },
    { id: 'vuln', label: hi ? 'कमज़ोरी / हेडर ऑडिट' : 'Vulnerability & Config Audit', icon: <ServerCog className="h-4 w-4" aria-hidden="true" /> },
    { id: 'qr', label: hi ? 'QR / UPI सुरक्षा जाँच' : 'QR & UPI Inspector', icon: <QrCode className="h-4 w-4" aria-hidden="true" /> },
    { id: 'incident', label: hi ? 'घटना प्रतिक्रिया (IR)' : 'Incident Response', icon: <LifeBuoy className="h-4 w-4" aria-hidden="true" /> },
  ];

  return (
    <div className="animate-view-enter mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <p className="cs-kicker">
            {hi ? 'रक्षात्मक विश्लेषण उपकरण' : 'Defensive diagnostic instrument'}
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {hi ? 'सुरक्षा कार्यशाला एवं घटना प्रतिक्रिया केंद्र' : 'Security Workbench & Incident Response'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {hi
              ? 'वास्तविक ब्राउज़र-लोकल टूल: फ़ाइल मैजिक-बाइट व SHA-256 हैश जाँच, HTTP सुरक्षा हेडर व SPF/DMARC ऑडिट, QR/UPI पेलोड जाँच और चरणबद्ध आपातकालीन रिकवरी चेकलिस्ट। कोई डेटा किसी सर्वर पर नहीं जाता।'
              : 'Real client-side defensive utilities: local SHA-256/SHA-1 & magic-byte file inspection, HTTP security header & SPF/DMARC configuration auditing, QR/UPI payload inspection, and time-ordered incident-response playbooks. Nothing is uploaded.'}
          </p>
        </div>
        <div className="cs-core-frame h-[160px] w-full sm:h-[180px] lg:col-span-4">
          <MiniCyberCore3D
            variant="scanner"
            className="h-full w-full"
            label={hi ? '3D सुरक्षा स्कैनर गिंबल' : '3D Diagnostic Scanner Gimbal'}
          />
        </div>
      </div>

      {/* Tabs */}
      <div role="tablist" className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
              tab === t.id
                ? 'bg-sky-600 text-white dark:bg-cyan-400 dark:text-slate-950'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Suspicious File & Hash Inspector */}
      {tab === 'file' && (
        <section className="mt-6 space-y-6">
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-[#111A26]">
            <Upload className="mx-auto h-8 w-8 text-sky-600 dark:text-cyan-400" aria-hidden="true" />
            <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-slate-50">
              {hi ? 'जाँच के लिए स्थानीय फ़ाइल चुनें (अपलोड नहीं होगी)' : 'Select a local file to inspect (never uploaded)'}
            </h2>
            <p className="mx-auto mt-1 max-w-xl text-xs text-slate-600 dark:text-slate-400">
              {hi
                ? 'आपका ब्राउज़र Web Crypto से वास्तविक SHA-256/SHA-1 हैश बनाता है और डबल-एक्सटेंशन या नकली हेडर (जैसे .pdf के नाम में छिपी प्रोग्राम फ़ाइल) पहचानता है।'
                : 'Your browser computes real SHA-256 and SHA-1 digests via Web Crypto and checks opening magic bytes, double extensions (e.g., invoice.pdf.exe), and RTLO filename tricks.'}
            </p>
            <label className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-md bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 dark:bg-cyan-400 dark:text-slate-950">
              <input type="file" onChange={handleFileChange} className="sr-only" />
              {hi ? 'फ़ाइल चुनें' : 'Choose File'}
            </label>
          </div>

          {hashing && (
            <p role="status" className="text-sm text-slate-600 dark:text-slate-300">
              {hi ? 'स्थानीय रूप से हैश और फ़ाइल संरचना की गणना हो रही है...' : 'Computing hashes and inspecting file header locally...'}
            </p>
          )}

          {hashError && (
            <p role="alert" className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
              {hashError}
            </p>
          )}

          {fileResult && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-50">
                    {fileResult.riskLevel === 'low' ? (
                      <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    ) : (
                      <AlertTriangle
                        className={`h-5 w-5 ${fileResult.riskLevel === 'high' ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'}`}
                        aria-hidden="true"
                      />
                    )}
                    {fileResult.fileName}
                  </h3>
                  <p className="mt-1 font-mono-code text-xs text-slate-500 dark:text-slate-400">
                    {fileResult.fileSizeBytes.toLocaleString()} bytes · ext: {fileResult.extension} · header: {fileResult.detectedType}
                  </p>
                </div>
                <span
                  className={`rounded-md px-3 py-1 text-xs font-bold uppercase ${
                    fileResult.riskLevel === 'high'
                      ? 'bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200'
                      : fileResult.riskLevel === 'caution'
                      ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200'
                      : 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                  }`}
                >
                  {fileResult.riskLevel}
                </span>
              </div>

              <div className="mt-5 space-y-3">
                {fileResult.findings.map((f) => (
                  <div
                    key={f.id}
                    className={`rounded-lg border p-4 ${
                      f.severity === 'danger'
                        ? 'border-red-300 bg-red-50/70 dark:border-red-800 dark:bg-red-950/30'
                        : f.severity === 'warning'
                        ? 'border-amber-300 bg-amber-50/70 dark:border-amber-800 dark:bg-amber-950/30'
                        : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/50'
                    }`}
                  >
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {hi ? f.titleHi : f.titleEn}
                    </p>
                    <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                      {hi ? f.detailHi : f.detailEn}
                    </p>
                  </div>
                ))}
              </div>

              {hashes && (
                <div className="mt-5 space-y-2 border-t border-slate-200 pt-4 dark:border-slate-800">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-slate-50 px-3 py-2 dark:bg-slate-950">
                    <div className="min-w-0">
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">SHA-256</span>
                      <p className="truncate font-mono-code text-xs text-slate-900 dark:text-slate-100">{hashes.sha256}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyText(hashes.sha256, 'sha256', 'hash256')}
                      className="inline-flex shrink-0 items-center gap-1 rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
                    >
                      {copiedHash === 'sha256' ? <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                      {copiedHash === 'sha256' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-slate-50 px-3 py-2 dark:bg-slate-950">
                    <div className="min-w-0">
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">SHA-1</span>
                      <p className="truncate font-mono-code text-xs text-slate-900 dark:text-slate-100">{hashes.sha1}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyText(hashes.sha1, 'sha1', 'hash1')}
                      className="inline-flex shrink-0 items-center gap-1 rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
                    >
                      {copiedHash === 'sha1' ? <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                      {copiedHash === 'sha1' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
              )}

              <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                {hi ? fileResult.honestNoteHi : fileResult.honestNoteEn}
              </p>
            </div>
          )}
        </section>
      )}

      {/* TAB 2: Vulnerability & Config Audit (HTTP Headers + SPF/DMARC) */}
      {tab === 'vuln' && (
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* HTTP Security Header Auditor */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              {hi ? 'HTTP सुरक्षा हेडर ऑडिटर' : 'HTTP Security Header Auditor'}
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              {hi
                ? 'किसी वेबसाइट के वास्तविक रिस्पॉन्स हेडर पेस्ट करें (जैसे curl -I से) और तुरंत रक्षात्मक सुझाव देखें।'
                : 'Paste raw HTTP response headers (e.g., from curl -I) to spot missing or weak security configurations.'}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setHeaderInput(SAMPLE_WEAK_HEADERS);
                  setHeaderResult(auditHttpHeaders(SAMPLE_WEAK_HEADERS));
                }}
                className="rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {hi ? 'कमज़ोर उदाहरण' : 'Load Weak Example'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setHeaderInput(SAMPLE_STRONG_HEADERS);
                  setHeaderResult(auditHttpHeaders(SAMPLE_STRONG_HEADERS));
                }}
                className="rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {hi ? 'मज़बूत उदाहरण' : 'Load Strong Example'}
              </button>
            </div>
            <textarea
              rows={5}
              value={headerInput}
              maxLength={12000}
              onChange={(e) => setHeaderInput(e.target.value)}
              aria-label="HTTP response headers"
              placeholder="Content-Security-Policy: default-src 'self'&#10;X-Content-Type-Options: nosniff"
              className="mt-3 w-full rounded-md border border-slate-300 bg-slate-50 p-3 font-mono-code text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={() => setHeaderResult(auditHttpHeaders(headerInput))}
              className="mt-3 rounded-md bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-cyan-400 dark:text-slate-950"
            >
              {hi ? 'हेडर जाँचें' : 'Audit Headers'}
            </button>

            {headerResult && (
              <div className="mt-5 space-y-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
                <p className="font-mono-code text-sm font-bold text-slate-900 dark:text-slate-50">
                  Configuration Grade: {headerResult.grade} ({headerResult.score}/100)
                </p>
                {headerResult.items.map((item) => (
                  <div key={item.header} className="rounded-lg border border-slate-200 p-3 text-xs dark:border-slate-800">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-code font-semibold text-slate-900 dark:text-slate-100">{item.header}</span>
                      <span
                        className={`font-semibold uppercase ${
                          item.status === 'good'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : item.status === 'weak'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-red-700 dark:text-red-400'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-600 dark:text-slate-300">{item.recommendation}</p>
                    {item.status !== 'good' && (
                      <button
                        type="button"
                        onClick={() => handleCopyText(item.remediationLine, item.header, 'rem')}
                        className="mt-1.5 inline-flex items-center gap-1 font-medium text-sky-700 hover:underline dark:text-cyan-400"
                      >
                        {copiedRemediation === item.header ? 'Copied fix header' : 'Copy recommended header'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Email Auth SPF / DMARC Parser */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              {hi ? 'ईमेल स्पूफ़िंग सुरक्षा (SPF / DMARC)' : 'Email Auth Auditor (SPF / DMARC)'}
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              {hi
                ? 'किसी डोमेन का SPF या DMARC DNS TXT रिकॉर्ड पेस्ट करके जाँचें कि नकली ईमेल ब्लॉक हो रहे हैं या नहीं।'
                : 'Paste a domain’s SPF or DMARC DNS TXT record to verify spoofing protection strength.'}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  const s = 'v=spf1 include:_spf.example.com +all';
                  setDnsInput(s);
                  setDnsResult(auditDnsEmailAuth(s));
                }}
                className="rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                SPF (+all weak)
              </button>
              <button
                type="button"
                onClick={() => {
                  const s = 'v=DMARC1; p=reject; rua=mailto:dmarc@example.com';
                  setDnsInput(s);
                  setDnsResult(auditDnsEmailAuth(s));
                }}
                className="rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                DMARC (p=reject)
              </button>
            </div>
            <textarea
              rows={4}
              value={dnsInput}
              maxLength={4000}
              onChange={(e) => setDnsInput(e.target.value)}
              aria-label="SPF or DMARC DNS record"
              placeholder="v=DMARC1; p=reject; rua=mailto:security@example.com"
              className="mt-3 w-full rounded-md border border-slate-300 bg-slate-50 p-3 font-mono-code text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={() => setDnsResult(auditDnsEmailAuth(dnsInput))}
              className="mt-3 rounded-md bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-cyan-400 dark:text-slate-950"
            >
              {hi ? 'रिकॉर्ड जाँचें' : 'Analyze Record'}
            </button>

            {dnsResult && (
              <div
                role="status"
                className={`mt-5 rounded-lg border p-4 text-sm ${
                  dnsResult.status === 'strong'
                    ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/35'
                    : dnsResult.status === 'danger'
                    ? 'border-red-300 bg-red-50/70 dark:border-red-800 dark:bg-red-950/35'
                    : 'border-amber-300 bg-amber-50/70 dark:border-amber-800 dark:bg-amber-950/35'
                }`}
              >
                <p className="font-semibold text-slate-900 dark:text-slate-50">{dnsResult.summary}</p>
                {dnsResult.details.length > 0 && (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-700 dark:text-slate-300">
                    {dnsResult.details.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 3: QR / UPI Payload Inspector */}
      {tab === 'qr' && (
        <section className="mt-6 max-w-3xl rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
            {hi ? 'QR कोड / UPI पेलोड सुरक्षा निरीक्षक' : 'QR Code & UPI Payload Safety Inspector'}
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            {hi
              ? 'अपने फ़ोन के कैमरे में दिखने वाला टेक्स्ट/लिंक (खोले बिना) यहाँ पेस्ट करें—यह भुगतान कटने वाले जाल और खतरनाक स्कीम पकड़ता है।'
              : 'Paste decoded text from a QR code before opening it to inspect UPI payment deductions, hidden amounts, phone redirects, or dangerous schemes.'}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                const sample = 'upi://pay?pa=demo-merchant@okaxis&pn=RefundClaim&am=4500';
                setQrInput(sample);
                setQrResult(analyzeQrPayload(sample));
              }}
              className="rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {hi ? 'नकली रिफ़ंड QR उदाहरण' : 'Load Fake Refund UPI Example'}
            </button>
          </div>
          <textarea
            rows={3}
            value={qrInput}
            maxLength={2048}
            onChange={(e) => setQrInput(e.target.value)}
            aria-label="Decoded QR payload"
            placeholder="upi://pay?pa=example@upi&am=1000  or  https://..."
            className="mt-3 w-full rounded-md border border-slate-300 bg-slate-50 p-3 font-mono-code text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <button
            type="button"
            onClick={() => setQrResult(analyzeQrPayload(qrInput))}
            className="mt-3 rounded-md bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-cyan-400 dark:text-slate-950"
          >
            {hi ? 'पेलोड जाँचें' : 'Inspect Payload'}
          </button>

          {qrResult && qrResult.kind !== 'empty' && (
            <div
              role="status"
              className={`mt-5 rounded-lg border p-4 ${
                qrResult.riskLevel === 'high'
                  ? 'border-red-300 bg-red-50/70 dark:border-red-800 dark:bg-red-950/35'
                  : qrResult.riskLevel === 'caution'
                  ? 'border-amber-300 bg-amber-50/70 dark:border-amber-800 dark:bg-amber-950/35'
                  : 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/35'
              }`}
            >
              <p className="text-sm font-bold text-slate-900 dark:text-slate-50">{qrResult.title}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-800 dark:text-slate-200">
                {qrResult.findings.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              {qrResult.kind === 'url' && (
                <button
                  type="button"
                  onClick={() => onOpenTool('url')}
                  className="mt-3 text-xs font-semibold text-sky-700 underline dark:text-cyan-400"
                >
                  {hi ? 'URL सुरक्षा जाँच टूल खोलें' : 'Open URL Safety Checker'}
                </button>
              )}
            </div>
          )}
        </section>
      )}

      {/* TAB 4: Interactive Incident Response Playbooks */}
      {tab === 'incident' && (
        <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-4">
            {INCIDENT_PLAYBOOKS.map((pb) => (
              <button
                key={pb.id}
                type="button"
                onClick={() => setActivePlaybookId(pb.id)}
                className={`w-full rounded-lg border p-4 text-start transition-colors ${
                  activePlaybookId === pb.id
                    ? 'border-sky-600 bg-sky-50 dark:border-cyan-400 dark:bg-cyan-950/40'
                    : 'border-slate-200 bg-white hover:border-sky-400 dark:border-slate-800 dark:bg-[#111A26]'
                }`}
              >
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{pb.title[language]}</p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{pb.summary[language]}</p>
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-8 dark:border-slate-800 dark:bg-[#111A26]">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">{activePlaybook.title[language]}</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{activePlaybook.summary[language]}</p>

            <div className="mt-5 divide-y divide-slate-200 dark:divide-slate-800">
              {activePlaybook.steps.map((step) => {
                const done = incidentStepsDone.includes(step.id);
                return (
                  <label key={step.id} className="flex cursor-pointer items-start gap-3 py-4">
                    <input
                      type="checkbox"
                      checked={done}
                      onChange={() => onToggleIncidentStep(step.id)}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-sky-600"
                    />
                    <div>
                      <p className="font-mono-code text-xs font-semibold text-sky-700 dark:text-cyan-400">
                        {step.timeframe[language]}
                      </p>
                      <p className={`mt-0.5 text-sm ${done ? 'text-slate-500 line-through dark:text-slate-400' : 'text-slate-900 dark:text-slate-100'}`}>
                        {step.action[language]}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => onNavigate('report')}
                className="rounded-md bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-cyan-400 dark:text-slate-950"
              >
                {hi ? 'शिकायत ड्राफ्ट तैयार करें' : 'Prepare Official Report Draft'}
              </button>
              <a
                href="https://cybercrime.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 underline underline-offset-4 dark:text-cyan-400"
              >
                cybercrime.gov.in (1930)
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              <a
                href="https://sancharsaathi.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 underline underline-offset-4 dark:text-cyan-400"
              >
                sancharsaathi.gov.in
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
