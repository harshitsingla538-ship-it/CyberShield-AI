import { useState } from 'react';
import { Eye, Globe, Menu, Moon, Search, ShieldCheck, Sun, X } from 'lucide-react';
import { getLanguageMeta, getUiStrings } from '../lib/i18n';
import type { AppView, ThemeMode } from '../types';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  locale: string;
  onOpenLanguagePicker: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  easyReading: boolean;
  onToggleEasyReading: () => void;
  onOpenSearch: () => void;
}

export function Navbar({
  activeView,
  onNavigate,
  locale,
  onOpenLanguagePicker,
  theme,
  onToggleTheme,
  easyReading,
  onToggleEasyReading,
  onOpenSearch,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = getUiStrings(locale);
  const meta = getLanguageMeta(locale);

  const PRIMARY_NAV: { id: AppView; label: string }[] = [
    { id: 'tools', label: t.navTools },
    { id: 'academy', label: t.navAcademy },
    { id: 'labs', label: t.navLabs },
    { id: 'report', label: t.navReport },
    { id: 'certificates', label: t.navCertificates },
  ];

  const SECONDARY_NAV: { id: AppView; label: string }[] = [
    { id: 'workbench', label: locale === 'hi' ? 'कार्यशाला' : 'Workbench' },
    { id: 'solutions', label: locale === 'hi' ? 'आर्किटेक्चर व प्लान' : 'Solutions' },
    { id: 'dashboard', label: t.navDashboard },
    { id: 'hub', label: t.navHub },
    { id: 'global', label: t.navGlobal },
    { id: 'tutor', label: t.navTutor },
    { id: 'scams', label: t.navScams },
    { id: 'careers', label: t.navCareers },
    { id: 'articles', label: t.navArticles },
    { id: 'privacy', label: t.navPrivacy },
  ];

  const handleSelect = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <>
      <header className="cs-header-glass sticky top-0 z-40 h-16">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
          {/* Zone 1: Brand logo mark + wordmark */}
          <button
            type="button"
            onClick={() => handleSelect('home')}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 text-lg font-bold tracking-tight text-slate-900 transition-colors hover:text-sky-600 dark:text-slate-50 dark:hover:text-sky-400"
          >
            <ShieldCheck className="h-5 w-5 text-sky-600 dark:text-cyan-400" aria-hidden="true" />
            CyberShield AI
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6"
          >
            {PRIMARY_NAV.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  data-active={isActive ? 'true' : undefined}
                  className={`cs-nav-link whitespace-nowrap shrink-0 text-sm font-medium ${
                    isActive
                      ? 'text-slate-900 dark:text-slate-50'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA + mobile menu trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleSelect('academy')}
              className="cs-btn-primary hidden sm:inline-flex items-center justify-center whitespace-nowrap shrink-0 px-4 py-2 text-xs font-semibold"
            >
              {t.startLearning}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-md text-slate-700 hover:bg-slate-100 md:hidden dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {/* Non-sticky slim utility strip (keeps sticky chrome <= 64px) */}
      <div className="no-print border-b border-slate-200/80 bg-slate-100/70 dark:border-slate-800/70 dark:bg-[#0A111C]/90">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6">
          <div className="flex flex-wrap items-center gap-3.5">
            <nav
              aria-label="Additional sections"
              className="hidden lg:flex items-center gap-4 text-slate-600 dark:text-slate-300"
            >
              {SECONDARY_NAV.map((item) => {
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 dark:hover:text-slate-50 ${
                      isActive ? 'font-semibold text-sky-700 dark:text-cyan-400' : ''
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
            <span className="text-slate-600 lg:hidden dark:text-slate-300">
              {t.tagline}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Open search (Ctrl+K)"
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-slate-300/80 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-sky-500/60 hover:bg-slate-50 hover:text-slate-900 sm:min-h-0 sm:min-w-0 dark:border-slate-700/80 dark:bg-slate-900/90 dark:text-slate-300 dark:hover:border-cyan-400/50 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t.search}</span>
            </button>

            <button
              type="button"
              onClick={onOpenLanguagePicker}
              aria-label={`Select language (current: ${meta.englishName})`}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-slate-300/80 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-sky-500/60 hover:bg-slate-50 hover:text-slate-900 sm:min-h-0 dark:border-slate-700/80 dark:bg-slate-900/90 dark:text-slate-200 dark:hover:border-cyan-400/50 dark:hover:bg-slate-800"
            >
              <Globe className="h-3.5 w-3.5 text-sky-600 dark:text-cyan-400" aria-hidden="true" />
              <span>{meta.nativeName}</span>
            </button>

            <button
              type="button"
              onClick={onToggleEasyReading}
              aria-pressed={easyReading}
              aria-label="Toggle Easy Reading mode"
              className={`inline-flex min-h-[38px] min-w-[38px] items-center justify-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-medium transition-colors sm:min-h-0 sm:min-w-0 ${
                easyReading
                  ? 'border-sky-600 bg-sky-50 text-sky-800 dark:border-cyan-400 dark:bg-cyan-950/60 dark:text-cyan-200'
                  : 'border-slate-300/80 bg-white text-slate-700 hover:border-sky-500/60 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700/80 dark:bg-slate-900/90 dark:text-slate-300 dark:hover:border-cyan-400/50 dark:hover:bg-slate-800 dark:hover:text-white'
              }`}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t.easyReading}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-md border border-slate-300/80 bg-white text-slate-700 transition-colors hover:border-sky-500/60 hover:bg-slate-50 hover:text-slate-900 sm:h-8 sm:w-8 dark:border-slate-700/80 dark:bg-slate-900/90 dark:text-slate-300 dark:hover:border-cyan-400/50 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" aria-hidden="true" /> : <Moon className="h-3.5 w-3.5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Honest fallback banner when viewing partial/fallback world languages */}
        {meta.code !== 'en' && meta.code !== 'hi' && t.fallbackNotice && (
          <div className="border-t border-slate-200/80 bg-sky-50/70 px-4 py-1.5 text-center text-[11px] text-sky-900 dark:border-slate-800 dark:bg-sky-950/35 dark:text-sky-200">
            {t.fallbackNotice}
          </div>
        )}
      </div>

      {/* Accessible mobile menu drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="no-print border-b border-slate-200 bg-white px-4 py-4 md:hidden dark:border-slate-800 dark:bg-[#0A111C]"
        >
          <div className="grid grid-cols-2 gap-2">
            {[...PRIMARY_NAV, ...SECONDARY_NAV].map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`min-h-[44px] rounded-md px-3 py-2 text-start text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-200'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
}
