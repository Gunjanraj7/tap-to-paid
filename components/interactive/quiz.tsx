"use client";

import { CircleCheck, CircleX } from "lucide-react";
import { useState } from "react";
import { RichText } from "@/components/story/rich-text";
import { Button } from "@/components/ui/button";
import type { QuizQuestion } from "@/lib/story";

/*
 * Mini quiz with instant feedback. Options are buttons rather than radio
 * buttons on purpose: with radios, arrowing through the options selects
 * each one in turn, which would reveal every answer just by moving.
 * Feedback is icon + text, never colour alone, and is announced through a
 * polite live region. Answers can be changed.
 */
export function Quiz({ questions }: { questions: readonly QuizQuestion[] }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const answered = questions.filter((q) => answers[q.id] !== undefined);
  const correct = answered.filter((q) => answers[q.id] === q.answer);
  const done = answered.length === questions.length;

  return (
    <div className="mt-6 grid gap-6">
      {questions.map((q, n) => (
        <Question
          key={q.id}
          number={n + 1}
          question={q}
          chosen={answers[q.id]}
          onChoose={(option) => setAnswers((a) => ({ ...a, [q.id]: option }))}
        />
      ))}

      <div aria-live="polite" className="min-h-11">
        {done && (
          <div className="flex flex-wrap items-center gap-4">
            <p className="font-medium">
              You got {correct.length} of {questions.length}.
            </p>
            <Button onClick={() => setAnswers({})}>Try again</Button>
          </div>
        )}
      </div>
    </div>
  );
}

function Question({
  number,
  question,
  chosen,
  onChoose,
}: {
  number: number;
  question: QuizQuestion;
  chosen: string | undefined;
  onChoose: (optionId: string) => void;
}) {
  const headingId = `quiz-${question.id}`;
  const isAnswered = chosen !== undefined;
  const isRight = chosen === question.answer;

  return (
    <div
      role="group"
      aria-labelledby={headingId}
      className="rounded-card border border-ink/15 bg-paper-deep p-5"
    >
      <p id={headingId} className="font-medium">
        <span className="font-mono text-xs text-ink-muted">{number}.</span>{" "}
        {question.question}
      </p>

      <ul className="mt-4 grid gap-2">
        {question.options.map((option) => {
          const isChosen = chosen === option.id;
          const isAnswer = option.id === question.answer;
          // Only mark options once the reader has answered.
          const mark = !isAnswered
            ? null
            : isAnswer
              ? "answer"
              : isChosen
                ? "wrong"
                : null;
          return (
            <li key={option.id}>
              <button
                type="button"
                aria-pressed={isChosen}
                onClick={() => onChoose(option.id)}
                className={`flex min-h-11 w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-card border px-4 py-2 text-left ${
                  isChosen
                    ? "border-ink bg-paper font-medium"
                    : "border-ink-muted bg-paper hover:bg-paper-deep"
                }`}
              >
                {/* The mark wraps below the text on narrow screens. */}
                <span className="grow basis-48">{option.text}</span>
                {mark === "answer" && (
                  <span className="flex items-center gap-1 font-mono text-xs text-success">
                    <CircleCheck aria-hidden="true" className="size-4" />
                    Correct answer
                  </span>
                )}
                {mark === "wrong" && (
                  <span className="flex items-center gap-1 font-mono text-xs text-danger">
                    <CircleX aria-hidden="true" className="size-4" />
                    Your answer
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <div aria-live="polite">
        {isAnswered && (
          <div className="mt-4">
            <p
              className={`flex items-center gap-2 font-medium ${isRight ? "text-success" : "text-danger"}`}
            >
              {isRight ? (
                <CircleCheck aria-hidden="true" className="size-5" />
              ) : (
                <CircleX aria-hidden="true" className="size-5" />
              )}
              {isRight ? "Correct." : "Not quite."}
            </p>
            <p className="mt-2">
              <RichText paragraph={question.explanation} />
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
