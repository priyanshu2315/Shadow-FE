import { describe, expect, it } from "vitest";
import {
  formatCallTime,
  formatClock,
  formatDate,
  formatDuration,
  formatInstant,
  formatTimeRange,
} from "../src/utils/format.js";
import { addMinutes, clockTimeOf, localDateOf, parseClock, parseLocalDate, zonedInstant } from "../src/utils/time.js";

describe("dates and times", () => {
  it("shows a call in its own timezone", () => {
    expect(formatDate("2027-01-04")).toBe("Mon, 4 Jan 2027");
    expect(
      formatCallTime({ startTime: "10:00", endTime: "10:30", timezone: "Asia/Kolkata", startAt: "2027-01-04T04:30:00.000Z" }),
    ).toBe("10:00–10:30 AM IST");
    expect(formatTimeRange({ startTime: "11:30", endTime: "12:15" })).toBe("11:30 AM–12:15 PM");
    expect(formatClock("00:05")).toBe("12:05 AM");
  });

  it("uses the offset of the day of the call", () => {
    const call = { startTime: "09:00", endTime: "10:00", timezone: "America/New_York" };
    expect(formatCallTime({ ...call, localDate: "2027-01-04" })).toBe("9:00–10:00 AM EST");
    expect(formatCallTime({ ...call, localDate: "2027-07-05" })).toBe("9:00–10:00 AM EDT");
  });

  it("shows a dash for unknown values", () => {
    expect(formatInstant(null, "Asia/Kolkata")).toBe("—");
    expect(formatDuration(null)).toBe("—");
    expect(formatDuration(0)).toBe("0 sec");
    expect(formatDuration(1740)).toBe("29 min");
    expect(formatDuration(3900)).toBe("1 h 5 min");
  });

  it("converts between instants and local time", () => {
    expect(localDateOf("2027-01-03T20:00:00Z", "Asia/Kolkata")).toBe("2027-01-04");
    expect(clockTimeOf("2027-01-03T18:30:00Z", "Asia/Kolkata")).toBe("00:00");
    expect(zonedInstant("2027-01-04", "10:00", "Asia/Kolkata").toISOString()).toBe("2027-01-04T04:30:00.000Z");
    // New York changes its clocks on 14 March 2027 at 2:00.
    expect(zonedInstant("2027-03-14", "01:30", "America/New_York").toISOString()).toBe("2027-03-14T06:30:00.000Z");
    expect(zonedInstant("2027-03-14", "03:30", "America/New_York").toISOString()).toBe("2027-03-14T07:30:00.000Z");
  });

  it("suggests an end time only on the same day", () => {
    expect(addMinutes("09:45", 30)).toBe("10:15");
    expect(addMinutes("23:45", 30)).toBeNull();
  });

  it("reads typed times", () => {
    const typed = { "10:30": "10:30", "10:30 PM": "22:30", "1030pm": "22:30", 930: "09:30", "9.05 a.m.": "09:05", 9: "09:00", "12 am": "00:00", "12:15 PM": "12:15", "22:30": "22:30" };
    for (const [text, time] of Object.entries(typed)) expect(parseClock(text), text).toBe(time);
    for (const text of ["", "10:3", "24:00", "13 pm", "0 am", "10:60", "abc"]) expect(parseClock(text), text).toBeNull();
  });

  it("reads typed dates, day first", () => {
    for (const text of ["4/1/2027", "04-01-2027", " 04.01.2027 ", "2027-01-04"]) expect(parseLocalDate(text), text).toBe("2027-01-04");
    for (const text of ["", "30/02/2027", "1/13/2027", "04/01/27", "abc"]) expect(parseLocalDate(text), text).toBeNull();
  });
});
