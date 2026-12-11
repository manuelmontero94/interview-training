"use client";

import { filterQuestions, MAX_COUNT, MIN_COUNT } from "@/lib/quiz/session";
import type {
  DifficultyFilter,
  JobBank,
  SessionConfig,
} from "@/lib/quiz/types";

const DIFFICULTIES: { value: DifficultyFilter; label: string }[] = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
  { value: "mixed", label: "Mixed" },
];

interface SetupFormProps {
  bank: JobBank;
  config: SessionConfig;
  onChange: (config: SessionConfig) => void;
  onStart: () => void;
}

export function SetupForm({ bank, config, onChange, onStart }: SetupFormProps) {
  const available = filterQuestions(bank, config).length;
  const sliderMax = Math.max(MIN_COUNT, Math.min(MAX_COUNT, available));
  const sliderValue = Math.min(Math.max(config.count, MIN_COUNT), sliderMax);
  // What the session will actually contain (all matches if fewer than requested).
  const sessionSize = Math.min(config.count, available);
  const limited = available < config.count;
  const empty = available === 0;

  // How many questions each topic offers at the chosen difficulty.
  const perTopic = new Map<string, number>(
    bank.topics.map((t) => [
      t.id,
      filterQuestions(bank, {
        ...config,
        topics: [t.id],
      }).length,
    ]),
  );

  function toggleTopic(id: string) {
    const topics = config.topics.includes(id)
      ? config.topics.filter((t) => t !== id)
      : [...config.topics, id];
    // Selecting every topic is the same as "all".
    onChange({
      ...config,
      topics: topics.length === bank.topics.length ? [] : topics,
    });
  }

  return (
    <form
      className="mt-10 flex flex-col gap-10"
      onSubmit={(e) => {
        e.preventDefault();
        onStart();
      }}
    >
      <fieldset>
        <legend className="text-xl font-semibold tracking-tight">Topics</legend>
        <div className="mt-4 flex flex-wrap gap-2">
          <Chip
            pressed={config.topics.length === 0}
            onClick={() => onChange({ ...config, topics: [] })}
          >
            All topics
          </Chip>
          {bank.topics.map((topic) => (
            <Chip
              key={topic.id}
              pressed={config.topics.includes(topic.id)}
              onClick={() => toggleTopic(topic.id)}
            >
              {topic.label}
              <span className="ml-2 text-ink-soft">
                {perTopic.get(topic.id)}
              </span>
            </Chip>
          ))}
        </div>
      </fieldset>

      <div>
        <div className="flex items-baseline justify-between gap-4">
          <label htmlFor="count" className="text-xl font-semibold tracking-tight">
            Number of questions
          </label>
          <output
            htmlFor="count"
            className="text-2xl font-semibold tabular-nums tracking-tight"
          >
            {sessionSize}
          </output>
        </div>
        <input
          id="count"
          type="range"
          min={MIN_COUNT}
          max={sliderMax}
          step={1}
          value={sliderValue}
          disabled={empty || sliderMax === MIN_COUNT}
          onChange={(e) =>
            onChange({ ...config, count: Number(e.target.value) })
          }
          className="mt-4 h-8 w-full accent-cobalt disabled:opacity-40"
        />
        <div className="flex justify-between text-sm text-ink-soft">
          <span>{MIN_COUNT}</span>
          <span>{sliderMax}</span>
        </div>
      </div>

      <fieldset>
        <legend className="text-xl font-semibold tracking-tight">
          Difficulty
        </legend>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {DIFFICULTIES.map((d) => (
            <label key={d.value} className="block">
              <input
                type="radio"
                name="difficulty"
                value={d.value}
                checked={config.difficulty === d.value}
                onChange={() => onChange({ ...config, difficulty: d.value })}
                className="peer sr-only"
              />
              <span className="flex min-h-12 cursor-pointer items-center justify-center rounded-xl border-2 border-ink/25 px-3 font-medium transition-colors hover:border-ink peer-checked:border-ink peer-checked:bg-marker peer-checked:font-semibold peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-cobalt">
                {d.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-3">
        <p aria-live="polite" className={empty ? "font-medium text-wrong" : "text-ink-soft"}>
          {empty
            ? "No questions match these filters. Choose other topics or another difficulty."
            : limited
              ? `Only ${available} ${available === 1 ? "question matches" : "questions match"} these filters, so the session will use all of them.`
              : `${available} questions match these filters.`}
        </p>
        <button
          type="submit"
          disabled={empty}
          className="inline-flex min-h-14 items-center justify-center rounded-xl bg-cobalt px-8 text-lg font-semibold text-white transition-colors hover:bg-cobalt-deep disabled:cursor-not-allowed disabled:bg-ink/20 disabled:text-ink/60 sm:w-fit"
        >
          Start
        </button>
      </div>
    </form>
  );
}

function Chip({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`min-h-11 rounded-full border-2 px-4 text-base transition-colors ${
        pressed
          ? "border-ink bg-marker font-semibold"
          : "border-ink/25 hover:border-ink"
      }`}
    >
      {children}
    </button>
  );
}
