import { ExternalLink, FileText, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchIcmaiNews, type IcmaiNewsItem } from '../lib/api';

type CategoryFilter = 'All' | 'Student Update' | 'ICMAI News';

export function UpdatesSection() {
  const [items, setItems] = useState<IcmaiNewsItem[]>([]);
  const [source, setSource] = useState<'live' | 'fallback'>('live');
  const [fetchedAt, setFetchedAt] = useState<string>('');
  const [officialPortalUrl, setOfficialPortalUrl] = useState<string>(
    'https://icmai.in/ClntStudents/UpdateandAnnouncements',
  );
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState<CategoryFilter>('All');

  const loadNews = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const data = await fetchIcmaiNews(forceRefresh);
      setItems(data.items);
      setSource(data.source);
      setFetchedAt(data.fetchedAt);
      if (data.officialPortalUrl) setOfficialPortalUrl(data.officialPortalUrl);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadNews(false);
  }, [loadNews]);

  const filteredItems = useMemo(() => {
    if (category === 'All') return items;
    return items.filter((item) => item.category === category);
  }, [items, category]);

  const formattedSyncTime = useMemo(() => {
    if (!fetchedAt) return '';
    const d = new Date(fetchedAt);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  }, [fetchedAt]);

  return (
    <section
      id="updates"
      className="border-t border-[#DCE4F2] bg-white py-20 dark:border-[#16274A] dark:bg-[#071226]"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#0D47C7] dark:text-[#F5C438]">
              Live Official ICMAI Feed
            </p>
            <h2 className="mt-2 font-serif-display text-3xl font-bold tracking-tight text-[#07142B] sm:text-4xl dark:text-[#F8FAFC]">
              Latest ICMAI News &amp; Student Announcements
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Automatically synced from the official ICMAI announcements and news desk so exam
              timetables, circulars, and institute notices appear here right away.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={refreshing}
              onClick={() => loadNews(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#CBD5E1] bg-[#F5F8FD] px-4 py-2 text-xs font-semibold whitespace-nowrap text-[#07142B] transition-colors hover:border-[#0D47C7] hover:text-[#0D47C7] disabled:opacity-60 dark:border-[#1E335C] dark:bg-[#0A1733] dark:text-slate-100 dark:hover:border-[#F5C438] dark:hover:text-[#F5C438]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Syncing ICMAI...' : 'Refresh ICMAI Feed'}</span>
            </button>

            <a
              href={officialPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D47C7] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#1D5CE6] dark:bg-[#F5C438] dark:text-[#050C1C] dark:hover:bg-[#FDE047]"
            >
              <span>Official ICMAI Portal</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Category Filter Tabs + Sync Metadata */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex rounded-lg border border-[#DCE4F2] bg-[#F5F8FD] p-1 dark:border-[#192B52] dark:bg-[#050C1C]">
            {(['All', 'Student Update', 'ICMAI News'] as CategoryFilter[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setCategory(tab)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  category === tab
                    ? 'bg-[#0D47C7] text-white dark:bg-[#F5C438] dark:text-[#050C1C]'
                    : 'text-slate-600 hover:text-[#07142B] dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {tab === 'All' ? 'All Official Updates' : tab}
              </button>
            ))}
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            <span>{source === 'live' ? 'Synced directly with icmai.in' : 'Cached ICMAI bulletin'}</span>
            {formattedSyncTime && (
              <>
                <span aria-hidden="true"> · </span>
                <span className="tabular-nums">Updated {formattedSyncTime}</span>
              </>
            )}
          </p>
        </div>

        {loading ? (
          <div className="mt-6 space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-20 animate-pulse rounded-xl border border-[#DCE4F2] bg-[#F5F8FD] dark:border-[#192B52] dark:bg-[#0A1733]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
            {error}
          </div>
        ) : (
          <div className="mt-6 divide-y divide-[#DCE4F2] rounded-xl border border-[#DCE4F2] bg-[#F5F8FD] dark:divide-[#192B52] dark:border-[#192B52] dark:bg-[#0A1733]">
            {filteredItems.map((item, idx) => (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.3, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-[#0D47C7] dark:text-[#F5C438]">
                    <span>{item.category}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono-tabular">{item.date}</span>
                    {item.isPdf && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span>Official PDF</span>
                      </>
                    )}
                  </div>
                  <h3 className="mt-1.5 font-serif-display text-lg font-semibold leading-snug text-[#07142B] dark:text-[#F8FAFC]">
                    {item.title}
                  </h3>
                </div>

                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-[#07142B] transition-colors hover:border-[#0D47C7] hover:text-[#0D47C7] dark:border-[#1E335C] dark:bg-[#050C1C] dark:text-slate-100 dark:hover:border-[#F5C438] dark:hover:text-[#F5C438]"
                >
                  {item.isPdf ? (
                    <>
                      <FileText className="h-3.5 w-3.5" />
                      <span>Open Circular</span>
                    </>
                  ) : (
                    <>
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Read Notice</span>
                    </>
                  )}
                </a>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
