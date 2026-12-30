import { describe, expect, it } from "vitest";
import { nameAlertSchema, splitNames } from "../src/validation/settingsSchema.js";

const messageOf = (mentionNames) => nameAlertSchema.validate({ mentionNames }).then(() => null, (error) => error.message);

describe("names to listen for", () => {
  it("splits the text and drops empty and repeated names", () => {
    expect(splitNames(" Priyanshu, Preeyanshoo ,,Priyanshu ")).toEqual(["Priyanshu", "Preeyanshoo"]);
    expect(splitNames("")).toEqual([]);
  });

  it("accepts what the API accepts", async () => {
    for (const text of ["", "Priyanshu", "José María, O'Neil"]) expect(await messageOf(text)).toBeNull();
    expect(await messageOf("Al")).toMatch(/at least 3 letters/);
    expect(await messageOf("प्रियांशु")).toMatch(/letters A to Z/);
    expect(await messageOf("Aaa, Bbb, Ccc, Ddd, Eee, Fff")).toMatch(/at most 5/);
    expect(await messageOf("x".repeat(41))).toMatch(/at most 40/);
  });
});
