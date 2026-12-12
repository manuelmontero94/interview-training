"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/components/i18n/locale-provider";
import { localize } from "@/lib/i18n/locales";
import { stripVerdict } from "@/lib/quiz/verdict";
import type { Answer, SessionQuestion } from "@/lib/quiz/types";

const LETTERS = ["A", "B", "C", "D"] as const;

// Keyboard: 1–4 and A–D both pick the option shown at that position.
const KEY_TO_POSITION: Record<string, number> = {
  "1": 0,
  "2": 1,
  "3": 2,
  "4": 3,
  a: 0,
  b: 1,
  c: 2,
  d: 3,
};

interface QuestionCardProps {
  item: SessionQuestion;
  topicLabel: string;
  position: number; // 1-based
  total: number;
  onNext: (answer: Answer) => void;
}

export function QuestionCard({
  item,
  topicLabel,
  position,
  total,
  onNext,
}: QuestionCardProps) {
  const { locale, t } = useLocale();
  const { question, order } = item;
  // Index in the original options array; null until the user answers.
  const [chosen, setChosen] = useState<0 | 1 | 2 | 3 | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const answered = chosen !== null;
  const isLast = position === total;

  function choose(original: number) {
    if (chosen !== null) return; // answers are locked once given
    setChosen(original as 0 | 1 | 2 | 3);
  }

  function next() {
    if (chosen === null) return;
    onNext({
      questionId: question.id,
      chosen,
      isCorrect: chosen === question.correct,
    });
  }

  // Bring the explanation into view and announce it once the answer is locked.
  useEffect(() => {
    if (answered) resultRef.current?.focus();
  }, [answered]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (chosen === null) {
        const pos = KEY_TO_POSITION[e.key.toLowerCase()];
        if (pos !== undefined) {
          e.preventDefault();
          setChosen(order[pos] as 0 | 1 | 2 | 3);
        }
      } else if (e.key === "Enter") {
        // On a flag, Enter only switches the language.
        if (target?.closest("[data-language-switcher]")) return;
        // preventDefault stops a focused button from also firing a click.
        e.preventDefault();
        onNext({
          questionId: question.id,
          chosen,
          isCorrect: chosen === question.correct,
        });
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [chosen, order, onNext, question.id, question.correct]);

  const isCorrect = chosen === question.correct;

  return (
    <section className="mt-8" aria-labelledby="question-prompt">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <p className="text-xl font-semibold tabular-nums tracking-tight">
          <span className="sr-only">{t.question.srQuestion}</span>
          {position} / {total}
        </p>
        <ul className="flex flex-wrap gap-2" aria-label={t.question.details}>
          <li className="rounded-full border border-ink/30 px-3 py-0.5 text-sm">
            {topicLabel}
          </li>
          <li className="rounded-full border border-ink/30 px-3 py-0.5 text-sm">
            {t.difficulty[question.difficulty]}
          </li>
        </ul>
      </div>
      <div
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink/10"
        aria-hidden
      >
        <div
          className="h-full rounded-full bg-cobalt"
          style={{ width: `${(position / total) * 100}%` }}
        />
      </div>

      <h2
        id="question-prompt"
        className="mt-8 text-balance text-[1.5rem] font-semibold leading-snug tracking-[-0.01em] sm:text-[1.75rem]"
      >
        {localize(question.prompt, locale)}
      </h2>

      {question.code ? (
        <pre
          tabIndex={0}
          className="mt-5 overflow-x-auto rounded-xl bg-ink p-4 font-mono text-[0.9rem] leading-relaxed text-white on-ink"
        >
          <code>{question.code}</code>
        </pre>
      ) : null}

      <div
        role="group"
        aria-labelledby="question-prompt"
        className="mt-6 flex flex-col gap-3"
      >
        {order.map((original, pos) => {
          const option = question.options[original];
          const isRight = original === question.correct;
          const isChosen = original === chosen;
          const state = !answered
            ? "idle"
            : isRight
              ? "right"
              : isChosen
                ? "wrong"
                : "dim";

          return (
            <button
              key={original}
              type="button"
              aria-disabled={answered}
              onClick={() => choose(original)}
              className={`flex min-h-14 w-full items-start gap-4 rounded-xl border-2 px-4 py-3 text-left text-base transition-colors ${STATE_CLASSES[state]}`}
            >
              <span
                aria-hidden
                className={`mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-lg border-2 text-sm font-semibold ${BADGE_CLASSES[state]}`}
              >
                {state === "right" ? (
                  <CheckIcon />
                ) : state === "wrong" ? (
                  <CrossIcon />
                ) : (
                  LETTERS[pos]
                )}
              </span>
              <span className="pt-0.5">
                {localize(option.text, locale)}
                {state === "right" ? (
                  <span className="sr-only">{t.question.srCorrectAnswer}</span>
                ) : state === "wrong" ? (
                  <span className="sr-only">{t.question.srWrongAnswer}</span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>

      {!answered ? (
        <p className="mt-4 hidden text-sm text-ink-soft sm:block">
          {t.question.keyboardHint}
        </p>
      ) : null}

      <div
        ref={resultRef}
        tabIndex={-1}
        aria-live="polite"
        className="focus:outline-none"
      >
        {answered ? (
          <div
            className={`mt-6 rounded-xl border-2 p-5 ${
              isCorrect
                ? "border-correct bg-correct-tint"
                : "border-wrong bg-wrong-tint"
            }`}
          >
            <h3
              className={`text-xl font-semibold tracking-tight ${
                isCorrect ? "text-correct" : "text-wrong"
              }`}
            >
              {isCorrect ? t.question.correct : t.question.notQuite}
            </h3>

            {!isCorrect ? (
              <div className="mt-3">
                <h4 className="font-semibold">{t.question.whyWrong}</h4>
                <p className="mt-1">{stripVerdict(localize(question.options[chosen].why, locale))}</p>
              </div>
            ) : null}

            <div className="mt-4">
              <h4 className="font-semibold">
                {isCorrect ? t.question.whyRight : t.question.correctAnswer}
              </h4>
              <p className="mt-1">
                {stripVerdict(
                  localize(question.options[question.correct].why, locale),
                )}
              </p>
              <p className="mt-3">{localize(question.explanation, locale)}</p>
            </div>
          </div>
        ) : null}
      </div>

      {answered ? (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={next}
            className="inline-flex min-h-14 items-center justify-center rounded-xl bg-cobalt px-8 text-lg font-semibold text-white transition-colors hover:bg-cobalt-deep"
          >
            {isLast ? t.question.seeResults : t.question.next}
          </button>
          <p className="hidden text-sm text-ink-soft sm:block">
            {t.question.orPressEnter}
          </p>
        </div>
      ) : null}
    </section>
  );
}

const STATE_CLASSES = {
  idle: "border-ink/25 bg-surface hover:border-ink",
  right: "cursor-default border-correct bg-correct-tint font-medium",
  wrong: "cursor-default border-wrong bg-wrong-tint font-medium",
  dim: "cursor-default border-ink/15 bg-surface/60 text-ink-soft",
} as const;

const BADGE_CLASSES = {
  idle: "border-ink/30",
  right: "border-correct bg-correct text-white",
  wrong: "border-wrong bg-wrong text-white",
  dim: "border-ink/20",
} as const;

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 8.5 3.2 3L13 4.5" />
    </svg>
  );
}

function CrossIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <path d="m4 4 8 8M12 4l-8 8" />
    </svg>
  );
}
