import { useEffect, useState } from "react";
import { useSharedPoll } from "@baditaflorin/mesh-common";
import type { MeshConfig, YRoom } from "@baditaflorin/mesh-common";
import { AskForm } from "./AskForm";
import { FIRST_POLL, type Poll } from "./poll";

const ASKED_KEY = "poll:asked";

export function Feature({ room, config }: { room: YRoom | null; config: MeshConfig }) {
  const [, rerender] = useState(0);
  const [asking, setAsking] = useState(false);
  useEffect(() => {
    if (!room) return;
    const asked = room.doc.getMap<Poll>(ASKED_KEY);
    const update = () => rerender((n) => n + 1);
    asked.observe(update);
    return () => asked.unobserve(update);
  }, [room]);

  const { id, question, options } = room?.doc.getMap<Poll>(ASKED_KEY).get("current") ?? FIRST_POLL;
  // Every question has votes of its own, so an old vote never counts for a new one.
  const poll = useSharedPoll(room, id ? `poll:${id}` : "poll");
  const countFor = (optionId: string) =>
    poll.votes.filter((vote) => vote.optionId === optionId).length;
  const mine = poll.votes.find((vote) => vote.peerId === room?.peerId)?.optionId;

  return (
    <main className="poll-board">
      <h1>{config.appName}</h1>
      <p className="lede">One live pulse check. Every peer gets one vote.</p>
      <h2 className="poll-question">{question}</h2>
      <p className="poll-count" aria-live="polite">
        {poll.votes.length} peer{poll.votes.length === 1 ? "" : "s"} responded
      </p>
      <div className="poll-options" aria-label="Poll options">
        {options.map((option) => {
          const count = countFor(option.id);
          const selected = mine === option.id;
          return (
            <button
              aria-pressed={selected}
              className={selected ? "option selected" : "option"}
              key={option.id}
              type="button"
              onClick={() => poll.vote(option.id, options)}
            >
              <span>{option.label}</span>
              <strong>{count}</strong>
            </button>
          );
        })}
      </div>
      {mine ? (
        <button className="quiet-action" type="button" onClick={poll.clearMine}>
          Change my answer
        </button>
      ) : (
        <p className="hint">Pick the answer that is closest to your view.</p>
      )}
      {asking ? (
        <AskForm
          now={{ id, question, options }}
          onAsk={(next) => {
            room?.doc.getMap<Poll>(ASKED_KEY).set("current", next);
            setAsking(false);
          }}
          onCancel={() => setAsking(false)}
        />
      ) : (
        <button
          className="quiet-action"
          type="button"
          disabled={!room}
          onClick={() => setAsking(true)}
        >
          Ask something else
        </button>
      )}
    </main>
  );
}
