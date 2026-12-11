import type {
  Answer,
  JobBank,
  Question,
  SessionConfig,
  SessionQuestion,
} from "./types";

export const MIN_COUNT = 5;
export const MAX_COUNT = 30;
export const DEFAULT_COUNT = 10;

export type Rng = () => number;

export interface TopicScore {
  topic: string; // Topic.id
  total: number;
  correct: number;
}

export interface MissedQuestion {
  question: Question;
  chosen: 0 | 1 | 2 | 3; // original index in question.options
}

export interface SessionSummary {
  total: number; // questions in the session
  correct: number;
  byTopic: TopicScore[]; // in order of first appearance in the session
  missed: MissedQuestion[]; // in session order
}

/** All questions in the bank that match the config's topics and difficulty. */
export function filterQuestions(bank: JobBank, config: SessionConfig): Question[] {
  const topics = new Set(config.topics);
  return bank.questions.filter(
    (q) =>
      (topics.size === 0 || topics.has(q.topic)) &&
      (config.difficulty === "mixed" || q.difficulty === config.difficulty),
  );
}

/** Fisher–Yates shuffle; returns a new array. */
function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Builds a session: filters, shuffles the questions, keeps up to `count` of them
 * (all of them if fewer match) and shuffles the options of each one.
 * Call it from an event handler (e.g. "Start"), never during render, to avoid hydration mismatches.
 */
export function buildSession(
  bank: JobBank,
  config: SessionConfig,
  rng: Rng = Math.random,
): SessionQuestion[] {
  const count = Math.max(0, Math.floor(config.count));
  return shuffle(filterQuestions(bank, config), rng)
    .slice(0, count)
    .map((question) => ({ question, order: shuffle([0, 1, 2, 3], rng) }));
}

/** Totals, per-topic scores and the missed questions for a finished session. */
export function summarize(
  session: readonly SessionQuestion[],
  answers: readonly Answer[],
): SessionSummary {
  const answerById = new Map(answers.map((a) => [a.questionId, a]));
  const byTopic = new Map<string, TopicScore>();
  const missed: MissedQuestion[] = [];
  let correct = 0;

  for (const { question } of session) {
    const answer = answerById.get(question.id);
    const score = byTopic.get(question.topic) ?? {
      topic: question.topic,
      total: 0,
      correct: 0,
    };
    score.total += 1;

    if (answer?.isCorrect) {
      score.correct += 1;
      correct += 1;
    } else if (answer) {
      missed.push({ question, chosen: answer.chosen });
    }
    byTopic.set(question.topic, score);
  }

  return {
    total: session.length,
    correct,
    byTopic: [...byTopic.values()],
    missed,
  };
}
