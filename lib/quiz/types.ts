import type { LocalizedText } from "@/lib/i18n/locales";

export type Difficulty = "beginner" | "intermediate" | "advanced";
export type QuestionKind = "concept" | "code" | "scenario" | "behavioral";

export interface Topic {
  id: string; // kebab-case, e.g. "react"
  label: LocalizedText; // "React"
}

export interface Option {
  text: LocalizedText;
  why: LocalizedText; // why it is correct or incorrect; shown after answering
}

export interface Question {
  id: string; // unique within the bank, e.g. "react-012"
  topic: string; // Topic.id
  difficulty: Difficulty;
  kind: QuestionKind;
  prompt: LocalizedText;
  code?: string; // only for kind "code"; rendered in <pre>
  options: [Option, Option, Option, Option];
  correct: 0 | 1 | 2 | 3; // index into options as stored in the JSON
  explanation: LocalizedText; // general explanation of the correct answer
}

export interface JobBank {
  slug: string; // = file name, e.g. "sumologic-frontend-se-ii"
  title: LocalizedText; // "Frontend Software Engineer II"
  company: string; // "Sumo Logic"
  location: string; // "San José, Costa Rica"
  sourceUrl: string;
  generatedAt: string; // YYYY-MM-DD
  topics: Topic[];
  questions: Question[];
}

// Session state (in memory only, client component)
export type DifficultyFilter = Difficulty | "mixed";

export interface SessionConfig {
  topics: string[]; // empty = all
  count: number; // 5–30
  difficulty: DifficultyFilter;
}

export interface SessionQuestion {
  question: Question;
  order: number[]; // permutation of 0..3 for shuffled option display
}

export interface Answer {
  questionId: string;
  chosen: 0 | 1 | 2 | 3; // original index in options
  isCorrect: boolean;
}
