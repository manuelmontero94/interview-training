"use client";

import Link from "next/link";
import { useState } from "react";
import { buildSession, DEFAULT_COUNT } from "@/lib/quiz/session";
import type { JobBank, SessionConfig, SessionQuestion } from "@/lib/quiz/types";
import { SetupForm } from "./setup-form";

type Phase =
  | { name: "setup" }
  // Steps 8 and 9 replace this placeholder with the question flow and the summary.
  | { name: "question"; session: SessionQuestion[] };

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
    setPhase({ name: "question", session });
  }

  return (
    <main className="mx-auto flex w-full max-w-[44rem] flex-1 flex-col px-5 pb-16 pt-6 sm:px-8 sm:pt-10">
      <Link
        href="/"
        className="w-fit text-base font-medium text-cobalt underline underline-offset-4 hover:text-cobalt-deep"
      >
        All job offers
      </Link>

      <header className="mt-10">
        <h1 className="text-balance text-[clamp(2.1rem,7vw,3.25rem)] font-bold leading-[1] tracking-[-0.02em] [font-stretch:85%]">
          {bank.title}
        </h1>
        <p className="mt-3 text-lg text-ink-soft">
          {bank.company}, {bank.location}
        </p>
      </header>

      {phase.name === "setup" ? (
        <SetupForm
          bank={bank}
          config={config}
          onChange={setConfig}
          onStart={start}
        />
      ) : (
        <section className="mt-10" aria-live="polite">
          <p className="text-lg">
            Session ready with {phase.session.length} questions.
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
