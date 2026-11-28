import { ArrowRight, Download, Eye, FileText } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchMaterials, formatFileSize, formatShortDate, getMaterialFileUrl } from '../lib/api';
import type { MaterialRecord, StudyLevel } from '../types/cma';

interface LibraryPreviewSectionProps {
  onPreview: (material: MaterialRecord) => void;
}

const FILTER_TABS: Array<{ label: string; value: StudyLevel | '' }> = [
  { label: 'All Levels', value: '' },
  { label: 'Foundation', value: 'Foundation' },
  { label: 'Intermediate', value: 'Intermediate' },
  { label: 'Final', value: 'Final' },
];

export function LibraryPreviewSection({ onPreview }: LibraryPreviewSectionProps) {
  const [selectedLevel, setSelectedLevel] = useState<StudyLevel | ''>('');
  const [materials, setMaterials] = useState<MaterialRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchMaterials({ level: selectedLevel })
      .then((list) => {
        if (active) setMaterials(list.slice(0, 6));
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
  }, [selectedLevel]);

  return (
    <section
      id="library-preview"
      className="border-t border-[#DCE4F2] bg-[#F5F8FD] py-20 dark:border-[#16274A] dark:bg-[#050C1C]"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#0D47C7] dark:text-[#F5C438]">
              Study Library
            </p>
            <h2 className="mt-2 font-serif-display text-3xl font-bold tracking-tight text-[#07142B] sm:text-4xl dark:text-[#F8FAFC]">
              Recent Study Notes, RTPs &amp; Past Papers
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Preview PDFs directly inside your browser or download them for offline revision.
            </p>
          </div>

          <Link
            to="/library"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#0D47C7] px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#1D5CE6] dark:bg-[#F5C438] dark:text-[#050C1C] dark:hover:bg-[#FDE047]"
          >
            <span>Open Full Library</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Interactive Level Tabs */}
        <div className="mt-8 inline-flex flex-wrap rounded-lg border border-[#DCE4F2] bg-white p-1 dark:border-[#192B52] dark:bg-[#0A1733]">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.label}
              type="button"
              onClick={() => setSelectedLevel(tab.value)}
              className={`rounded-md px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                selectedLevel === tab.value
                  ? 'bg-[#0D47C7] text-white dark:bg-[#F5C438] dark:text-[#050C1C]'
                  : 'text-slate-600 hover:text-[#07142B] dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-48 animate-pulse rounded-xl border border-[#DCE4F2] bg-white p-6 dark:border-[#192B52] dark:bg-[#0A1733]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="mt-8 rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
            {error}
          </div>
        ) : materials.length === 0 ? (
          <div className="mt-8 rounded-xl border border-[#DCE4F2] bg-white p-10 text-center dark:border-[#192B52] dark:bg-[#0A1733]">
            <FileText className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-3 text-sm font-medium text-[#07142B] dark:text-[#F8FAFC]">
              No PDFs uploaded for this filter yet.
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Upload study material from the Admin portal to publish it here.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {materials.map((item) => (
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

                  <h3 className="mt-2 font-serif-display text-lg font-semibold leading-snug text-[#07142B] dark:text-[#F8FAFC]">
                    {item.title}
                  </h3>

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
                      onClick={() => onPreview(item)}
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
    </section>
  );
}
