import Link from "next/link";
import { getBanks } from "@/lib/quiz/banks";

export default function Home() {
  const banks = getBanks();

  return (
    <main className="mx-auto flex w-full max-w-[44rem] flex-1 flex-col px-5 pb-16 pt-6 sm:px-8 sm:pt-10">
      <p className="text-lg font-semibold tracking-tight">Interview Training</p>

      <header className="mt-14 sm:mt-24">
        <h1 className="text-balance text-[clamp(2.6rem,9.5vw,4.75rem)] font-bold leading-[0.98] tracking-[-0.02em] [font-stretch:85%]">
          Practice for the interview you actually have.
        </h1>
        <p className="mt-6 max-w-[34rem] text-pretty text-lg text-ink-soft">
          Pick a job offer, choose your topics, and answer questions written from
          it. Every answer explains why, so you learn from the ones you miss and
          the ones you guess right.
        </p>
      </header>

      <section aria-labelledby="offers-heading" className="mt-14 sm:mt-20">
        <h2 id="offers-heading" className="text-xl font-semibold tracking-tight">
          Job offers
        </h2>

        {banks.length === 0 ? (
          <p className="mt-5 text-ink-soft">
            No job offers yet. Add a question bank to <code className="font-mono text-[0.9em]">data/jobs</code> to
            see it here.
          </p>
        ) : (
          <ul className="mt-5 flex flex-col gap-5">
            {banks.map((bank) => (
              <li key={bank.slug}>
                <article className="on-ink rounded-[1.5rem] bg-ink p-6 text-white sm:p-8">
                  <p className="text-base text-white/70">
                    {bank.company}, {bank.location}
                  </p>
                  <h3 className="mt-2 text-balance text-[clamp(1.9rem,6.5vw,2.75rem)] font-bold leading-[1.02] tracking-[-0.03em] [font-stretch:85%]">
                    {bank.title}
                  </h3>

                  <ul
                    aria-label="Topics covered"
                    className="mt-6 flex flex-wrap gap-2"
                  >
                    {bank.topics.map((topic) => (
                      <li
                        key={topic.id}
                        className="rounded-full border border-white/30 px-3 py-1 text-sm text-white/90"
                      >
                        {topic.label}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <dl className="flex gap-8">
                      <div>
                        <dt className="text-sm text-white/70">Questions</dt>
                        <dd className="text-2xl font-semibold tracking-tight">
                          {bank.questions.length}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm text-white/70">Topics</dt>
                        <dd className="text-2xl font-semibold tracking-tight">
                          {bank.topics.length}
                        </dd>
                      </div>
                    </dl>

                    <Link
                      href={`/practice/${bank.slug}`}
                      className="inline-flex min-h-12 items-center justify-center rounded-xl bg-marker px-6 text-base font-semibold text-ink transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0"
                    >
                      Start practice
                    </Link>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="mt-auto pt-16 text-sm text-ink-soft">
        Questions are written from each job posting by an AI model. Check
        anything that surprises you against the official docs.
      </p>
    </main>
  );
}
