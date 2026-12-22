import { LOCALES, type LocalizedText } from "@/lib/i18n/locales";
import inecGestorProyectos from "@/data/jobs/inec-gestor-proyectos-informaticos.json";
import publicisResourcesAiEngineer from "@/data/jobs/publicis-resources-ai-engineer.json";
import publicisResourcesAiEngineerTecnica from "@/data/jobs/publicis-resources-ai-engineer-tecnica.json";
import sumologicFrontendSeIi from "@/data/jobs/sumologic-frontend-se-ii.json";
import type { JobBank } from "./types";

// Register each bank here: import it from data/jobs/<slug>.json and add it to the array.
// The cast is needed because JSON imports widen tuple/literal types (options, correct);
// validateBank() checks those at load time.
const rawBanks = [
  sumologicFrontendSeIi as unknown as JobBank,
  inecGestorProyectos as unknown as JobBank,
  publicisResourcesAiEngineer as unknown as JobBank,
  publicisResourcesAiEngineerTecnica as unknown as JobBank,
];

const DIFFICULTIES = ["beginner", "intermediate", "advanced"];
const KINDS = ["concept", "code", "scenario", "behavioral"];

function validateBank(bank: JobBank): void {
  const fail = (msg: string): never => {
    throw new Error(`Invalid job bank "${bank.slug}": ${msg}`);
  };

  // Every translatable field needs non-empty text in every language.
  const requireText = (text: LocalizedText | undefined, field: string) => {
    for (const locale of LOCALES) {
      const value = text?.[locale];
      if (typeof value !== "string" || !value.trim()) {
        fail(`${field} is missing "${locale}" text`);
      }
    }
  };

  requireText(bank.title, "title");
  for (const topic of bank.topics) requireText(topic.label, `topic "${topic.id}" label`);

  const topicIds = new Set(bank.topics.map((t) => t.id));
  if (topicIds.size !== bank.topics.length) fail("duplicate topic ids");

  const seen = new Set<string>();
  for (const q of bank.questions) {
    if (seen.has(q.id)) fail(`duplicate question id "${q.id}"`);
    seen.add(q.id);

    if (!topicIds.has(q.topic)) fail(`question "${q.id}" has unknown topic "${q.topic}"`);
    if (!DIFFICULTIES.includes(q.difficulty)) fail(`question "${q.id}" has invalid difficulty`);
    if (!KINDS.includes(q.kind)) fail(`question "${q.id}" has invalid kind`);
    if (!Array.isArray(q.options) || q.options.length !== 4) {
      fail(`question "${q.id}" must have exactly 4 options`);
    }
    if (![0, 1, 2, 3].includes(q.correct)) {
      fail(`question "${q.id}" has "correct" outside 0–3`);
    }
    requireText(q.prompt, `question "${q.id}" prompt`);
    requireText(q.explanation, `question "${q.id}" explanation`);
    q.options.forEach((option, i) => {
      requireText(option.text, `question "${q.id}" option ${i} text`);
      requireText(option.why, `question "${q.id}" option ${i} why`);
    });
    if ((q.kind === "code") !== (q.code !== undefined)) {
      fail(`question "${q.id}": "code" must be present only when kind is "code"`);
    }
  }
}

function loadBanks(): JobBank[] {
  const slugs = new Set<string>();
  for (const bank of rawBanks) {
    if (slugs.has(bank.slug)) {
      throw new Error(`Duplicate job bank slug "${bank.slug}"`);
    }
    slugs.add(bank.slug);
    validateBank(bank);
  }
  return rawBanks;
}

const banks = loadBanks();

export function getBanks(): JobBank[] {
  return banks;
}

export function getBank(slug: string): JobBank | undefined {
  return banks.find((b) => b.slug === slug);
}
