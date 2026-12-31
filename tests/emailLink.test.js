import { describe, expect, it } from "vitest";
import { signInToken } from "../src/utils/emailLink.js";

describe("the link in an email", () => {
  it("finds the token behind #", () => {
    expect(signInToken("#signin=abc123")).toBe("abc123");
    expect(signInToken("")).toBeNull();
    expect(signInToken("#other")).toBeNull();
  });
});
