import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer
      id="contact"
      className="border-t border-[#DCE4F2] bg-white py-14 text-slate-600 dark:border-[#16274A] dark:bg-[#050C1C] dark:text-slate-400"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-3 text-[#07142B] dark:text-[#F8FAFC]">
              <img
                src="/logo.png"
                alt="Mission CMA powered by Cma_hustlee Logo"
                className="h-11 w-11 rounded-lg border border-[#0D47C7]/20 object-contain dark:border-[#F5C438]/30"
                loading="lazy"
              />
              <span className="font-serif-display text-xl font-semibold tracking-tight">
                Mission CMA
              </span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed">
              Structured, free-to-access study notes, revision test papers, model question banks,
              timed mock tests, and live ICMAI announcements curated for CMA aspirants.
            </p>
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
              Admin Help &amp; Academic Desk:{' '}
              <a
                href="mailto:cmahustle17@gmail.com"
                className="font-semibold text-[#0D47C7] hover:underline dark:text-[#F5C438]"
              >
                cmahustle17@gmail.com
              </a>
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#07142B] dark:text-[#F8FAFC]">
              Study Levels
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  to="/library?level=Foundation"
                  className="transition-colors hover:text-[#0D47C7] dark:hover:text-[#F5C438]"
                >
                  CMA Foundation
                </Link>
              </li>
              <li>
                <Link
                  to="/library?level=Intermediate"
                  className="transition-colors hover:text-[#0D47C7] dark:hover:text-[#F5C438]"
                >
                  CMA Intermediate
                </Link>
              </li>
              <li>
                <Link
                  to="/library?level=Final"
                  className="transition-colors hover:text-[#0D47C7] dark:hover:text-[#F5C438]"
                >
                  CMA Final
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#07142B] dark:text-[#F8FAFC]">
              Portal
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  to="/library"
                  className="transition-colors hover:text-[#0D47C7] dark:hover:text-[#F5C438]"
                >
                  Study Library
                </Link>
              </li>
              <li>
                <Link
                  to="/#mock-tests"
                  className="transition-colors hover:text-[#0D47C7] dark:hover:text-[#F5C438]"
                >
                  Mock Tests
                </Link>
              </li>
              <li>
                <Link
                  to="/#updates"
                  className="transition-colors hover:text-[#0D47C7] dark:hover:text-[#F5C438]"
                >
                  ICMAI Live Updates
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="transition-colors hover:text-[#0D47C7] dark:hover:text-[#F5C438]"
                >
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-4 border-t border-[#DCE4F2] pt-6 text-xs dark:border-[#16274A] sm:flex-row sm:items-center">
          <p className="font-medium text-slate-700 dark:text-slate-300">
            Mission CMA is an independent study portal, not the official website of the Institute
            of Cost Accountants of India.
          </p>
          <p className="shrink-0 whitespace-nowrap text-slate-500">
            © {new Date().getFullYear()} Mission CMA · Powered by Cma_hustlee
          </p>
        </div>
      </div>
    </footer>
  );
}
