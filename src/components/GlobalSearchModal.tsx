import { useEffect, useMemo, useRef, useState } from 'react';
import { Clock, Search, Trash2, X } from 'lucide-react';
import { COURSES } from '../data/courses';
import {
  buildSearchIndex,
  SEARCH_SUGGESTIONS,
  searchPlatform,
  type SearchCategory,
} from '../lib/searchEngine';
import type { AppView, Language, ToolId } from '../types';

interface GlobalSearchModalProps {
  open: boolean;
  language: Language;
  recentSearches: string[];
  onSaveRecentSearch: (q: string) => void;
  onClearRecentSearches: () => void;
  onClose: () => void;
  onNavigate: (view: AppView) => void;
  onOpenTool: (tool: ToolId) => void;
}

const CATEGORIES: { id: SearchCategory; en: string; hi: string }[] = [
  { id: 'all', en: 'All', hi: 'सभी' },
  { id: 'tool', en: 'Tools', hi: 'टूल' },
  { id: 'course', en: 'Courses', hi: 'कोर्स' },
  { id: 'lesson', en: 'Lessons', hi: 'पाठ' },
  { id: 'scam', en: 'Scams', hi: 'ठगी' },
  { id: 'lab', en: 'Labs', hi: 'लैब' },
  { id: 'career', en: 'Careers', hi: 'करियर' },
  { id: 'glossary', en: 'Glossary', hi: 'शब्दावली' },
  { id: 'guide', en: 'Guides', hi: 'गाइड' },
  { id: 'faq', en: 'FAQ', hi: 'FAQ' },
];

export function GlobalSearchModal({
  open,
  language,
  recentSearches,
  onSaveRecentSearch,
  onClearRecentSearches,
  onClose,
  onNavigate,
  onOpenTool,
}: GlobalSearchModalProps) {
  const hi = language === 'hi';
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<SearchCategory>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const index = useMemo(() => buildSearchIndex(), []);

  useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery('');
      setCategory('all');
      if (previousFocusRef.current) {
        previousFocusRef.current.focus();
        previousFocusRef.current = null;
      }
    }
  }, [open]);

  const results = useMemo(
    () => searchPlatform(index, query, category, language, 24),
    [index, query, category, language]
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query, category]);

  const activateResult = (item: (typeof results)[number]) => {
    const trimmed = query.trim();
    if (trimmed) onSaveRecentSearch(trimmed);
    if (item.toolId) {
      onOpenTool(item.toolId);
    } else {
      onNavigate(item.view);
    }
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length ? (prev - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      activateResult(results[activeIndex]);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/70 p-4 pt-12 backdrop-blur-xs"
      onClick={onClose}
      onKeyDown={handleKeyDown}
      role="dialog"
      aria-modal="true"
      aria-label={hi ? 'आंतरिक प्लेटफ़ॉर्म खोज' : 'Internal platform search'}
    >
      <div
        className="flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#0F1724]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Row */}
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              hi
                ? `टूल, ${COURSES.length} कोर्स, पाठ, ठगी, लैब, करियर या FAQ खोजें...`
                : `Search tools, ${COURSES.length} courses, lessons, scams, labs, careers, or FAQ...`
            }
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={hi ? 'खोज बंद करें' : 'Close search'}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Category Filter Strip */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-slate-200 px-4 py-2.5 dark:border-slate-800">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                category === c.id
                  ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {c[language]}
            </button>
          ))}
        </div>

        {/* Suggestions & Recent Searches */}
        {!query.trim() && (
          <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
            {recentSearches.length > 0 && (
              <div className="mb-3">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {hi ? 'हाल की खोजें' : 'Recent searches'}
                  </span>
                  <button
                    type="button"
                    onClick={onClearRecentSearches}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    {hi ? 'हटाएँ' : 'Clear'}
                  </button>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {recentSearches.map((rs) => (
                    <button
                      key={rs}
                      type="button"
                      onClick={() => setQuery(rs)}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:border-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                    >
                      {rs}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="flex flex-wrap gap-1.5">
              {SEARCH_SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setQuery(s)}
                  className="rounded-md bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-800 hover:bg-sky-100 dark:bg-sky-950/60 dark:text-sky-300"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        <ul className="flex-1 overflow-y-auto py-2" role="listbox">
          {results.length === 0 ? (
            <li className="px-4 py-8 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {hi ? 'कोई परिणाम नहीं मिला। नीचे दिए गए शब्द आज़माएँ:' : 'No internal results found. Try one of these topics:'}
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {SEARCH_SUGGESTIONS.slice(0, 5).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setCategory('all');
                      setQuery(s);
                    }}
                    className="rounded-md border border-slate-300 px-3 py-1 text-xs font-semibold text-sky-700 dark:border-slate-700 dark:text-sky-400"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </li>
          ) : (
            results.map((item, idx) => (
              <li key={item.id} role="option" aria-selected={idx === activeIndex}>
                <button
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => activateResult(item)}
                  className={`flex w-full items-start justify-between gap-4 px-4 py-2.5 text-start transition-colors ${
                    idx === activeIndex
                      ? 'bg-sky-50 dark:bg-sky-950/50'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-900/60'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {hi ? item.titleHi : item.titleEn}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {hi ? item.snippetHi : item.snippetEn}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-medium capitalize text-sky-700 dark:text-sky-400">
                    {item.category}
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>

        {/* Honest distinction notice */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-2 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
          <span>
            {hi
              ? 'आंतरिक प्लेटफ़ॉर्म खोज (टाइपो-सहनशील, ऑफ़लाइन) — यह पूरे इंटरनेट की खोज नहीं है।'
              : 'Internal platform search only (typo-tolerant, offline) — does not search the external web.'}
          </span>
          <span className="font-mono-code">↑↓ Enter · Esc</span>
        </div>
      </div>
    </div>
  );
}
