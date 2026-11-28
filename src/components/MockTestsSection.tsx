import { CheckCircle2, Clock, RotateCcw, XCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { MOCK_QUESTIONS, type StudyLevel } from '../types/cma';

const LEVELS: StudyLevel[] = ['Foundation', 'Intermediate', 'Final'];
const DRILL_DURATION_SECONDS = 180; // 3-minute quick concept sprint

export function MockTestsSection() {
  const [selectedLevel, setSelectedLevel] = useState<StudyLevel>('Foundation');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(DRILL_DURATION_SECONDS);
  const [timerRunning, setTimerRunning] = useState(false);

  const questions = useMemo(
    () => MOCK_QUESTIONS.filter((q) => q.level === selectedLevel),
    [selectedLevel],
  );

  useEffect(() => {
    if (!timerRunning || submitted) return;
    if (secondsLeft <= 0) {
      setSubmitted(true);
      setTimerRunning(false);
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, submitted, secondsLeft]);

  function handleSelectLevel(level: StudyLevel) {
    setSelectedLevel(level);
    setAnswers({});
    setSubmitted(false);
    setSecondsLeft(DRILL_DURATION_SECONDS);
    setTimerRunning(false);
  }

  function handleChooseOption(questionId: string, optionIndex: number) {
    if (submitted) return;
    if (!timerRunning) setTimerRunning(true);
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  }

  function handleSubmit() {
    setSubmitted(true);
    setTimerRunning(false);
  }

  function handleReset() {
    setAnswers({});
    setSubmitted(false);
    setSecondsLeft(DRILL_DURATION_SECONDS);
    setTimerRunning(false);
  }

  const score = useMemo(() => {
    return questions.reduce((acc, q) => {
      return acc + (answers[q.id] === q.correctIndex ? 1 : 0);
    }, 0);
  }, [questions, answers]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <section
      id="mock-tests"
      className="border-t border-[#DCE4F2] bg-white py-20 dark:border-[#16274A] dark:bg-[#071226]"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#0D47C7] dark:text-[#F5C438]">
              Interactive Assessment
            </p>
            <h2 className="mt-2 font-serif-display text-3xl font-bold tracking-tight text-[#07142B] sm:text-4xl dark:text-[#F8FAFC]">
              Timed CMA Mock Test Practice
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Attempt objective concept drills modeled on CMA exam patterns. Selecting any option
              starts the countdown timer; submit anytime to inspect worked explanations.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-4">
            <div className="inline-flex items-center gap-2 rounded-lg border border-[#DCE4F2] bg-[#F5F8FD] px-3.5 py-2 text-sm font-medium text-[#07142B] dark:border-[#192B52] dark:bg-[#0A1733] dark:text-[#F8FAFC]">
              <Clock className="h-4 w-4 text-[#0D47C7] dark:text-[#F5C438]" />
              <span className="font-mono-tabular">
                {mins}:{secs}
              </span>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-[#0D47C7] hover:text-[#0D47C7] dark:border-[#1E335C] dark:text-slate-200 dark:hover:border-[#F5C438]"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>
        </div>

        {/* Segmented Level Filter Tabs */}
        <div className="mt-8 inline-flex rounded-lg border border-[#DCE4F2] bg-[#F5F8FD] p-1 dark:border-[#192B52] dark:bg-[#050C1C]">
          {LEVELS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => handleSelectLevel(lvl)}
              className={`rounded-md px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                selectedLevel === lvl
                  ? 'bg-[#0D47C7] text-white dark:bg-[#F5C438] dark:text-[#050C1C]'
                  : 'text-slate-600 hover:text-[#07142B] dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>

        {/* Questions Grid */}
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {questions.map((q, index) => {
            const chosen = answers[q.id];
            const isCorrect = submitted && chosen === q.correctIndex;
            const isWrong = submitted && chosen !== undefined && chosen !== q.correctIndex;

            return (
              <div
                key={q.id}
                className="flex flex-col justify-between rounded-xl border border-[#DCE4F2] bg-[#F5F8FD] p-6 dark:border-[#192B52] dark:bg-[#0A1733]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      Question {index + 1} · {q.paper}
                    </span>
                    {submitted && (
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          isCorrect
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" /> Correct
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3.5 w-3.5" />{' '}
                            {isWrong ? 'Incorrect' : 'Unanswered'}
                          </>
                        )}
                      </span>
                    )}
                  </div>

                  <p className="mt-3 text-sm font-semibold leading-relaxed text-[#07142B] dark:text-[#F8FAFC]">
                    {q.question}
                  </p>

                  <div className="mt-4 space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = chosen === optIdx;
                      const showRight = submitted && optIdx === q.correctIndex;
                      const showWrong = submitted && isSelected && optIdx !== q.correctIndex;

                      let btnStyle =
                        'border-[#DCE4F2] bg-white text-slate-700 hover:border-[#0D47C7] dark:border-[#1E335C] dark:bg-[#050C1C] dark:text-slate-200 dark:hover:border-[#F5C438]';
                      if (showRight) {
                        btnStyle =
                          'border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-200';
                      } else if (showWrong) {
                        btnStyle =
                          'border-rose-600 bg-rose-50 text-rose-900 dark:border-rose-500 dark:bg-rose-950/50 dark:text-rose-200';
                      } else if (isSelected) {
                        btnStyle =
                          'border-[#0D47C7] bg-[#0D47C7]/8 text-[#0D47C7] font-semibold dark:border-[#F5C438] dark:bg-[#F5C438]/15 dark:text-[#FDE68A]';
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={submitted}
                          onClick={() => handleChooseOption(q.id, optIdx)}
                          className={`flex w-full items-center gap-3 rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors ${btnStyle}`}
                        >
                          <span className="font-mono-tabular shrink-0 font-semibold">
                            {String.fromCharCode(65 + optIdx)}.
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {submitted && (
                  <p className="mt-4 border-t border-[#DCE4F2] pt-3 text-xs leading-relaxed text-slate-600 dark:border-[#192B52] dark:text-slate-300">
                    <span className="font-semibold text-[#0D47C7] dark:text-[#F5C438]">
                      Solution:{' '}
                    </span>
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Submit / Result Bar */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#DCE4F2] bg-[#F5F8FD] p-5 dark:border-[#192B52] dark:bg-[#0A1733]">
          <div>
            {submitted ? (
              <p className="text-sm font-semibold text-[#07142B] dark:text-[#F8FAFC]">
                Result:{' '}
                <span className="font-mono-tabular text-[#0D47C7] dark:text-[#F5C438]">
                  {score} / {questions.length}
                </span>{' '}
                correct ({Math.round((score / questions.length) * 100)}%)
              </p>
            ) : (
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Answered{' '}
                <span className="font-mono-tabular font-semibold text-[#07142B] dark:text-[#F8FAFC]">
                  {Object.keys(answers).length} of {questions.length}
                </span>{' '}
                questions in {selectedLevel} drill
              </p>
            )}
          </div>

          {!submitted ? (
            <button
              type="button"
              onClick={handleSubmit}
              className="rounded-lg bg-[#0D47C7] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D5CE6] dark:bg-[#F5C438] dark:text-[#050C1C] dark:hover:bg-[#FDE047]"
            >
              Submit Mock Test
            </button>
          ) : (
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg bg-[#0D47C7] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D5CE6] dark:bg-[#F5C438] dark:text-[#050C1C] dark:hover:bg-[#FDE047]"
            >
              Retake {selectedLevel} Drill
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
