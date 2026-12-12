"use client";

import Link from "next/link";
import { useLocale } from "@/components/i18n/locale-provider";

export default function NotFound() {
  const { t } = useLocale();

  return (
    <main className="mx-auto flex w-full max-w-[44rem] flex-1 flex-col px-5 pb-16 pt-6 sm:px-8 sm:pt-10">
      <Link
        href="/"
        className="w-fit text-base font-medium text-cobalt underline underline-offset-4 hover:text-cobalt-deep"
      >
        {t.notFound.back}
      </Link>
      <h1 className="mt-14 text-balance text-[clamp(2.1rem,7vw,3.25rem)] font-bold leading-[1] tracking-[-0.02em] [font-stretch:85%] sm:mt-24">
        {t.notFound.title}
      </h1>
      <p className="mt-4 text-pretty text-lg text-ink-soft">{t.notFound.body}</p>
    </main>
  );
}
