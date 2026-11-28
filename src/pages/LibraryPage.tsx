import { Download, Eye, FileText, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PdfPreviewModal } from '../components/PdfPreviewModal';
import { fetchMaterials, formatFileSize, formatShortDate, getMaterialFileUrl } from '../lib/api';
import {
  ALL_SUBJECTS_BY_LEVEL,
  type MaterialRecord,
  type MaterialType,
  type StudyLevel,
} from '../types/cma';

const LEVELS: Array<{ label: string; value: StudyLevel | '' }> = [
  { label: 'All Levels', value: '' },
  { label: 'Foundation', value: 'Foundation' },
  { label: 'Intermediate', value: 'Intermediate' },
  { label: 'Final', value: 'Final' },
];

const TYPES: Array<{ label: string; value: MaterialType | '' }> = [
  { label: 'All Types', value: '' },
  { label: 'Notes', value: 'Notes' },
  { label: 'RTP', value: 'RTP' },
  { label: 'MTP', value: 'MTP' },
  { label: 'Past Paper', value: 'Past Paper' },
];

export function LibraryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialLevel = (searchParams.get('level') || '') as StudyLevel | '';

  const [level, setLevel] = useState<StudyLevel | ''>(
    ['Foundation', 'Intermediate', 'Final'].includes(initialLevel) ? initialLevel : '',
  );
  const [type, setType] = useState<MaterialType | ''>('');
  const [subject, setSubject] = useState<string>('');
  const [query, setQuery] = useState<string>('');
  const [allMaterials, setAllMaterials] = useState<MaterialRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [previewMaterial, setPreviewMaterial] = useState<MaterialRecord | null>(null);

  useEffect(() => {
    const paramLvl = (searchParams.get('level') || '') as StudyLevel | '';
    if (['Foundation', 'Intermediate', 'Final'].includes(paramLvl)) {
      setLevel(paramLvl);
    }
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchMaterials({ level, type, subject, q: query })
      .then((list) => {
        if (active) setAllMaterials(list);
      })
      .catch((err) => {
        if (active) setError((err as Error).message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [level, type, subject, query]);

  const subjectOptions = useMemo(() => {
    const set = new Set<string>();
    if (level) {
      ALL_SUBJECTS_BY_LEVEL[level].forEach((s) => set.add(s));
    } else {
      Object.values(ALL_SUBJECTS_BY_LEVEL)
        .flat()
        .forEach((s) => set.add(s));
    }
    allMaterials.forEach((m) => set.add(m.subject));
    return Array.from(set);
  }, [level, allMaterials]);

  function handleLevelChange(nextLevel: StudyLevel | '') {
    setLevel(nextLevel);
    setSubject('');
    if (nextLevel) {
      setSearchParams({ level: nextLevel });
    } else {
      setSearchParams({});
    }
  }

  function clearFilters() {
    setLevel('');
    setType('');
    setSubject('');
    setQuery('');
    setSearchParams({});
  }

  const hasFilters = Boolean(level || type || subject || query);

  return (
    <main className="min-h-[calc(100vh-16rem)] bg-[#F5F8FD] py-12 dark:bg-[#050C1C]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        {/* Page Header */}
        <div className="border-b border-[#DCE4F2] pb-8 dark:border-[#16274A]">
          <p className="text-xs font-semibold tracking-wide text-[#0D47C7] dark:text-[#F5C438]">
            Mission CMA Repository
          </p>
          <h1 className="mt-2 font-serif-display text-3xl font-bold tracking-tight text-[#07142B] sm:text-4xl dark:text-[#F8FAFC]">
            Study Material Library
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Search and filter free PDF notes, Revision Test Papers (RTP), Model Test Papers (MTP),
            and past exam solutions across Foundation, Intermediate, and Final.
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="mt-8 space-y-4 rounded-xl border border-[#DCE4F2] bg-white p-5 dark:border-[#192B52] dark:bg-[#0A1733]">
          <div className="grid gap-4 md:grid-cols-12">
            {/* Search Input */}
            <div className="relative md:col-span-6">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                aria-label="Search study materials"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by title, chapter, or paper name..."
                className="w-full rounded-lg border border-[#CBD5E1] bg-[#F5F8FD] py-2.5 pr-4 pl-10 text-sm text-[#07142B] placeholder:text-slate-400 focus:border-[#0D47C7] focus:outline-none dark:border-[#1E335C] dark:bg-[#050C1C] dark:text-slate-100 dark:focus:border-[#F5C438]"
              />
            </div>

            {/* Subject Select */}
            <div className="md:col-span-6">
              <select
                aria-label="Filter by subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-[#F5F8FD] px-3.5 py-2.5 text-sm text-[#07142B] focus:border-[#0D47C7] focus:outline-none dark:border-[#1E335C] dark:bg-[#050C1C] dark:text-slate-100 dark:focus:border-[#F5C438]"
              >
                <option value="">All Subjects / Papers</option>
                {subjectOptions.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#DCE4F2] pt-4 dark:border-[#192B52]">
            {/* Level Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#DCE4F2] bg-[#F5F8FD] p-1 dark:border-[#192B52] dark:bg-[#050C1C]">
              {LEVELS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleLevelChange(item.value)}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    level === item.value
                      ? 'bg-[#0D47C7] text-white dark:bg-[#F5C438] dark:text-[#050C1C]'
                      : 'text-slate-600 hover:text-[#07142B] dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Type Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#DCE4F2] bg-[#F5F8FD] p-1 dark:border-[#192B52] dark:bg-[#050C1C]">
              {TYPES.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setType(item.value)}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    type === item.value
                      ? 'bg-[#0D47C7] text-white dark:bg-[#F5C438] dark:text-[#050C1C]'
                      : 'text-slate-600 hover:text-[#07142B] dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="tabular-nums">
              {loading ? 'Loading repository...' : `${allMaterials.length} PDF files available`}
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 font-medium text-[#0D47C7] hover:underline dark:text-[#F5C438]"
              >
                <X className="h-3.5 w-3.5" />
                Clear all filters
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-48 animate-pulse rounded-xl border border-[#DCE4F2] bg-white dark:border-[#192B52] dark:bg-[#0A1733]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="mt-8 rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
            {error}
          </div>
        ) : allMaterials.length === 0 ? (
          <div className="mt-8 rounded-xl border border-[#DCE4F2] bg-white p-12 text-center dark:border-[#192B52] dark:bg-[#0A1733]">
            <FileText className="mx-auto h-10 w-10 text-slate-400" />
            <h2 className="mt-3 font-serif-display text-xl font-semibold text-[#07142B] dark:text-[#F8FAFC]">
              No matching PDFs found
            </h2>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              Try adjusting your search keywords, level, or material type filters.
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 rounded-lg bg-[#0D47C7] px-4 py-2 text-xs font-semibold text-white dark:bg-[#F5C438] dark:text-[#050C1C]"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {allMaterials.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-[#DCE4F2] bg-white p-6 transition-colors hover:border-[#0D47C7] dark:border-[#192B52] dark:bg-[#0A1733] dark:hover:border-[#F5C438]"
              >
                <div>
                  <div className="text-xs font-semibold text-[#0D47C7] dark:text-[#F5C438]">
                    <span>{item.level}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{item.type}</span>
                  </div>

                  <h2 className="mt-2 font-serif-display text-lg font-semibold leading-snug text-[#07142B] dark:text-[#F8FAFC]">
                    {item.title}
                  </h2>

                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                    {item.subject}
                  </p>
                </div>

                <div className="mt-5 border-t border-[#DCE4F2] pt-4 dark:border-[#192B52]">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="tabular-nums">{formatFileSize(item.file_size)}</span>
                    <span className="tabular-nums">{formatShortDate(item.created_at)}</span>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewMaterial(item)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs font-semibold text-[#07142B] transition-colors hover:border-[#0D47C7] hover:text-[#0D47C7] dark:border-[#1E335C] dark:text-slate-100 dark:hover:border-[#F5C438] dark:hover:text-[#F5C438]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Preview
                    </button>
                    <a
                      href={getMaterialFileUrl(item.id, true)}
                      download={item.file_name}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0D47C7] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D5CE6] dark:bg-[#F5C438] dark:text-[#050C1C] dark:hover:bg-[#FDE047]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <PdfPreviewModal material={previewMaterial} onClose={() => setPreviewMaterial(null)} />
    </main>
  );
}
