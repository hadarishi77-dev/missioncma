import { Moon, Sun, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

export function Navbar() {
  const [dark, setDark] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false,
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('mission-cma-theme', next ? 'dark' : 'light');
    } catch {
      // ignore storage failure
    }
  }

  function handleSectionJump(hash: string) {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate(`/${hash}`);
      return;
    }
    const target = document.getElementById(hash.replace('#', ''));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <header className="sticky top-0 z-40 h-16 w-full border-b border-[#DCE4F2]/90 bg-[#F5F8FD]/90 backdrop-blur-md dark:border-[#16274A] dark:bg-[#050C1C]/90">
      <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6">
        {/* Zone 1: Brand lockup */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-3 whitespace-nowrap text-[#07142B] dark:text-[#F8FAFC]"
        >
          <img
            src="/logo.png"
            alt="Mission CMA powered by Cma_hustlee Logo"
            className="h-10 w-10 shrink-0 rounded-lg border border-[#0D47C7]/25 object-contain dark:border-[#F5C438]/35"
          />
          <span className="font-serif-display text-xl font-semibold tracking-tight whitespace-nowrap">
            Mission CMA
          </span>
        </Link>

        {/* Zone 2: Concise single-line nav links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex dark:text-slate-300"
        >
          <button
            type="button"
            onClick={() => handleSectionJump('#levels')}
            className="shrink-0 whitespace-nowrap underline-offset-4 transition-colors hover:text-[#0D47C7] hover:underline dark:hover:text-[#F5C438]"
          >
            Levels
          </button>
          <button
            type="button"
            onClick={() => handleSectionJump('#mock-tests')}
            className="shrink-0 whitespace-nowrap underline-offset-4 transition-colors hover:text-[#0D47C7] hover:underline dark:hover:text-[#F5C438]"
          >
            Mock Tests
          </button>
          <button
            type="button"
            onClick={() => handleSectionJump('#doubt-support')}
            className="shrink-0 whitespace-nowrap underline-offset-4 transition-colors hover:text-[#0D47C7] hover:underline dark:hover:text-[#F5C438]"
          >
            Doubt Support
          </button>
          <button
            type="button"
            onClick={() => handleSectionJump('#updates')}
            className="shrink-0 whitespace-nowrap underline-offset-4 transition-colors hover:text-[#0D47C7] hover:underline dark:hover:text-[#F5C438]"
          >
            ICMAI News
          </button>
          <Link
            to="/admin"
            className="shrink-0 whitespace-nowrap underline-offset-4 transition-colors hover:text-[#0D47C7] hover:underline dark:hover:text-[#F5C438]"
          >
            Admin
          </Link>
        </nav>

        {/* Zone 3: Primary action + theme switch */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white text-[#07142B] transition-colors hover:border-[#0D47C7] hover:text-[#0D47C7] dark:border-[#1E335C] dark:bg-[#0A1733] dark:text-slate-200 dark:hover:border-[#F5C438] dark:hover:text-[#F5C438]"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link
            to="/library"
            className="hidden shrink-0 items-center justify-center rounded-lg bg-[#0D47C7] px-4 py-2 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#1D5CE6] sm:inline-flex dark:bg-[#F5C438] dark:text-[#050C1C] dark:hover:bg-[#FDE047]"
          >
            Study Library
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white text-[#07142B] md:hidden dark:border-[#1E335C] dark:bg-[#0A1733] dark:text-slate-200"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-b border-[#DCE4F2] bg-[#F5F8FD] px-4 py-4 md:hidden dark:border-[#16274A] dark:bg-[#050C1C]">
          <nav className="flex flex-col gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            <Link
              to="/library"
              className="rounded-lg bg-[#0D47C7] px-4 py-2.5 text-center font-semibold text-white dark:bg-[#F5C438] dark:text-[#050C1C]"
            >
              Study Library
            </Link>
            <button
              type="button"
              onClick={() => handleSectionJump('#levels')}
              className="rounded-lg px-3 py-2 text-left hover:bg-slate-200/60 dark:hover:bg-slate-800/60"
            >
              Levels
            </button>
            <button
              type="button"
              onClick={() => handleSectionJump('#mock-tests')}
              className="rounded-lg px-3 py-2 text-left hover:bg-slate-200/60 dark:hover:bg-slate-800/60"
            >
              Mock Tests
            </button>
            <button
              type="button"
              onClick={() => handleSectionJump('#doubt-support')}
              className="rounded-lg px-3 py-2 text-left hover:bg-slate-200/60 dark:hover:bg-slate-800/60"
            >
              Doubt Support
            </button>
            <button
              type="button"
              onClick={() => handleSectionJump('#updates')}
              className="rounded-lg px-3 py-2 text-left hover:bg-slate-200/60 dark:hover:bg-slate-800/60"
            >
              ICMAI News
            </button>
            <Link
              to="/admin"
              className="rounded-lg px-3 py-2 text-left hover:bg-slate-200/60 dark:hover:bg-slate-800/60"
            >
              Admin Portal
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
