import { useEffect, useMemo, useRef, useState } from 'react';
import { Globe, Search, X } from 'lucide-react';
import { REGIONAL_RESOURCES, SUPPORTED_LANGUAGES } from '../lib/i18n';
import type { RegionCode } from '../types';

interface LanguagePickerModalProps {
  open: boolean;
  locale: string;
  region: RegionCode;
  onClose: () => void;
  onSelectLocale: (code: string) => void;
  onSelectRegion: (region: RegionCode) => void;
}

export function LanguagePickerModal({
  open,
  locale,
  region,
  onClose,
  onSelectLocale,
  onSelectRegion,
}: LanguagePickerModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery('');
      if (previousFocusRef.current) {
        previousFocusRef.current.focus();
        previousFocusRef.current = null;
      }
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SUPPORTED_LANGUAGES;
    return SUPPORTED_LANGUAGES.filter((l) =>
      `${l.nativeName} ${l.englishName} ${l.code}`.toLowerCase().includes(q)
    );
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/70 p-4 pt-12 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Select language and region"
    >
      <div
        className="flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#0F1724]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
              Language & Region ({SUPPORTED_LANGUAGES.length} languages listed)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close language selector"
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="border-b border-slate-200 px-5 py-3 dark:border-slate-800">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search language (native or English name)..."
              className="w-full rounded-md border border-slate-300 bg-white py-2 ps-9 pe-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            <strong>Honest coverage:</strong> English &amp; Hindi include full lessons; 10 additional languages include core UI translations (Arabic, Urdu &amp; Hebrew enable RTL layout); remaining languages use English fallback for untranslated content.
          </p>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {filtered.map((lang) => {
              const selected = locale === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => {
                    onSelectLocale(lang.code);
                    onClose();
                  }}
                  aria-pressed={selected}
                  className={`flex flex-col items-start rounded-lg border p-3 text-start transition-colors ${
                    selected
                      ? 'border-sky-600 bg-sky-50 dark:border-sky-400 dark:bg-sky-950/60'
                      : 'border-slate-200 bg-white hover:border-sky-400 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-sky-500'
                  }`}
                >
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-50" dir={lang.dir}>
                    {lang.nativeName}
                  </span>
                  <span className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {lang.englishName}
                    {lang.dir === 'rtl' ? ' · RTL' : ''}
                    {' · '}
                    {lang.coverage === 'full'
                      ? 'Full'
                      : lang.coverage === 'ui-core'
                      ? 'UI Core'
                      : 'EN fallback'}
                  </span>
                </button>
              );
            })}
          </div>
          {filtered.length === 0 && (
            <p role="status" className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No languages matched &ldquo;{query}&rdquo;.
            </p>
          )}
          <span className="sr-only" aria-live="polite">
            {filtered.length} languages available
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-3 dark:border-slate-800 dark:bg-slate-950/60">
          <label htmlFor="picker-region" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Country / Reporting Region:
          </label>
          <select
            id="picker-region"
            value={region}
            onChange={(e) => onSelectRegion(e.target.value as RegionCode)}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {REGIONAL_RESOURCES.map((r) => (
              <option key={r.region} value={r.region}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
