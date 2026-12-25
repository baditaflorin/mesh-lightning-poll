import { useState, type FormEvent } from "react";
import { MAX_ANSWER, MAX_ANSWERS, MAX_QUESTION, makePoll, type Poll } from "./poll";

/** The question and 2 to 4 answers, with the present ones as the starting point. */
export function AskForm({
  now,
  onAsk,
  onCancel,
}: {
  now: Poll;
  onAsk: (poll: Poll) => void;
  onCancel: () => void;
}) {
  const [question, setQuestion] = useState(now.question);
  const [answers, setAnswers] = useState(() =>
    Array.from({ length: MAX_ANSWERS }, (_, i) => now.options[i]?.label ?? ""),
  );
  const [problem, setProblem] = useState("");
  const ask = (e: FormEvent) => {
    e.preventDefault();
    const poll = makePoll(Math.random().toString(36).slice(2, 10), question, answers);
    if (typeof poll === "string") setProblem(poll);
    else onAsk(poll);
  };
  return (
    <form className="ask-form" onSubmit={ask}>
      <label>
        Question
        <input
          value={question}
          maxLength={MAX_QUESTION}
          onChange={(e) => setQuestion(e.target.value)}
        />
      </label>
      {answers.map((answer, i) => (
        <label key={i}>
          Answer {i + 1}
          {i > 1 ? " (can stay empty)" : ""}
          <input
            value={answer}
            maxLength={MAX_ANSWER}
            onChange={(e) => setAnswers(answers.map((a, k) => (k === i ? e.target.value : a)))}
          />
        </label>
      ))}
      {problem && (
        <p className="ask-problem" role="alert">
          {problem}
        </p>
      )}
      <p className="hint">Everybody in the room gets this question. The votes start again at 0.</p>
      <div className="ask-actions">
        <button className="quiet-action ask-send" type="submit">
          Ask the room
        </button>
        <button className="quiet-action" type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
