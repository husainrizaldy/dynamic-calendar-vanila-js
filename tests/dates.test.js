const { describe, test } = require("node:test");
const assert = require("node:assert/strict");
const {
    getDaysInMonth,
    getFirstWeekday,
    getWeekdayOffset,
    isValidWeekday,
    addMonths,
    toDateKey,
    parseDateKey,
    toMonthKey,
    parseMonthKey,
    isValidMonthKey,
    isValidDateKey,
    orderKeys,
    isKeyInMonth,
    addDaysToKey,
    addMonthsToKey,
    getKeyboardTarget,
    getMonthGridRange,
    getWeekRange,
    getYearRange,
    getYearsInRange
} = require("../index.js");

describe("getDaysInMonth", () => {
    test("counts the days of regular months", () => {
        assert.equal(getDaysInMonth(2026, 0), 31);
        assert.equal(getDaysInMonth(2026, 3), 30);
        assert.equal(getDaysInMonth(2026, 11), 31);
    });

    test("follows the leap year rules for February", () => {
        assert.equal(getDaysInMonth(2026, 1), 28);
        assert.equal(getDaysInMonth(2024, 1), 29);
        assert.equal(getDaysInMonth(1900, 1), 28);
        assert.equal(getDaysInMonth(2000, 1), 29);
    });
});

describe("weekdays", () => {
    test("getFirstWeekday returns the weekday of the 1st", () => {
        assert.equal(getFirstWeekday(2026, 11), 2);
        assert.equal(getFirstWeekday(2026, 1), 0);
    });

    test("getWeekdayOffset counts days from the start of the week", () => {
        assert.equal(getWeekdayOffset(0, 0), 0);
        assert.equal(getWeekdayOffset(0, 1), 6);
        assert.equal(getWeekdayOffset(1, 1), 0);
        assert.equal(getWeekdayOffset(6, 1), 5);
    });

    test("isValidWeekday accepts only whole numbers from 0 to 6", () => {
        assert.equal(isValidWeekday(0), true);
        assert.equal(isValidWeekday(6), true);
        assert.equal(isValidWeekday(7), false);
        assert.equal(isValidWeekday(-1), false);
        assert.equal(isValidWeekday(1.5), false);
        assert.equal(isValidWeekday("1"), false);
    });
});

describe("addMonths", () => {
    test("rolls over the year in both directions", () => {
        assert.deepEqual(addMonths(2026, 11, 1), { year: 2027, month: 0 });
        assert.deepEqual(addMonths(2026, 0, -1), { year: 2025, month: 11 });
    });

    test("moves whole years", () => {
        assert.deepEqual(addMonths(2026, 5, 12), { year: 2027, month: 5 });
        assert.deepEqual(addMonths(2026, 5, -24), { year: 2024, month: 5 });
    });
});

describe("date keys", () => {
    test("toDateKey pads month and day", () => {
        assert.equal(toDateKey(2026, 0, 5), "2026-01-05");
        assert.equal(toDateKey(2026, 11, 31), "2026-12-31");
    });

    test("parseDateKey is the inverse of toDateKey", () => {
        assert.deepEqual(parseDateKey("2026-01-05"), { year: 2026, month: 0, day: 5 });
        assert.equal(toDateKey(...Object.values(parseDateKey("2024-02-29"))), "2024-02-29");
    });

    test("month keys round-trip", () => {
        assert.equal(toMonthKey(2026, 8), "2026-09");
        assert.deepEqual(parseMonthKey("2026-09"), { year: 2026, month: 8 });
    });

    test("isValidMonthKey checks the format and the month number", () => {
        assert.equal(isValidMonthKey("2026-12"), true);
        assert.equal(isValidMonthKey("2026-13"), false);
        assert.equal(isValidMonthKey("2026-00"), false);
        assert.equal(isValidMonthKey("26-12"), false);
        assert.equal(isValidMonthKey(null), false);
    });

    test("isValidDateKey rejects dates that don't exist", () => {
        assert.equal(isValidDateKey("2026-12-07"), true);
        assert.equal(isValidDateKey("2024-02-29"), true);
        assert.equal(isValidDateKey("2026-02-29"), false);
        assert.equal(isValidDateKey("2026-02-30"), false);
        assert.equal(isValidDateKey("2026-13-01"), false);
        assert.equal(isValidDateKey("2026-1-5"), false);
        assert.equal(isValidDateKey(undefined), false);
    });

    test("keys compare correctly as strings", () => {
        assert.deepEqual(orderKeys("2026-12-10", "2026-02-28"), ["2026-02-28", "2026-12-10"]);
        assert.deepEqual(orderKeys("2025-12-31", "2026-01-01"), ["2025-12-31", "2026-01-01"]);
    });

    test("isKeyInMonth", () => {
        assert.equal(isKeyInMonth("2026-12-07", 2026, 11), true);
        assert.equal(isKeyInMonth("2026-11-30", 2026, 11), false);
    });
});

describe("date arithmetic", () => {
    test("addDaysToKey crosses months, years, and leap days", () => {
        assert.equal(addDaysToKey("2026-12-31", 1), "2027-01-01");
        assert.equal(addDaysToKey("2027-01-01", -1), "2026-12-31");
        assert.equal(addDaysToKey("2024-02-28", 1), "2024-02-29");
        assert.equal(addDaysToKey("2026-02-28", 1), "2026-03-01");
    });

    test("addMonthsToKey clamps to the end of shorter months", () => {
        assert.equal(addMonthsToKey("2024-03-31", -1), "2024-02-29");
        assert.equal(addMonthsToKey("2026-03-31", -1), "2026-02-28");
        assert.equal(addMonthsToKey("2026-01-31", 3), "2026-04-30");
        assert.equal(addMonthsToKey("2024-02-29", 12), "2025-02-28");
    });
});

describe("getKeyboardTarget", () => {
    const wednesday = "2026-12-09";

    test("arrows move by days and weeks", () => {
        assert.equal(getKeyboardTarget(wednesday, "ArrowLeft", false, 0), "2026-12-08");
        assert.equal(getKeyboardTarget(wednesday, "ArrowRight", false, 0), "2026-12-10");
        assert.equal(getKeyboardTarget(wednesday, "ArrowUp", false, 0), "2026-12-02");
        assert.equal(getKeyboardTarget(wednesday, "ArrowDown", false, 0), "2026-12-16");
    });

    test("Home and End follow the week start", () => {
        assert.equal(getKeyboardTarget(wednesday, "Home", false, 0), "2026-12-06");
        assert.equal(getKeyboardTarget(wednesday, "End", false, 0), "2026-12-12");
        assert.equal(getKeyboardTarget(wednesday, "Home", false, 1), "2026-12-07");
        assert.equal(getKeyboardTarget(wednesday, "End", false, 1), "2026-12-13");
    });

    test("Page Up and Page Down move months, with Shift years", () => {
        assert.equal(getKeyboardTarget(wednesday, "PageUp", false, 0), "2026-11-09");
        assert.equal(getKeyboardTarget(wednesday, "PageDown", false, 0), "2027-01-09");
        assert.equal(getKeyboardTarget(wednesday, "PageUp", true, 0), "2025-12-09");
    });

    test("other keys return null", () => {
        assert.equal(getKeyboardTarget(wednesday, "a", false, 0), null);
    });
});

describe("visible ranges", () => {
    test("getMonthGridRange covers 42 days and follows the week start", () => {
        assert.deepEqual(getMonthGridRange(2026, 11, 0), ["2026-11-29", "2027-01-09"]);
        assert.deepEqual(getMonthGridRange(2026, 11, 1), ["2026-11-30", "2027-01-10"]);
    });

    test("getMonthGridRange starts with a full leading week when the 1st starts the week", () => {
        assert.deepEqual(getMonthGridRange(2026, 1, 0), ["2026-02-01", "2026-03-14"]);
    });

    test("getWeekRange returns the week around a date", () => {
        assert.deepEqual(getWeekRange("2026-12-09", 0), ["2026-12-06", "2026-12-12"]);
        assert.deepEqual(getWeekRange("2026-12-06", 1), ["2026-11-30", "2026-12-06"]);
        assert.deepEqual(getWeekRange("2027-01-01", 0), ["2026-12-27", "2027-01-02"]);
    });

    test("getYearRange", () => {
        assert.deepEqual(getYearRange(2026), ["2026-01-01", "2026-12-31"]);
    });

    test("getYearsInRange lists every year a range touches", () => {
        assert.deepEqual(getYearsInRange(["2026-02-01", "2026-03-14"]), [2026]);
        assert.deepEqual(getYearsInRange(["2026-12-27", "2027-01-02"]), [2026, 2027]);
    });
});
