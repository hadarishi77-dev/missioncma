import { ArrowRight, BookMarked } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CMA_LEVELS } from '../types/cma';

export function LevelsSection() {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section
      id="levels"
      className="border-t border-[#DCE4F2] bg-white py-20 dark:border-[#16274A] dark:bg-[#071226]"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-[#0D47C7] dark:text-[#F5C438]">
            Three-Stage Curriculum
          </p>
          <h2 className="mt-2 font-serif-display text-3xl font-bold tracking-tight text-[#07142B] sm:text-4xl dark:text-[#F8FAFC]">
            Structured by CMA Level &amp; Syllabus Paper
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            Select your examination stage to browse curated notes, Revision Test Papers, Model Test
            Papers, and past exam solutions mapped directly to the 2022 syllabus.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-3">
          {CMA_LEVELS.map((item, idx) => (
            <motion.article
              key={item.level}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col overflow-hidden rounded-xl border border-[#DCE4F2] bg-[#F5F8FD] dark:border-[#192B52] dark:bg-[#0A1733]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#07142B]">
                {!failedImages[item.level] ? (
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [item.level]: true }))
                    }
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0A1F47] to-[#050C1C] text-[#F5C438]">
                    <BookMarked className="h-10 w-10" />
                  </div>
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#050C1C]/95 via-[#050C1C]/50 to-transparent p-5">
                  <p className="text-xs font-semibold text-[#F5C438]">{item.code}</p>
                  <h3 className="mt-1 font-serif-display text-2xl font-bold text-white">
                    CMA {item.level}
                  </h3>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {item.subtitle}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.summary}
                </p>

                <ul className="mt-5 space-y-2 border-t border-[#DCE4F2] pt-4 text-xs text-slate-700 dark:border-[#192B52] dark:text-slate-300">
                  {item.papers.slice(0, 4).map((paper) => (
                    <li key={paper.code} className="flex items-baseline gap-2">
                      <span className="font-mono-tabular shrink-0 font-semibold text-[#0D47C7] dark:text-[#F5C438]">
                        {paper.code}
                      </span>
                      <span className="truncate">{paper.name}</span>
                    </li>
                  ))}
                  {item.papers.length > 4 && (
                    <li className="text-xs text-slate-500 dark:text-slate-400">
                      + {item.papers.length - 4} more papers in this stage
                    </li>
                  )}
                </ul>

                <div className="mt-6 pt-2">
                  <Link
                    to={`/library?level=${encodeURIComponent(item.level)}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-semibold text-[#07142B] transition-colors hover:border-[#0D47C7] hover:bg-[#0D47C7] hover:text-white dark:border-[#1E335C] dark:bg-[#050C1C] dark:text-[#F8FAFC] dark:hover:border-[#F5C438] dark:hover:bg-[#F5C438] dark:hover:text-[#050C1C]"
                  >
                    <span>Open {item.level} PDFs</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
