export const LOCALES = ["en", "es"] as const;

export type Locale = (typeof LOCALES)[number];
export type LocalizedText = Record<Locale, string>;

// Used for the server render and whenever the browser isn't in Spanish.
export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_STORAGE_KEY = "interview-training:locale";

// Each language is named in its own language, whatever the active one is.
export const LOCALE_NAMES: LocalizedText = {
  en: "English",
  es: "Español",
};

export function isLocale(value: unknown): value is Locale {
  return (LOCALES as readonly unknown[]).includes(value);
}
