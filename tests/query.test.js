import { describe, expect, it } from "vitest";
import { cleanParams, parseTableQuery, withoutSortBy } from "../src/utils/query.js";

const config = { sortBy: "createdAt", sortKeys: ["createdAt", "meetingName"], filters: ["search", "status"] };
const parse = (text) => parseTableQuery(new URLSearchParams(text), config);

describe("list state in the address", () => {
  it("uses the defaults for an empty address", () => {
    expect(parse("")).toEqual({ skip: 0, limit: 20, sortBy: "createdAt", sortOrder: "desc", search: "", status: "" });
  });

  it("reads valid values", () => {
    expect(parse("skip=40&limit=50&sortBy=meetingName&sortOrder=asc&search=stand&status=PAUSED")).toEqual({
      skip: 40,
      limit: 50,
      sortBy: "meetingName",
      sortOrder: "asc",
      search: "stand",
      status: "PAUSED",
    });
  });

  it("ignores broken values, which the API would refuse", () => {
    expect(parse("skip=-5&limit=7&sortBy=password&sortOrder=up")).toMatchObject({
      skip: 0,
      limit: 20,
      sortBy: "createdAt",
      sortOrder: "desc",
    });
  });

  it("sends only real values", () => {
    expect(cleanParams({ skip: 0, search: "", status: undefined, unreadOnly: false })).toEqual({ skip: 0, unreadOnly: false });
    expect(withoutSortBy({ sortBy: "startAt", sortOrder: "asc" })).toEqual({ sortOrder: "asc" });
  });
});
