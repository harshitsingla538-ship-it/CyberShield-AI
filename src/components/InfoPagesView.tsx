import { useState } from 'react';
import { ArrowLeft, ExternalLink, ShieldCheck } from 'lucide-react';
import { FAQ_ITEMS, TRUSTED_SOURCES } from '../data/educationalExtras';
import { getSafeExternalHref } from '../lib/safeUrl';
import type { AppView, Language } from '../types';

interface InfoPagesViewProps {
  view: AppView;
  language: Language;
  onNavigate: (view: AppView) => void;
}

export function InfoPagesView({ view, language, onNavigate }: InfoPagesViewProps) {
  const hi = language === 'hi';
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');

  const backBtn = (
    <button
      type="button"
      onClick={() => onNavigate('home')}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:underline dark:text-sky-400"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      {hi ? 'होम पर लौटें' : 'Back to home'}
    </button>
  );

  if (view === 'not-found') {
    return (
      <div className="animate-view-enter mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-slate-200 border-t-sky-500/50 bg-white p-8 text-center shadow-xl dark:border-slate-800 dark:border-t-cyan-400/50 dark:bg-[#0d1522]">
          <div className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-50">
            <ShieldCheck className="h-5 w-5 text-sky-600 dark:text-cyan-400" aria-hidden="true" />
            <span>CyberShield AI</span>
          </div>
          <p className="font-mono-code text-sm font-semibold tracking-widest text-sky-600 dark:text-cyan-400">
            HTTP 404
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {hi ? 'यह पृष्ठ नहीं मिला' : 'Page not found'}
          </h1>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            {hi
              ? 'यह पृष्ठ उपलब्ध नहीं है, हटा दिया गया है, या सार्वजनिक पहुँच के लिए प्रतिबंधित है।'
              : 'The page or resource you requested does not exist, was moved, or is not publicly accessible.'}
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-700 dark:bg-cyan-400 dark:text-slate-950 dark:hover:opacity-90"
            >
              {hi ? 'होमपेज पर लौटें' : 'Return to Homepage'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tools')}
              className="rounded-lg border border-slate-300 bg-slate-50 px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-sky-400 dark:border-slate-700 dark:bg-[#131e30] dark:text-slate-100 dark:hover:border-cyan-400/60"
            >
              {hi ? 'सुरक्षा टूल खोलें' : 'Open Safety Tools'}
            </button>
          </div>
          <nav
            aria-label={hi ? 'त्वरित लिंक' : 'Quick links'}
            className="mt-6 flex flex-wrap justify-center gap-4 border-t border-slate-200 pt-5 text-xs font-medium dark:border-slate-800"
          >
            <button type="button" onClick={() => onNavigate('academy')} className="text-sky-700 hover:underline dark:text-cyan-300">
              {hi ? 'अकादमी' : 'Academy'}
            </button>
            <button type="button" onClick={() => onNavigate('workbench')} className="text-sky-700 hover:underline dark:text-cyan-300">
              {hi ? 'वर्कबेंच' : 'Workbench'}
            </button>
            <button type="button" onClick={() => onNavigate('report')} className="text-sky-700 hover:underline dark:text-cyan-300">
              {hi ? 'रिपोर्ट केंद्र' : 'Report Center'}
            </button>
            <button type="button" onClick={() => onNavigate('privacy')} className="text-sky-700 hover:underline dark:text-cyan-300">
              {hi ? 'गोपनीयता' : 'Privacy'}
            </button>
          </nav>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-view-enter mx-auto max-w-4xl px-4 py-10 sm:px-6">
      {backBtn}

      {view === 'about' && (
        <section className="mt-6 space-y-4">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">{hi ? 'हमारे बारे में' : 'About CyberShield AI'}</h1>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {hi
              ? 'CyberShield AI एक निःशुल्क, द्विभाषी (हिंदी और अंग्रेज़ी) साइबर सुरक्षा शिक्षा मंच है जो छात्रों, परिवारों और शुरुआती सीखने वालों को शांत, व्यावहारिक और गोपनीयता-प्रथम सुरक्षा ज्ञान देता है।'
              : 'CyberShield AI is a free, bilingual (English and Hindi) cybersecurity education platform built to give students, families, and beginners calm, practical, privacy-first safety literacy.'}
          </p>
        </section>
      )}

      {view === 'terms' && (
        <section className="mt-6 space-y-4">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">{hi ? 'नियम और शर्तें' : 'Terms & Conditions'}</h1>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {hi
              ? 'यह मंच केवल शैक्षिक उपयोग के लिए प्रदान किया जाता है। सभी लैब काल्पनिक और रक्षात्मक हैं। बिना लिखित अनुमति किसी वास्तविक वेबसाइट या खाते का परीक्षण सख्त वर्जित है।'
              : 'This platform is provided solely for lawful educational use. All simulations are fictional and defensive. Never test websites, networks, or accounts without explicit written authorization.'}
          </p>
        </section>
      )}

      {view === 'disclaimer' && (
        <section className="mt-6 space-y-4">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">{hi ? 'शैक्षिक अस्वीकरण' : 'Educational Disclaimer'}</h1>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {hi
              ? 'URL, फ़िशिंग और पासवर्ड टूल केवल ऑफ़लाइन शैक्षिक संकेत प्रदान करते हैं—ये किसी लिंक या फ़ाइल के सुरक्षित होने की गारंटी नहीं देते और एंटीवायरस या सरकारी एजेंसी की जाँच का स्थान नहीं लेते।'
              : 'The URL, phishing, and password checkers execute educational heuristics only. They never guarantee safety, do not scan live malware, and do not replace professional security tools or official advisories.'}
          </p>
        </section>
      )}

      {view === 'accessibility' && (
        <section className="mt-6 space-y-4">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">{hi ? 'सुलभता वक्तव्य' : 'Accessibility Statement'}</h1>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {hi
              ? 'हम WCAG 2.2 AA मानकों का लक्ष्य रखते हैं: कीबोर्ड नेविगेशन, स्पष्ट फ़ोकस रिंग, स्किप-लिंक, स्क्रीन-रीडर लेबल, उच्च कंट्रास्ट, आसान पठन मोड और prefers-reduced-motion समर्थन शामिल है।'
              : 'We aim for WCAG 2.2 AA usability with semantic landmarks, keyboard navigation, visible focus rings, skip links, accessible form labels, Easy Reading mode, light/dark themes, and reduced-motion support.'}
          </p>
        </section>
      )}

      {view === 'security-policy' && (
        <section className="mt-6 space-y-4">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">{hi ? 'सुरक्षा प्रकटीकरण नीति' : 'Security Disclosure Policy'}</h1>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {hi
              ? 'यह ऐप केवल आपके ब्राउज़र में चलता है और इसमें कोई निजी बैकएंड डेटाबेस या यूज़र पासवर्ड संग्रहण नहीं है। कृपया कभी भी अनधिकृत परीक्षण न करें और कोई तकनीकी कमी दिखे तो सीधे प्रोजेक्ट रिपॉज़िटरी में सूचित करें।'
              : 'This static frontend collects no passwords or server-side accounts. Please test responsibly and report security defects through the project repository issue tracker without accessing other users’ data.'}
          </p>
        </section>
      )}

      {view === 'sources' && (
        <section className="mt-6 space-y-4">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">{hi ? 'विश्वसनीय स्रोत एवं संदर्भ' : 'Sources & References'}</h1>
          <div className="space-y-3">
            {TRUSTED_SOURCES.map((s) => {
              const safeHref = getSafeExternalHref(s.url);
              return (
                <div key={s.url} className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111A26]">
                  {safeHref ? (
                    <a href={safeHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-sky-700 hover:underline dark:text-sky-400">
                      {s.name}
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{s.name}</span>
                  )}
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{s.desc[language]}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {view === 'changelog' && (
        <section className="mt-6 space-y-4">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">{hi ? 'परिवर्तन लॉग' : 'Changelog'}</h1>
          <ul className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-700 dark:border-slate-800 dark:bg-[#111A26] dark:text-slate-300">
            <li><strong className="font-mono-code text-slate-900 dark:text-slate-100">v2.0</strong> — {hi ? '16 द्विभाषी कोर्स, 10 भारतीय ठगी श्रेणियाँ, 7 करियर रोडमैप, लर्निंग हब, डैशबोर्ड और ग्लोबल सर्च जोड़े गए।' : 'Added 16 bilingual courses, 10 Indian scam categories, 7 career roadmaps, Learning Hub, Dashboard, and global search.'}</li>
            <li><strong className="font-mono-code text-slate-900 dark:text-slate-100">v1.0</strong> — {hi ? '8 गोपनीयता-प्रथम सुरक्षा टूल, 4 लैब, ऑफ़लाइन ट्यूटर और PDF प्रमाण पत्र लॉन्च।' : 'Initial release with 8 privacy-first tools, 4 defensive labs, offline tutor, and client-side PDF certificates.'}</li>
          </ul>
        </section>
      )}

      {view === 'faq' && (
        <section className="mt-6 space-y-4">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">{hi ? 'अक्सर पूछे जाने वाले प्रश्न' : 'Frequently Asked Questions'}</h1>
          <div className="space-y-3">
            {FAQ_ITEMS.map((item, i) => (
              <div key={i} className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111A26]">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{item.q[language]}</h2>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{item.a[language]}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {view === 'contact' && (
        <section className="mt-6 space-y-4">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">{hi ? 'संपर्क और सुझाव' : 'Contact & Feedback'}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {hi
              ? 'बैकएंड ईमेल सेवा उपलब्ध न होने के कारण यह फ़ॉर्म कोई संदेश सर्वर पर नहीं भेजता। साइबर ठगी की रिपोर्ट के लिए कृपया 1930 या https://cybercrime.gov.in/ का उपयोग करें।'
              : 'Because no backend mail server is configured on this static deployment, this form does not transmit messages over the internet. To report cybercrime in India, dial 1930 or visit https://cybercrime.gov.in/.'}
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (feedbackText.trim()) setFeedbackSent(true);
            }}
            className="max-w-lg space-y-3 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]"
          >
            <label htmlFor="fb-note" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
              {hi ? 'स्थानीय सुझाव नोट (पासवर्ड या निजी विवरण न लिखें)' : 'Local feedback note (do not enter passwords or private data)'}
            </label>
            <textarea
              id="fb-note"
              rows={4}
              maxLength={2000}
              value={feedbackText}
              onChange={(e) => {
                setFeedbackText(e.target.value);
                setFeedbackSent(false);
              }}
              className="w-full rounded-md border border-slate-300 bg-white p-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <button type="submit" className="rounded-md bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950">
              {hi ? 'नोट सत्यापित करें' : 'Prepare Feedback Note'}
            </button>
            {feedbackSent && (
              <p role="status" className="text-xs text-emerald-700 dark:text-emerald-400">
                {hi ? 'नोट केवल स्थानीय स्तर पर तैयार हुआ—कहीं भेजा नहीं गया है।' : 'Prepared locally only—no message was sent because no backend is attached.'}
              </p>
            )}
          </form>
        </section>
      )}
    </div>
  );
}
