"use client";

import { LOCALE_NAMES, LOCALES, type Locale } from "@/lib/i18n/locales";
import { useLocale } from "./locale-provider";

// Sits over the top right of every page, on the same column and first line as
// the page's own top-left text.
export function LanguageSwitcher() {
  const { locale, setLocale, t } = useLocale();

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0">
      <div className="mx-auto flex w-full max-w-[44rem] justify-end px-5 pt-3 sm:px-8 sm:pt-7">
        <div
          role="group"
          aria-label={t.switcher.label}
          data-language-switcher
          className="pointer-events-auto flex gap-1 rounded-full border-2 border-ink/15 bg-surface p-1"
        >
          {LOCALES.map((option) => {
            const Flag = FLAGS[option];
            const active = option === locale;
            return (
              <button
                key={option}
                type="button"
                lang={option}
                aria-label={LOCALE_NAMES[option]}
                title={LOCALE_NAMES[option]}
                aria-pressed={active}
                onClick={() => setLocale(option)}
                className={`flex h-10 w-12 cursor-pointer items-center justify-center rounded-full border-2 transition-colors focus-visible:rounded-full ${
                  active
                    ? "border-ink bg-marker"
                    : "border-transparent hover:border-ink/40"
                }`}
              >
                <Flag />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Inline SVG because flag emojis don't render on Windows. Simplified for 24px.
const FLAG_CLASS = "h-4 w-6 rounded-[3px] ring-1 ring-ink/20";

function UsFlag() {
  return (
    <svg viewBox="0 0 24 16" className={FLAG_CLASS} aria-hidden>
      <rect width="24" height="16" fill="#fff" />
      {[0, 1, 2, 3, 4, 5, 6].map((stripe) => (
        <rect
          key={stripe}
          y={(stripe * 32) / 13}
          width="24"
          height={16 / 13}
          fill="#b22234"
        />
      ))}
      <rect width="11" height={(16 / 13) * 7} fill="#3c3b6e" />
      {[1.7, 4.3, 6.9].map((y) =>
        [1.8, 4.2, 6.6, 9].map((x) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="0.6" fill="#fff" />
        )),
      )}
    </svg>
  );
}

function SpainFlag() {
  return (
    <svg viewBox="0 0 24 16" className={FLAG_CLASS} aria-hidden>
      <rect width="24" height="16" fill="#aa151b" />
      <rect y="4" width="24" height="8" fill="#f1bf00" />
    </svg>
  );
}

const FLAGS: Record<Locale, () => React.JSX.Element> = {
  en: UsFlag,
  es: SpainFlag,
};
