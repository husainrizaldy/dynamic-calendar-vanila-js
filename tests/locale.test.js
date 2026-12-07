const { describe, test } = require("node:test");
const assert = require("node:assert/strict");
const { MESSAGES, isSupportedLocale, formatMessage, createLocale } = require("../index.js");

describe("MESSAGES", () => {
    test("every language has the same keys", () => {
        const [first, ...others] = Object.values(MESSAGES).map(messages => Object.keys(messages).sort());
        others.forEach(keys => assert.deepEqual(keys, first));
    });

    test("every plural message has an other form", () => {
        Object.values(MESSAGES).forEach(messages => assert.ok(messages.eventCount.other));
    });
});

describe("isSupportedLocale", () => {
    test("accepts only codes from MESSAGES", () => {
        assert.equal(isSupportedLocale("en-US"), true);
        assert.equal(isSupportedLocale("id-ID"), true);
        assert.equal(isSupportedLocale("fr-FR"), false);
        assert.equal(isSupportedLocale("toString"), false);
        assert.equal(isSupportedLocale(null), false);
    });
});

describe("formatMessage", () => {
    test("fills placeholders", () => {
        assert.equal(formatMessage("New event · {date}", { date: "Dec 7" }), "New event · Dec 7");
        assert.equal(formatMessage("{count} events", { count: 0 }), "0 events");
    });

    test("leaves unknown placeholders as they are", () => {
        assert.equal(formatMessage("Hi {name}"), "Hi {name}");
    });
});

describe("createLocale", () => {
    const en = createLocale("en-US");
    const id = createLocale("id-ID");

    test("names months and weekdays", () => {
        assert.equal(en.months[0], "January");
        assert.equal(id.months[11], "Desember");
        assert.equal(en.weekdays[0].long, "Sunday");
        assert.equal(id.weekdays[1].long, "Senin");
    });

    test("formats titles, dates, and ranges", () => {
        assert.equal(en.formatTitle(2026, 11), "December 2026");
        assert.equal(en.formatYear(2026), "2026");
        assert.equal(en.formatDate("2026-12-07"), "December 7, 2026");
        assert.equal(id.formatDate("2026-12-07"), "7 Desember 2026");
        assert.equal(id.formatRange("2026-12-07", "2026-12-12"), "7–12 Desember 2026");
    });

    test("formats times", () => {
        assert.equal(en.formatTime("09:00").replace(/\s/g, " "), "9:00 AM");
        assert.equal(id.formatTime("09:00"), "9.00");
    });

    test("picks plural categories", () => {
        assert.equal(en.pluralCategory(1), "one");
        assert.equal(en.pluralCategory(2), "other");
        assert.equal(id.pluralCategory(1), "other");
    });
});
