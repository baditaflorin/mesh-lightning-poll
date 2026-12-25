import { describe, expect, it } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { createMockRoom, linkMockRooms } from "@baditaflorin/mesh-common/testing";
import { Feature } from "../../src/Feature";
import { config } from "../../src/config";
import { makePoll } from "../../src/poll";

describe("Feature (component)", () => {
  it("renders the app name when connected", () => {
    const room = createMockRoom();
    render(<Feature room={room} config={config} />);
    expect(screen.getByRole("heading", { name: config.appName })).toBeInTheDocument();
    expect(screen.getByText("0 peers responded")).toBeInTheDocument();
  });

  it("shows a connecting state when room is null", () => {
    render(<Feature room={null} config={config} />);
    expect(screen.getByRole("button", { name: /Go for it/ })).toBeEnabled();
  });

  it("stores one local answer in the shared poll", () => {
    const room = createMockRoom({ peerId: "alex" });
    render(<Feature room={room} config={config} />);
    fireEvent.click(screen.getByRole("button", { name: /Go for it/ }));
    expect(screen.getByText("1 peer responded")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Change my answer" })).toBeInTheDocument();
  });

  it("lets one person write the question, and the whole room votes on it from 0", () => {
    const roomA = createMockRoom({ peerId: "ana" });
    const roomB = createMockRoom({ peerId: "leo" });
    linkMockRooms(roomA, roomB);
    const a = within(render(<Feature room={roomA} config={config} />).container);
    const b = within(render(<Feature room={roomB} config={config} />).container);
    act(() => b.getByRole("button", { name: /Not now/ }).click());
    expect(a.getByText("1 peer responded")).toBeInTheDocument();

    act(() => a.getByRole("button", { name: "Ask something else" }).click());
    const write = (label: RegExp, value: string) =>
      act(() => void fireEvent.change(a.getByLabelText(label), { target: { value } }));
    expect(a.getByLabelText(/Answer 1/)).toHaveValue("Go for it");
    write(/Question/, "Pizza or soup?");
    write(/Answer 1/, "Pizza");
    write(/Answer 2/, "");
    write(/Answer 3/, "");
    act(() => a.getByRole("button", { name: "Ask the room" }).click());
    expect(a.getByRole("alert")).toHaveTextContent("Write at least 2 answers.");
    write(/Answer 4/, "Soup");
    act(() => a.getByRole("button", { name: "Ask the room" }).click());

    expect(b.getByRole("heading", { name: "Pizza or soup?" })).toBeInTheDocument();
    expect(b.getByText("0 peers responded")).toBeInTheDocument();
    act(() => b.getByRole("button", { name: /Soup/ }).click());
    expect(a.getByRole("button", { name: /Soup/ })).toHaveTextContent("1");
  });
});

describe("makePoll", () => {
  it("takes 2 to 4 different answers and says what is missing", () => {
    expect(makePoll("x", "  Now or   later? ", ["Now", " ", "Later", ""])).toEqual({
      id: "x",
      question: "Now or later?",
      options: [
        { id: "a1", label: "Now" },
        { id: "a2", label: "Later" },
      ],
    });
    expect(makePoll("x", " ", ["Now", "Later"])).toBe("Write a question.");
    expect(makePoll("x", "When?", ["Now"])).toBe("Write at least 2 answers.");
    expect(makePoll("x", "When?", ["Now", "now "])).toBe("Two answers are the same.");
    expect(makePoll("x", "When?", ["1", "2", "3", "4", "5"])).toBe("At most 4 answers.");
  });
});
