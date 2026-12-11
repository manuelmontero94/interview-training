"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { buildSession, DEFAULT_COUNT } from "@/lib/quiz/session";
import type {
  Answer,
  JobBank,
  SessionConfig,
  SessionQuestion,
} from "@/lib/quiz/types";
import { QuestionCard } from "./question-card";
import { SetupForm } from "./setup-form";

type Phase =
  | { name: "setup" }
  | {
      name: "question";
      session: SessionQuestion[];
      index: number;
      answers: Answer[];
    }
  // Step 9 replaces this placeholder with the real summary.
  | { name: "summary"; session: SessionQuestion[]; answers: Answer[] };

export function Practice({ bank }: { bank: JobBank }) {
  const [config, setConfig] = useState<SessionConfig>({
    topics: [],
    count: DEFAULT_COUNT,
    difficulty: "mixed",
  });
  const [phase, setPhase] = useState<Phase>({ name: "setup" });

  // Shuffling happens here, in an event handler, never during render (hydration).
  function start() {
    const session = buildSession(bank, config);
    if (session.length === 0) return;
    setPhase({ name: "question", session, index: 0, answers: [] });
  }

  const handleNext = useCallback((answer: Answer) => {
    setPhase((current) => {
      if (current.name !== "question") return current;
      const answers = [...current.answers, answer];
      const index = current.index + 1;
      return index >= current.session.length
        ? { name: "summary", session: current.session, answers }
        : { ...current, index, answers };
    });
  }, []);

  const topicLabel = (id: string) =>
    bank.topics.find((t) => t.id === id)?.label ?? id;

  return (
    <main className="mx-auto flex w-full max-w-[44rem] flex-1 flex-col px-5 pb-16 pt-6 sm:px-8 sm:pt-10">
      <Link
        href="/"
        className="w-fit text-base font-medium text-cobalt underline underline-offset-4 hover:text-cobalt-deep"
      >
        All job offers
      </Link>

      <header className={phase.name === "setup" ? "mt-10" : "mt-6"}>
        <h1
          className={
            phase.name === "setup"
              ? "text-balance text-[clamp(2.1rem,7vw,3.25rem)] font-bold leading-[1] tracking-[-0.02em] [font-stretch:85%]"
              : "text-xl font-bold tracking-[-0.01em] [font-stretch:85%]"
          }
        >
          {bank.title}
        </h1>
        {phase.name === "setup" ? (
          <p className="mt-3 text-lg text-ink-soft">
            {bank.company}, {bank.location}
          </p>
        ) : null}
      </header>

      {phase.name === "setup" ? (
        <SetupForm
          bank={bank}
          config={config}
          onChange={setConfig}
          onStart={start}
        />
      ) : phase.name === "question" ? (
        <QuestionCard
          key={phase.session[phase.index].question.id}
          item={phase.session[phase.index]}
          topicLabel={topicLabel(phase.session[phase.index].question.topic)}
          position={phase.index + 1}
          total={phase.session.length}
          onNext={handleNext}
        />
      ) : (
        <section className="mt-10" aria-live="polite">
          <p className="text-lg">
            Finished: {phase.answers.filter((a) => a.isCorrect).length} of{" "}
            {phase.session.length} correct.
          </p>
          <button
            type="button"
            onClick={() => setPhase({ name: "setup" })}
            className="mt-4 inline-flex min-h-12 items-center rounded-xl border-2 border-ink px-5 font-semibold"
          >
            Change settings
          </button>
        </section>
      )}
    </main>
  );
}
