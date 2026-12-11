"use client";

import { useEffect, useRef } from "react";
import { summarize } from "@/lib/quiz/session";
import type { Answer, JobBank, SessionQuestion } from "@/lib/quiz/types";

interface SessionSummaryProps {
  bank: JobBank;
  session: SessionQuestion[];
  answers: Answer[];
  onPracticeAgain: () => void;
  onChangeSettings: () => void;
}

// `why` strings start with "Correct." / "Incorrect."; the labels around them already say so.
const stripVerdict = (why: string) => why.replace(/^(In)?correct\.\s*/i, "");

export function SessionSummary({
  bank,
  session,
  answers,
  onPracticeAgain,
  onChangeSettings,
}: SessionSummaryProps) {
  const summary = summarize(session, answers);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Announce the result and put the reader at the top of it.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const topicOrder = new Map(bank.topics.map((t, i) => [t.id, i]));
  const byTopic = [...summary.byTopic].sort(
    (a, b) => (topicOrder.get(a.topic) ?? 0) - (topicOrder.get(b.topic) ?? 0),
  );
  const label = (id: string) => bank.topics.find((t) => t.id === id)?.label ?? id;

  return (
    <section className="mt-8" aria-labelledby="summary-heading">
      <h2
        id="summary-heading"
        ref={headingRef}
        tabIndex={-1}
        className="text-balance text-[clamp(2.2rem,8vw,3.5rem)] font-bold leading-[1] tracking-[-0.02em] [font-stretch:85%] focus:outline-none"
      >
        You got {summary.correct} of {summary.total} right
      </h2>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onPracticeAgain}
          className="inline-flex min-h-14 items-center justify-center rounded-xl bg-cobalt px-8 text-lg font-semibold text-white transition-colors hover:bg-cobalt-deep"
        >
          Practice again
        </button>
        <button
          type="button"
          onClick={onChangeSettings}
          className="inline-flex min-h-14 items-center justify-center rounded-xl border-2 border-ink px-8 text-lg font-semibold transition-colors hover:bg-ink hover:text-white"
        >
          Change settings
        </button>
      </div>

      <h3 className="mt-14 text-xl font-semibold tracking-tight">By topic</h3>
      <ul className="mt-4 flex flex-col gap-4">
        {byTopic.map((t) => (
          <li key={t.topic}>
            <div className="flex items-baseline justify-between gap-4">
              <span>{label(t.topic)}</span>
              <span className="font-semibold tabular-nums">
                {t.correct} / {t.total}
              </span>
            </div>
            <div
              className="mt-1.5 h-2 overflow-hidden rounded-full bg-ink/10"
              aria-hidden
            >
              <div
                className="h-full rounded-full bg-correct"
                style={{ width: `${(t.correct / t.total) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>

      <h3 className="mt-14 text-xl font-semibold tracking-tight">
        Questions to review
        {summary.missed.length > 0 ? ` (${summary.missed.length})` : ""}
      </h3>

      {summary.missed.length === 0 ? (
        <p className="mt-4 text-ink-soft">
          You answered every question correctly. Practice again with a harder
          difficulty or other topics to keep learning.
        </p>
      ) : (
        <ol className="mt-4 flex flex-col gap-6">
          {summary.missed.map(({ question, chosen }) => (
            <li
              key={question.id}
              className="rounded-xl border-2 border-ink/15 bg-surface p-5"
            >
              <p className="text-sm text-ink-soft">{label(question.topic)}</p>
              <p className="mt-1 text-lg font-semibold leading-snug">
                {question.prompt}
              </p>

              {question.code ? (
                <pre
                  tabIndex={0}
                  className="on-ink mt-4 overflow-x-auto rounded-xl bg-ink p-4 font-mono text-[0.9rem] leading-relaxed text-white"
                >
                  <code>{question.code}</code>
                </pre>
              ) : null}

              <dl className="mt-4 flex flex-col gap-3">
                <div className="rounded-lg border-2 border-wrong bg-wrong-tint p-3">
                  <dt className="font-semibold text-wrong">Your answer</dt>
                  <dd className="mt-1">{question.options[chosen].text}</dd>
                  <dd className="mt-1 text-ink-soft">
                    {stripVerdict(question.options[chosen].why)}
                  </dd>
                </div>
                <div className="rounded-lg border-2 border-correct bg-correct-tint p-3">
                  <dt className="font-semibold text-correct">Correct answer</dt>
                  <dd className="mt-1">
                    {question.options[question.correct].text}
                  </dd>
                  <dd className="mt-1 text-ink-soft">
                    {stripVerdict(question.options[question.correct].why)}
                  </dd>
                </div>
              </dl>

              <p className="mt-4">{question.explanation}</p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
