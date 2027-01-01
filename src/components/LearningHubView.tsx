import { useMemo, useState } from 'react';
import { BookMarked, RotateCw, Search } from 'lucide-react';
import { DAILY_FACTS, FLASHCARDS, GLOSSARY_ITEMS, MYTH_BUSTERS } from '../data/educationalExtras';
import type { Language } from '../types';

interface LearningHubViewProps {
  language: Language;
  masteredFlashcards: string[];
  onToggleFlashcardMastered: (id: string) => void;
}

export function LearningHubView({
  language,
  masteredFlashcards,
  onToggleFlashcardMastered,
}: LearningHubViewProps) {
  const hi = language === 'hi';
  const [tab, setTab] = useState<'glossary' | 'flashcards' | 'myths' | 'family'>('glossary');
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const daySeed = new Date().getDate() % DAILY_FACTS.length;
  const dailyFact = DAILY_FACTS[daySeed];

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    if (!q) return GLOSSARY_ITEMS;
    return GLOSSARY_ITEMS.filter((item) =>
      `${item.term} ${item.definition.en} ${item.definition.hi}`.toLowerCase().includes(q)
    );
  }, [glossaryQuery]);

  const currentCard = FLASHCARDS[cardIndex];
  const isMastered = masteredFlashcards.includes(currentCard.id);

  return (
    <div className="animate-view-enter mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="max-w-3xl">
        <h1 className="flex items-center gap-2.5 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          <BookMarked className="h-7 w-7 text-sky-600 dark:text-sky-400" aria-hidden="true" />
          {hi ? 'रिसोर्स एवं लर्निंग हब' : 'Resources & Learning Hub'}
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          {hi
            ? 'खोजने योग्य शब्दावली, फ़्लैशकार्ड दोहराव, भ्रम बनाम सच्चाई और परिवार व स्कूल सुरक्षा किट।'
            : 'Searchable bilingual glossary, spaced-repetition flashcards, myth busters, and family/school safety kits.'}
        </p>
      </div>

      {/* Daily Safety Fact */}
      <div className="mt-6 rounded-xl border border-sky-200 bg-sky-50/70 p-5 dark:border-sky-900 dark:bg-sky-950/40">
        <p className="text-xs font-semibold text-sky-800 dark:text-sky-300">
          {hi ? 'आज का सुरक्षा सुझाव' : 'Daily Cybersecurity Tip'}
        </p>
        <p className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">{dailyFact[language]}</p>
      </div>

      {/* Section tabs */}
      <div role="tablist" className="mt-6 flex flex-wrap gap-1.5 border-b border-slate-200 pb-4 dark:border-slate-800">
        {[
          { id: 'glossary' as const, en: 'Glossary', hi: 'शब्दावली' },
          { id: 'flashcards' as const, en: 'Flashcards', hi: 'फ़्लैशकार्ड' },
          { id: 'myths' as const, en: 'Myth Buster', hi: 'भ्रम बनाम सच्चाई' },
          { id: 'family' as const, en: 'Family & School Kit', hi: 'परिवार एवं स्कूल किट' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              tab === t.id
                ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {t[language]}
          </button>
        ))}
      </div>

      {tab === 'glossary' && (
        <section className="mt-6">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <label htmlFor="glossary-search" className="sr-only">
              {hi ? 'शब्द खोजें' : 'Search glossary'}
            </label>
            <input
              id="glossary-search"
              type="search"
              value={glossaryQuery}
              onChange={(e) => setGlossaryQuery(e.target.value)}
              placeholder={hi ? 'शब्द खोजें (जैसे OTP, HTTPS)...' : 'Search terms (e.g. OTP, Passkey)...'}
              className="w-full rounded-md border border-slate-300 bg-white py-2 ps-9 pe-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredGlossary.map((item) => (
              <div key={item.term} className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111A26]">
                <p className="text-xs text-slate-500 dark:text-slate-400">{item.category[language]}</p>
                <h2 className="mt-1 text-base font-bold text-slate-900 dark:text-slate-50">{item.term}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{item.definition[language]}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === 'flashcards' && (
        <section className="mx-auto mt-8 max-w-xl">
          <p className="text-center font-mono-code text-xs text-slate-500 dark:text-slate-400">
            {cardIndex + 1}/{FLASHCARDS.length} · {masteredFlashcards.length}/{FLASHCARDS.length} {hi ? 'तैयार' : 'mastered'}
          </p>
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="mt-4 flex min-h-[220px] w-full flex-col items-center justify-center rounded-xl border border-slate-300 bg-white p-8 text-center transition-colors hover:border-sky-500 dark:border-slate-700 dark:bg-[#111A26]"
          >
            <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
              {flipped ? (hi ? 'उत्तर' : 'Answer') : hi ? 'प्रश्न (पलटने के लिए क्लिक करें)' : 'Prompt (click to flip)'}
            </p>
            <p className="mt-3 text-lg font-semibold text-slate-900 dark:text-slate-50">
              {flipped ? currentCard.back[language] : currentCard.front[language]}
            </p>
            <RotateCw className="mt-5 h-4 w-4 text-slate-400" aria-hidden="true" />
          </button>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setCardIndex((i) => (i - 1 + FLASHCARDS.length) % FLASHCARDS.length);
                setFlipped(false);
              }}
              className="rounded-md border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:text-slate-200"
            >
              {hi ? 'पिछला' : 'Previous'}
            </button>
            <button
              type="button"
              onClick={() => onToggleFlashcardMastered(currentCard.id)}
              className={`rounded-md px-4 py-2 text-xs font-semibold ${
                isMastered
                  ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                  : 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
              }`}
            >
              {isMastered ? (hi ? 'समझ आ गया ✓' : 'Mastered ✓') : hi ? 'तैयार चिह्नित करें (+15 XP)' : 'Mark Got It (+15 XP)'}
            </button>
            <button
              type="button"
              onClick={() => {
                setCardIndex((i) => (i + 1) % FLASHCARDS.length);
                setFlipped(false);
              }}
              className="rounded-md border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:text-slate-200"
            >
              {hi ? 'अगला' : 'Next'}
            </button>
          </div>
        </section>
      )}

      {tab === 'myths' && (
        <section className="mt-6 space-y-4">
          {MYTH_BUSTERS.map((mb, idx) => (
            <div key={idx} className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]">
              <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
                {hi ? 'भ्रम: ' : 'Myth: '}
                {mb.myth[language]}
              </p>
              <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                <strong className="text-emerald-700 dark:text-emerald-400">{hi ? 'सच्चाई: ' : 'Fact: '}</strong>
                {mb.fact[language]}
              </p>
            </div>
          ))}
        </section>
      )}

      {tab === 'family' && (
        <section className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              {hi ? 'पारिवारिक डिजिटल सुरक्षा गाइड' : 'Family Digital Safety Guide'}
            </h2>
            <ul className="mt-3 list-disc space-y-2 ps-5 text-sm text-slate-700 dark:text-slate-300">
              <li>{hi ? 'घर में आपात पुष्टि के लिए एक सरल गुप्त शब्द तय करें।' : 'Agree on a simple family safe-word for unexpected emergency calls.'}</li>
              <li>{hi ? 'बच्चों के साथ बिना डर संदिग्ध संदेश दिखाने का विश्वास बनाएँ।' : 'Encourage children to report suspicious chats without fear of losing devices.'}</li>
              <li>{hi ? 'वरिष्ठ सदस्यों को 1930 और UPI पिन नियम आसान भाषा में समझाएँ।' : 'Walk older family members through 1930 and the UPI QR golden rule.'}</li>
            </ul>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              {hi ? 'स्कूल जागरूकता किट' : 'School Awareness Kit'}
            </h2>
            <ul className="mt-3 list-disc space-y-2 ps-5 text-sm text-slate-700 dark:text-slate-300">
              <li>{hi ? 'छात्रों को 10 मिनट की सुरक्षित पासफ़्रेज़ कार्यशाला करवाएँ।' : 'Run a 10-minute passphrase workshop using made-up examples only.'}</li>
              <li>{hi ? 'लैब सेक्शन में इनबॉक्स फ़िशिंग निरीक्षक को कक्षा में साथ हल करें।' : 'Project the fictional Inbox Phishing Inspector lab for group discussion.'}</li>
              <li>{hi ? 'हमेशा नैतिक सीमाएँ सिखाएँ: बिना लिखित अनुमति कोई परीक्षण नहीं।' : 'Teach ethical boundaries clearly: never test accounts without permission.'}</li>
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
