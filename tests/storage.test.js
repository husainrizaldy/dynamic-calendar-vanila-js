const { describe, test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const {
    toHolidayMap,
    fetchHolidays,
    getHolidayCacheKey,
    loadHolidayCache,
    saveHolidayCache,
    compareEvents,
    loadObject,
    readSettings
} = require("../index.js");

function createMemoryStorage() {
    const items = new Map();
    return {
        getItem: key => items.has(key) ? items.get(key) : null,
        setItem: (key, value) => items.set(key, String(value)),
        clear: () => items.clear()
    };
}

beforeEach(() => {
    globalThis.localStorage = createMemoryStorage();
});

afterEach(() => {
    delete globalThis.localStorage;
});

describe("loadObject", () => {
    test("returns stored objects", () => {
        localStorage.setItem("key", JSON.stringify({ a: 1 }));
        assert.deepEqual(loadObject("key"), { a: 1 });
    });

    test("falls back to an empty object for missing, broken, or wrong data", () => {
        assert.deepEqual(loadObject("missing"), {});
        localStorage.setItem("broken", "{not json");
        assert.deepEqual(loadObject("broken"), {});
        localStorage.setItem("list", "[1,2]");
        assert.deepEqual(loadObject("list"), {});
        localStorage.setItem("number", "5");
        assert.deepEqual(loadObject("number"), {});
    });
});

describe("readSettings", () => {
    test("keeps valid values", () => {
        localStorage.setItem("settings", JSON.stringify({ weekStart: 1, locale: "id-ID", theme: "dark" }));
        assert.deepEqual(readSettings("settings"), { weekStart: 1, locale: "id-ID", theme: "dark" });
    });

    test("replaces invalid values with defaults", () => {
        localStorage.setItem("settings", JSON.stringify({ weekStart: 9, locale: "xx", theme: "blue" }));
        const settings = readSettings("settings");
        assert.equal(settings.weekStart, 0);
        assert.equal(settings.theme, "system");
        assert.ok(["en-US", "id-ID"].includes(settings.locale));
    });
});

describe("compareEvents", () => {
    test("sorts all-day events first, then by time, then by title", () => {
        const events = [
            { title: "B", time: "09:00" },
            { title: "Lunch", time: "12:00" },
            { title: "A", time: "09:00" },
            { title: "All day", time: "" }
        ];
        assert.deepEqual(events.sort(compareEvents).map(event => event.title), ["All day", "A", "B", "Lunch"]);
    });
});

describe("toHolidayMap", () => {
    test("groups holidays by date and drops invalid entries", () => {
        const map = toHolidayMap([
            { date: "2026-12-25", localName: "Hari Raya Natal", name: "Christmas Day" },
            { date: "2026-12-25", localName: "Cuti Bersama", name: "Collective Leave" },
            { date: "2026-02-30", localName: "X", name: "X" },
            null
        ]);
        assert.deepEqual(map, {
            "2026-12-25": [
                { localName: "Hari Raya Natal", name: "Christmas Day" },
                { localName: "Cuti Bersama", name: "Collective Leave" }
            ]
        });
    });
});

describe("holiday cache", () => {
    const days = { "2026-08-17": [{ localName: "HUT RI", name: "Independence Day" }] };

    test("uses one key per country and year", () => {
        assert.equal(getHolidayCacheKey("ID", 2026), "calendar-holidays:ID:2026");
    });

    test("returns a fresh copy", () => {
        saveHolidayCache("ID", 2026, days);
        assert.deepEqual(loadHolidayCache("ID", 2026), days);
        assert.equal(loadHolidayCache("ID", 2027), null);
    });

    test("ignores a copy older than 30 days", () => {
        saveHolidayCache("ID", 2026, days);
        const later = Date.now() + 31 * 24 * 60 * 60 * 1000;
        assert.equal(loadHolidayCache("ID", 2026, later), null);
    });

    test("ignores a copy without a timestamp", () => {
        localStorage.setItem(getHolidayCacheKey("ID", 2026), JSON.stringify({ days }));
        assert.equal(loadHolidayCache("ID", 2026), null);
    });
});

describe("fetchHolidays", () => {
    const realFetch = globalThis.fetch;

    afterEach(() => {
        globalThis.fetch = realFetch;
    });

    function respondWith(status, body) {
        globalThis.fetch = async url => {
            respondWith.lastUrl = url;
            return { ok: status >= 200 && status < 300, status, json: async () => body };
        };
    }

    test("requests one year for one country and returns a map", async () => {
        respondWith(200, [{ date: "2026-01-01", localName: "Tahun Baru", name: "New Year's Day" }]);
        const map = await fetchHolidays("ID", 2026);
        assert.equal(respondWith.lastUrl, "https://date.nager.at/api/v3/PublicHolidays/2026/ID");
        assert.deepEqual(map, { "2026-01-01": [{ localName: "Tahun Baru", name: "New Year's Day" }] });
    });

    test("rejects on an HTTP error status", async () => {
        respondWith(404, null);
        await assert.rejects(fetchHolidays("XX", 2026), /status 404/);
    });

    test("rejects when the body is not a list", async () => {
        respondWith(200, { message: "nope" });
        await assert.rejects(fetchHolidays("ID", 2026), /not a list/);
    });

    test("passes network errors on", async () => {
        globalThis.fetch = async () => {
            throw new TypeError("Failed to fetch");
        };
        await assert.rejects(fetchHolidays("ID", 2026), TypeError);
    });
});
