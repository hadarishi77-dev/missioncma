import { CheckCircle2, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { submitDoubtInquiry } from '../lib/api';

export function DoubtSupportSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [level, setLevel] = useState('Intermediate');
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await submitDoubtInquiry({ name, email, level, topic, message });
      setSubmitted(true);
      setName('');
      setEmail('');
      setTopic('');
      setMessage('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="doubt-support"
      className="border-t border-[#DCE4F2] bg-[#F5F8FD] py-20 dark:border-[#16274A] dark:bg-[#050C1C]"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="grid items-stretch gap-10 lg:grid-cols-12">
          {/* Left Column: Academic Reading Room Visual & Support Overview */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#0D47C7] dark:text-[#F5C438]">
                Academic Mentorship Desk
              </p>
              <h2 className="mt-2 font-serif-display text-3xl font-bold tracking-tight text-[#07142B] sm:text-4xl dark:text-[#F8FAFC]">
                Doubt Support &amp; Concept Clarification
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Stuck on a standard costing variance adjustment, Ind AS consolidation entry, or GST
                ITC provision? Send your query below or write directly to{' '}
                <a
                  href="mailto:cmahustle17@gmail.com"
                  className="font-semibold text-[#0D47C7] hover:underline dark:text-[#F5C438]"
                >
                  cmahustle17@gmail.com
                </a>
                .
              </p>
            </div>

            <div className="mt-8 overflow-hidden rounded-xl border border-[#DCE4F2] bg-[#07142B] dark:border-[#192B52]">
              {!imgFailed ? (
                <img
                  src="/images/student-study-library.webp"
                  alt="Institutional academic reading room with deep navy timber bookcases, brass desk lamps, and CMA aspirants studying together."
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="aspect-video w-full object-cover"
                />
              ) : (
                <div className="flex aspect-video items-center justify-center bg-gradient-to-br from-[#0A1F47] to-[#050C1C] p-6 text-center text-sm text-[#F5C438]">
                  Mission CMA Academic Study Desk
                </div>
              )}
              <div className="border-t border-[#192B52] bg-[#0A1733] px-5 py-3.5 text-xs text-slate-300">
                Direct Help: cmahustle17@gmail.com · Covers Syllabus 2022 Papers 1–20
              </div>
            </div>
          </div>

          {/* Right Column: Doubt Submission Form */}
          <div className="lg:col-span-7">
            <div className="h-full rounded-xl border border-[#DCE4F2] bg-white p-6 sm:p-8 dark:border-[#192B52] dark:bg-[#0A1733]">
              {submitted ? (
                <div className="flex h-full flex-col items-start justify-center py-8">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-serif-display text-2xl font-bold text-[#07142B] dark:text-[#F8FAFC]">
                    Doubt Query Recorded
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Your academic question has been logged. For urgent assistance, you can also
                    email cmahustle17@gmail.com.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-6 rounded-lg border border-[#CBD5E1] px-4 py-2 text-sm font-medium text-[#07142B] transition-colors hover:border-[#0D47C7] dark:border-[#1E335C] dark:text-slate-100 dark:hover:border-[#F5C438]"
                  >
                    Submit Another Query
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="doubt-name"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        Full Name
                      </label>
                      <input
                        id="doubt-name"
                        type="text"
                        required
                        minLength={2}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Aarav Sharma"
                        className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F5F8FD] px-3.5 py-2.5 text-sm text-[#07142B] placeholder:text-slate-400 focus:border-[#0D47C7] focus:outline-none dark:border-[#1E335C] dark:bg-[#050C1C] dark:text-slate-100 dark:focus:border-[#F5C438]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="doubt-email"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        Email Address
                      </label>
                      <input
                        id="doubt-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F5F8FD] px-3.5 py-2.5 text-sm text-[#07142B] placeholder:text-slate-400 focus:border-[#0D47C7] focus:outline-none dark:border-[#1E335C] dark:bg-[#050C1C] dark:text-slate-100 dark:focus:border-[#F5C438]"
                      />
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="doubt-level"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        CMA Level
                      </label>
                      <select
                        id="doubt-level"
                        value={level}
                        onChange={(e) => setLevel(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F5F8FD] px-3.5 py-2.5 text-sm text-[#07142B] focus:border-[#0D47C7] focus:outline-none dark:border-[#1E335C] dark:bg-[#050C1C] dark:text-slate-100 dark:focus:border-[#F5C438]"
                      >
                        <option value="Foundation">Foundation</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Final">Final</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="doubt-topic"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        Paper &amp; Chapter Topic
                      </label>
                      <input
                        id="doubt-topic"
                        type="text"
                        required
                        minLength={2}
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="e.g. Paper 8 · Standard Costing"
                        className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F5F8FD] px-3.5 py-2.5 text-sm text-[#07142B] placeholder:text-slate-400 focus:border-[#0D47C7] focus:outline-none dark:border-[#1E335C] dark:bg-[#050C1C] dark:text-slate-100 dark:focus:border-[#F5C438]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="doubt-message"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Question Details
                    </label>
                    <textarea
                      id="doubt-message"
                      required
                      minLength={10}
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Describe the numerical step, statutory section, or concept you need clarified..."
                      className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F5F8FD] px-3.5 py-2.5 text-sm text-[#07142B] placeholder:text-slate-400 focus:border-[#0D47C7] focus:outline-none dark:border-[#1E335C] dark:bg-[#050C1C] dark:text-slate-100 dark:focus:border-[#F5C438]"
                    />
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0D47C7] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D5CE6] disabled:opacity-60 dark:bg-[#F5C438] dark:text-[#050C1C] dark:hover:bg-[#FDE047]"
                  >
                    <Send className="h-4 w-4" />
                    <span>{submitting ? 'Submitting Query...' : 'Submit Doubt Query'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
