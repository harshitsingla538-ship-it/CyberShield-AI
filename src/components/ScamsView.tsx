import { ExternalLink, PhoneCall } from 'lucide-react';
import { INDIAN_SCAM_CATEGORIES } from '../data/scamsAndLabs';
import type { Language } from '../types';

interface ScamsViewProps {
  language: Language;
}

export function ScamsView({ language }: ScamsViewProps) {
  const hi = language === 'hi';
  return (
    <div className="animate-view-enter mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          {hi ? 'भारतीय साइबर ठगी जागरूकता' : 'Indian Cyber Scam Awareness'}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {hi
            ? 'भारत में प्रचलित मुख्य ऑनलाइन ठगी तरीकों की पहचान, तुरंत उठाए जाने वाले कदम और परिवार के बचाव के सरल उपाय।'
            : 'Practical, beginner-friendly guidance on major cyber scam categories affecting users across India.'}
        </p>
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

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        {INDIAN_SCAM_CATEGORIES.map((scam) => (
          <article
            key={scam.id}
            className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]"
          >
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">{scam.title[language]}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{scam.summary[language]}</p>

            <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-800">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                {hi ? 'चेतावनी संकेत' : 'Warning signs'}
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
                {scam.redFlags.map((rf, i) => (
                  <li key={i}>{rf[language]}</li>
                ))}
              </ul>
            </div>

            <div className="mt-4">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                {hi ? 'तुरंत क्या करें' : 'What to do'}
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
                {scam.whatToDo.map((w, i) => (
                  <li key={i}>{w[language]}</li>
                ))}
              </ul>
            </div>

            <p className="mt-4 border-t border-slate-200 pt-3 text-xs font-medium text-sky-800 dark:border-slate-800 dark:text-sky-300">
              {scam.prevention[language]}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
