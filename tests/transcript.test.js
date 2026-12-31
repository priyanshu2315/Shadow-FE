import { describe, expect, it } from "vitest";
import { findPart, heardAsText } from "../src/utils/transcript.js";

const at = (seconds) => new Date(Date.UTC(2026, 11, 31, 10, 0, seconds)).toISOString();
const parts = [
  { id: "a", startedAt: at(0), endedAt: at(4), text: "Good morning." },
  { id: "b", startedAt: at(6), endedAt: at(9), text: "Can you check this, Priyanshu?" },
  { id: "c", startedAt: at(20), endedAt: at(22), text: "Thank you." },
];

describe("the text of a call", () => {
  it("finds the sentence in which a name was heard", () => {
    expect(findPart({ heardAt: at(8) }, parts).id).toBe("b");
    // Recognised a moment after the sentence
    expect(findPart({ heardAt: at(10) }, parts).id).toBe("b");
    expect(findPart({ heardAt: at(15) }, parts)).toBeUndefined();
    expect(findPart({ heardAt: at(8) }, [])).toBeUndefined();
  });

  it("says how a name was heard only when it differs", () => {
    expect(heardAsText({ name: "Priyanshu", heardAs: "PRIYANSHU" })).toBeNull();
    expect(heardAsText({ name: "Priyanshu", heardAs: "PRIAN CHEW" })).toBe("prian chew");
  });
});
