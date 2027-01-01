import type { AppView, Language } from '../types';

interface FooterProps {
  language: Language;
  onNavigate: (view: AppView) => void;
}

export function Footer({ language, onNavigate }: FooterProps) {
  const hi = language === 'hi';
  return (
    <footer className="cs-footer-horizon no-print relative z-10 mt-20 bg-white/92 dark:bg-[#050910]/94">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <p className="text-base font-bold text-slate-900 dark:text-slate-50">CyberShield AI</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {hi ? 'सीखें। अभ्यास करें। सुरक्षित रहें।' : 'Learn. Practice. Protect.'}
            </p>
            <p className="mt-4 max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {hi
                ? 'यह एक निःशुल्क, स्वतंत्र और गोपनीयता-प्रथम साइबर सुरक्षा शिक्षा मंच है। सभी जाँच टूल केवल आपके ब्राउज़र में चलते हैं। कोई भी पासवर्ड या संदेश कहीं भेजा या सहेजा नहीं जाता।'
                : 'Free, independent, privacy-first cybersecurity education. Safety checks run locally inside your browser—passwords and pasted messages are never uploaded or stored.'}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {hi ? 'प्लेटफ़ॉर्म' : 'Platform'}
            </p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <button type="button" onClick={() => onNavigate('tools')} className="cs-footer-link hover:text-slate-900 dark:hover:text-slate-100">
                  {hi ? 'सुरक्षा टूल' : 'Safety Tools'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('workbench')} className="cs-footer-link hover:text-slate-900 dark:hover:text-slate-100">
                  {hi ? 'सुरक्षा कार्यशाला एवं IR' : 'Security Workbench & IR'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('solutions')} className="cs-footer-link hover:text-slate-900 dark:hover:text-slate-100">
                  {hi ? 'आर्किटेक्चर एवं संस्करण' : 'Solutions, Architecture & Plans'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('academy')} className="cs-footer-link hover:text-slate-900 dark:hover:text-slate-100">
                  {hi ? 'साइबर अकादमी' : 'CyberShield Academy'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('labs')} className="cs-footer-link hover:text-slate-900 dark:hover:text-slate-100">
                  {hi ? 'इंटरैक्टिव लैब' : 'Virtual Labs'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('tutor')} className="cs-footer-link hover:text-slate-900 dark:hover:text-slate-100">
                  {hi ? 'ऑफ़लाइन साइबर ट्यूटर' : 'Offline Cyber Tutor'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('report')} className="cs-footer-link hover:text-slate-900 dark:hover:text-slate-100">
                  {hi ? 'ठगी रिपोर्टिंग केंद्र' : 'Scam Reporting Center'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('global')} className="cs-footer-link hover:text-slate-900 dark:hover:text-slate-100">
                  {hi ? 'ग्लोबल जागरूकता केंद्र' : 'Global Awareness Center'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('privacy')} className="cs-footer-link hover:text-slate-900 dark:hover:text-slate-100">
                  {hi ? 'गोपनीयता एवं सीमाएँ' : 'Privacy & Limitations'}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {hi ? 'आधिकारिक सहायता (भारत)' : 'Official Help (India)'}
            </p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                {hi ? 'राष्ट्रीय हेल्पलाइन: ' : 'National Helpline: '}
                <strong className="font-mono-code text-slate-900 dark:text-slate-100">1930</strong>
              </li>
              <li>
                <a
                  href="https://sancharsaathi.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-slate-300 underline-offset-4 hover:text-sky-600 dark:decoration-slate-600 dark:hover:text-sky-400"
                >
                  sancharsaathi.gov.in
                </a>
              </li>
              <li>
                <a
                  href="https://cybercrime.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-slate-300 underline-offset-4 hover:text-sky-600 dark:decoration-slate-600 dark:hover:text-sky-400"
                >
                  cybercrime.gov.in
                </a>
              </li>
              <li>
                <a
                  href="https://www.cert-in.org.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-slate-300 underline-offset-4 hover:text-sky-600 dark:decoration-slate-600 dark:hover:text-sky-400"
                >
                  CERT-In
                </a>
              </li>
              <li className="pt-1 text-xs text-slate-500 dark:text-slate-400">
                {hi
                  ? 'CyberShield AI आपकी ओर से कोई शिकायत दर्ज नहीं करता।'
                  : 'CyberShield AI never submits complaints on your behalf.'}
              </li>
            </ul>
          </div>
        </div>

        <div className="cs-hairline-divider mt-8 flex flex-wrap gap-x-5 gap-y-2 pt-6 text-xs text-slate-600 dark:text-slate-400">
          {[
            { id: 'about' as AppView, en: 'About', hi: 'परिचय' },
            { id: 'faq' as AppView, en: 'FAQ', hi: 'प्रश्न' },
            { id: 'sources' as AppView, en: 'Sources & References', hi: 'स्रोत' },
            { id: 'terms' as AppView, en: 'Terms', hi: 'नियम' },
            { id: 'disclaimer' as AppView, en: 'Disclaimer', hi: 'अस्वीकरण' },
            { id: 'accessibility' as AppView, en: 'Accessibility', hi: 'सुलभता' },
            { id: 'security-policy' as AppView, en: 'Security Policy', hi: 'सुरक्षा नीति' },
            { id: 'changelog' as AppView, en: 'Changelog', hi: 'परिवर्तन लॉग' },
            { id: 'contact' as AppView, en: 'Feedback', hi: 'सुझाव' },
          ].map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => onNavigate(link.id)}
              className="cs-footer-link hover:text-slate-900 dark:hover:text-slate-100"
            >
              {link[language]}
            </button>
          ))}
        </div>

        <div className="cs-hairline-divider mt-6 flex flex-wrap items-center justify-between gap-4 pt-6 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} CyberShield AI · {hi ? 'शैक्षिक उपयोग के लिए स्वतंत्र मंच' : 'Independent Educational Platform'}</p>
          <p>{hi ? 'कोई ट्रैकिंग नहीं · कोई विज्ञापन नहीं' : 'No tracking · No ads · Browser-local privacy'}</p>
        </div>
      </div>
    </footer>
  );
}
