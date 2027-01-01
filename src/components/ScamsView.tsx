import { useMemo, useState } from 'react';
import { ExternalLink, PhoneCall, Search } from 'lucide-react';
import { INDIAN_SCAM_CATEGORIES } from '../data/scamsAndLabs';
import { MiniCyberCore3D } from './MiniCyberCore3D';
import { Tilt3DCard } from './MotionPrimitives';
import type { Language } from '../types';

interface ScamsViewProps {
  language: Language;
}

type ScamFilterId = 'all' | 'upi-banking' | 'jobs-investment' | 'impersonation' | 'mobile-apk';

const SCAM_FILTERS: { id: ScamFilterId; en: string; hi: string; matchIds?: string[] }[] = [
  { id: 'all', en: 'All Scams', hi: 'सभी श्रेणियाँ' },
  {
    id: 'upi-banking',
    en: 'UPI, QR & Banking',
    hi: 'UPI, QR व बैंकिंग',
    matchIds: ['upi-qr', 'kyc-otp', 'electricity-bill'],
  },
  {
    id: 'jobs-investment',
    en: 'Fake Jobs & Investments',
    hi: 'नकली जॉब व निवेश',
    matchIds: ['job-task', 'investment-trading'],
  },
  {
    id: 'impersonation',
    en: 'Impersonation & Voice Clone',
    hi: 'नकली अधिकारी व डीपफेक',
    matchIds: ['digital-arrest', 'deepfake-voice', 'sim-swap-parcel'],
  },
  {
    id: 'mobile-apk',
    en: 'Malicious APK & Loan Apps',
    hi: 'APK व लोन ऐप ठगी',
    matchIds: ['loan-app-extortion', 'apk-screen-share'],
  },
];

export function ScamsView({ language }: ScamsViewProps) {
  const hi = language === 'hi';
  const [filterId, setFilterId] = useState<ScamFilterId>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const activeFilter = SCAM_FILTERS.find((f) => f.id === filterId);
    const q = query.trim().toLowerCase();
    return INDIAN_SCAM_CATEGORIES.filter((scam) => {
      if (activeFilter?.matchIds && !activeFilter.matchIds.includes(scam.id)) {
        return false;
      }
      if (!q) return true;
      const hay = [
        scam.title.en,
        scam.title.hi,
        scam.summary.en,
        scam.summary.hi,
        scam.prevention.en,
        scam.prevention.hi,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [filterId, query]);

  return (
    <div className="animate-view-enter mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <p className="cs-kicker">
            {hi ? 'धोखाधड़ी पहचान और बचाव' : 'Fraud awareness & defense guide'}
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {hi ? 'साइबर ठगी जागरूकता केंद्र' : 'Scam Awareness Center'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {hi
              ? 'UPI और QR ठगी, बैंकिंग/KYC धोखाधड़ी, नकली जॉब, निवेश समूह, नकली अधिकारी (डिजिटल अरेस्ट) और APK हमलों की पहचान व बचाव के उपाय।'
              : 'Practical guidance covering UPI & QR-code fraud, banking/KYC scams, fake jobs, investment traps, impersonation, deepfake voice calls, and malicious APKs.'}
          </p>
        </div>
        <div className="cs-core-frame h-[160px] w-full sm:h-[180px] lg:col-span-4">
          <MiniCyberCore3D
            variant="beacon"
            className="h-full w-full"
            label={hi ? '3D रक्षात्मक बीकन' : '3D Defensive Beacon'}
          />
        </div>
      </div>

      {/* Official Reporting Banner */}
      <section className="mt-8 rounded-xl border border-amber-300 bg-amber-50 p-6 dark:border-amber-800 dark:bg-amber-950/40">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-50">
          <PhoneCall className="h-5 w-5 text-amber-700 dark:text-amber-400" aria-hidden="true" />
          {hi ? 'आधिकारिक साइबर अपराध रिपोर्टिंग (भारत)' : 'Official Cybercrime Reporting (India)'}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
          {hi
            ? 'यदि आपके साथ वित्तीय साइबर ठगी हुई है, तो बिना देरी किए अपने बैंक को सूचित करें, राष्ट्रीय साइबर क्राइम हेल्पलाइन 1930 पर कॉल करें और आधिकारिक सरकारी पोर्टल पर शिकायत दर्ज करें।'
            : 'If you experience financial cyber fraud, contact your bank immediately, dial the National Cybercrime Helpline 1930, and file an official complaint on the government portal.'}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-5 text-sm font-semibold">
          <span className="font-mono-code text-base text-slate-900 dark:text-slate-50">
            {hi ? 'हेल्पलाइन: 1930' : 'Helpline: 1930'}
          </span>
          <a
            href="https://cybercrime.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sky-800 underline underline-offset-4 hover:text-sky-900 dark:text-sky-300"
          >
            https://cybercrime.gov.in/
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <a
            href="https://sancharsaathi.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sky-800 underline underline-offset-4 hover:text-sky-900 dark:text-sky-300"
          >
            Sanchar Saathi / Chakshu
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
        <p className="mt-3 text-xs text-slate-700 dark:text-slate-300">
          {hi
            ? 'महत्वपूर्ण: CyberShield AI एक स्वतंत्र शैक्षिक मंच है। यह कभी भी आपकी ओर से पुलिस या सरकारी शिकायत दर्ज नहीं करता।'
            : 'Important: CyberShield AI is an independent educational resource and never submits complaints on your behalf.'}
        </p>
      </section>

      {/* Search + Category Filter Strip */}
      <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div role="tablist" aria-label={hi ? 'ठगी श्रेणी चुनें' : 'Filter scam categories'} className="flex flex-wrap gap-1.5">
          {SCAM_FILTERS.map((f) => {
            const active = filterId === f.id;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilterId(f.id)}
                className={`min-h-[38px] whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-sky-600 text-white dark:bg-cyan-400 dark:text-slate-950'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {f[language]}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <label htmlFor="scam-search" className="sr-only">
            {hi ? 'ठगी प्रकार खोजें' : 'Search scam guides'}
          </label>
          <input
            id="scam-search"
            type="search"
            maxLength={120}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={hi ? 'UPI, QR, जॉब, निवेश खोजें...' : 'Search UPI, QR, jobs, investment...'}
            className="w-full rounded-md border border-slate-300 bg-white py-2 ps-9 pe-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="cs-hairline-card mt-8 p-8 text-center text-sm text-slate-600 dark:text-slate-300">
          {hi ? 'इस खोज से मेल खाने वाली कोई ठगी श्रेणी नहीं मिली।' : 'No scam guides matched your search.'}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {filtered.map((scam) => (
            <Tilt3DCard key={scam.id} maxTilt={3} className="p-6">
              <article>
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">{scam.title[language]}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{scam.summary[language]}</p>

                <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-800">
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {hi ? 'चेतावनी संकेत' : 'Warning signs'}
                  </h3>
                  <ul className="mt-2 list-disc space-y-1 ps-5 text-sm text-slate-700 dark:text-slate-300">
                    {scam.redFlags.map((rf, i) => (
                      <li key={i}>{rf[language]}</li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4">
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {hi ? 'तुरंत क्या करें' : 'What to do'}
                  </h3>
                  <ul className="mt-2 list-disc space-y-1 ps-5 text-sm text-slate-700 dark:text-slate-300">
                    {scam.whatToDo.map((w, i) => (
                      <li key={i}>{w[language]}</li>
                    ))}
                  </ul>
                </div>

                <p className="mt-4 border-t border-slate-200 pt-3 text-xs font-medium text-sky-800 dark:border-slate-800 dark:text-sky-300">
                  {scam.prevention[language]}
                </p>
              </article>
            </Tilt3DCard>
          ))}
        </div>
      )}
    </div>
  );
}
