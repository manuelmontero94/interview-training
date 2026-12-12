"use client";

import Link from "next/link";
import { useLocale } from "@/components/i18n/locale-provider";
import { localize, type Text } from "@/lib/i18n/locales";
import type { Topic } from "@/lib/quiz/types";

// What the home page needs from a bank, so the questions aren't sent with it.
export interface BankSummary {
  slug: string;
  title: Text;
  company: string;
  location: string;
  topics: Topic[];
  questionCount: number;
}

export function Home({ banks }: { banks: BankSummary[] }) {
  const { locale, t } = useLocale();

  return (
    <main className="mx-auto flex w-full max-w-[44rem] flex-1 flex-col px-5 pb-16 pt-6 sm:px-8 sm:pt-10">
      <p className="text-lg font-semibold tracking-tight">Interview Training</p>

      <header className="mt-14 sm:mt-24">
        <h1 className="text-balance text-[clamp(2.6rem,9.5vw,4.75rem)] font-bold leading-[0.98] tracking-[-0.02em] [font-stretch:85%]">
          {t.home.title}
        </h1>
        <p className="mt-6 max-w-[34rem] text-pretty text-lg text-ink-soft">
          {t.home.intro}
        </p>
      </header>

      <section aria-labelledby="offers-heading" className="mt-14 sm:mt-20">
        <h2 id="offers-heading" className="text-xl font-semibold tracking-tight">
          {t.home.offersHeading}
        </h2>

        {banks.length === 0 ? (
          <p className="mt-5 text-ink-soft">
            {t.home.emptyBefore}
            <code className="font-mono text-[0.9em]">data/jobs</code>
            {t.home.emptyAfter}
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
                    {localize(bank.title, locale)}
                  </h3>

                  <ul
                    aria-label={t.home.topicsCovered}
                    className="mt-6 flex flex-wrap gap-2"
                  >
                    {bank.topics.map((topic) => (
                      <li
                        key={topic.id}
                        className="rounded-full border border-white/30 px-3 py-1 text-sm text-white/90"
                      >
                        {localize(topic.label, locale)}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <dl className="flex gap-8">
                      <div>
                        <dt className="text-sm text-white/70">{t.home.questions}</dt>
                        <dd className="text-2xl font-semibold tracking-tight">
                          {bank.questionCount}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm text-white/70">{t.home.topics}</dt>
                        <dd className="text-2xl font-semibold tracking-tight">
                          {bank.topics.length}
                        </dd>
                      </div>
                    </dl>

                    <Link
                      href={`/practice/${bank.slug}`}
                      className="inline-flex min-h-12 items-center justify-center rounded-xl bg-marker px-6 text-base font-semibold text-ink transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0"
                    >
                      {t.home.startPractice}
                    </Link>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="mt-auto pt-16 text-sm text-ink-soft">
        {t.home.disclaimer}
      </p>
    </main>
  );
}
