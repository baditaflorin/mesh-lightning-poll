export type Poll = { id: string; question: string; options: { id: string; label: string }[] };

export const MAX_QUESTION = 80;
export const MAX_ANSWER = 30;
export const MAX_ANSWERS = 4;

/** What a room starts with, until somebody writes a question of their own. */
export const FIRST_POLL: Poll = {
  id: "",
  question: "Shall we do it?",
  options: [
    { id: "green", label: "Go for it" },
    { id: "yellow", label: "Need context" },
    { id: "red", label: "Not now" },
  ],
};

/** A poll from what was typed, or a sentence that says what is missing. */
export function makePoll(id: string, question: string, answers: readonly string[]): Poll | string {
  const clean = (text: string, max: number) => text.trim().replace(/\s+/g, " ").slice(0, max);
  const labels = answers.map((a) => clean(a, MAX_ANSWER)).filter(Boolean);
  if (!clean(question, MAX_QUESTION)) return "Write a question.";
  if (labels.length < 2) return "Write at least 2 answers.";
  if (labels.length > MAX_ANSWERS) return `At most ${MAX_ANSWERS} answers.`;
  if (new Set(labels.map((l) => l.toLowerCase())).size < labels.length)
    return "Two answers are the same.";
  return {
    id,
    question: clean(question, MAX_QUESTION),
    options: labels.map((label, i) => ({ id: `a${i + 1}`, label })),
  };
}
