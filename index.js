// code by uce
const MESSAGES = {
    "en-US": {
        year: "Year",
        month: "Month",
        today: "Today",
        weekStart: "First day of the week",
        startsOn: "Starts {day}",
        mode: "Selection mode",
        single: "Single date",
        range: "Date range",
        language: "Language",
        theme: "Theme",
        themeSystem: "System theme",
        themeLight: "Light",
        themeDark: "Dark",
        previous: "Previous",
        next: "Next",
        previousMonth: "Previous month",
        nextMonth: "Next month",
        previousWeek: "Previous week",
        nextWeek: "Next week",
        previousYear: "Previous year",
        nextYear: "Next year",
        view: "View",
        viewMonth: "Month",
        viewWeek: "Week",
        viewYear: "Year",
        addEvent: "Add event",
        newEvent: "New event · {date}",
        eventTitle: "Title",
        eventTime: "Time",
        cancel: "Cancel",
        save: "Save",
        delete: "Delete",
        deleteEvent: "Delete {title}",
        allDay: "All day",
        noEvents: "No events",
        selectDate: "Select a date to see its events",
        selectRangeStart: "Select the first date of the range",
        selectRangeEnd: "From {date}, select the last date",
        eventCount: { one: "{count} event", other: "{count} events" },
        holiday: "Holiday",
        loadingHolidays: "Loading holidays…",
        holidaysError: "Couldn't load holidays.",
        retry: "Try again",
        dueDate: "Due date",
        chooseDate: "Choose date",
        choose: "Choose",
        invalidDate: "Use the format YYYY-MM-DD"
    },
    "id-ID": {
        year: "Tahun",
        month: "Bulan",
        today: "Hari ini",
        weekStart: "Hari pertama dalam minggu",
        startsOn: "Mulai {day}",
        mode: "Mode pilihan",
        single: "Satu tanggal",
        range: "Rentang tanggal",
        language: "Bahasa",
        theme: "Tema",
        themeSystem: "Tema sistem",
        themeLight: "Terang",
        themeDark: "Gelap",
        previous: "Sebelumnya",
        next: "Berikutnya",
        previousMonth: "Bulan sebelumnya",
        nextMonth: "Bulan berikutnya",
        previousWeek: "Pekan sebelumnya",
        nextWeek: "Pekan berikutnya",
        previousYear: "Tahun sebelumnya",
        nextYear: "Tahun berikutnya",
        view: "Tampilan",
        viewMonth: "Bulan",
        viewWeek: "Pekan",
        viewYear: "Tahun",
        addEvent: "Tambah acara",
        newEvent: "Acara baru · {date}",
        eventTitle: "Judul",
        eventTime: "Jam",
        cancel: "Batal",
        save: "Simpan",
        delete: "Hapus",
        deleteEvent: "Hapus {title}",
        allDay: "Sepanjang hari",
        noEvents: "Tidak ada acara",
        selectDate: "Pilih tanggal untuk melihat acaranya",
        selectRangeStart: "Pilih tanggal awal rentang",
        selectRangeEnd: "Dari {date}, pilih tanggal akhir",
        eventCount: { other: "{count} acara" },
        holiday: "Hari libur",
        loadingHolidays: "Memuat hari libur…",
        holidaysError: "Gagal memuat hari libur.",
        retry: "Coba lagi",
        dueDate: "Tenggat",
        chooseDate: "Pilih tanggal",
        choose: "Pilih",
        invalidDate: "Gunakan format YYYY-MM-DD"
    }
};
const THEMES = ["system", "light", "dark"];
const VIEWS = ["month", "week", "year"];
const VIEW_UNITS = { month: "Month", week: "Week", year: "Year" };
const YEAR_RANGE = 10;
const GRID_CELLS = 42;
const EVENTS_KEY = "calendar-events";
const SETTINGS_KEY = "calendar-settings";
const HOLIDAYS_KEY = "calendar-holidays";
const HOLIDAYS_URL = "https://date.nager.at/api/v3/PublicHolidays";
const HOLIDAYS_MAX_AGE = 30 * 24 * 60 * 60 * 1000;

function getDaysInMonth(year, month) {
    return new Date(year, month + 1, 0).getDate();
}

function getFirstWeekday(year, month) {
    return new Date(year, month, 1).getDay();
}

function getWeekdayOffset(weekday, weekStart) {
    return (weekday - weekStart + 7) % 7;
}

function isValidWeekday(value) {
    return Number.isInteger(value) && value >= 0 && value < 7;
}

function addMonths(year, month, delta) {
    const date = new Date(year, month + delta, 1);
    return { year: date.getFullYear(), month: date.getMonth() };
}

function toDateKey(year, month, day) {
    const mm = String(month + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    return `${year}-${mm}-${dd}`;
}

function parseDateKey(key) {
    const [year, month, day] = key.split("-").map(Number);
    return { year, month: month - 1, day };
}

function toMonthKey(year, month) {
    return toDateKey(year, month, 1).slice(0, 7);
}

function parseMonthKey(key) {
    const [year, month] = key.split("-").map(Number);
    return { year, month: month - 1 };
}

function isValidMonthKey(key) {
    return /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(key ?? "");
}

function isValidDateKey(key) {
    return /^[1-9]\d{3}-\d{2}-\d{2}$/.test(key ?? "") && dateToKey(keyToDate(key)) === key;
}

function dateToKey(date) {
    return toDateKey(date.getFullYear(), date.getMonth(), date.getDate());
}

function keyToDate(key) {
    const { year, month, day } = parseDateKey(key);
    return new Date(year, month, day);
}

function getTodayKey() {
    return dateToKey(new Date());
}

function isSupportedLocale(code) {
    return typeof code === "string" && Object.hasOwn(MESSAGES, code);
}

function getDefaultLocale() {
    const supported = Object.keys(MESSAGES);
    const languages = navigator.languages ?? [navigator.language];
    const match = languages
        .map(language => supported.find(code => code.split("-")[0] === language.split("-")[0]))
        .find(Boolean);
    return match ?? supported[0];
}

function formatMessage(template, params = {}) {
    return template.replace(/\{(\w+)\}/g, (placeholder, name) => params[name] ?? placeholder);
}

function createLocale(code) {
    const format = options => new Intl.DateTimeFormat(code, options);
    const monthName = format({ month: "long" });
    const weekdayLong = format({ weekday: "long" });
    const weekdayShort = format({ weekday: "short" });
    const weekdayNarrow = format({ weekday: "narrow" });
    const title = format({ month: "long", year: "numeric" });
    const yearOnly = format({ year: "numeric" });
    const fullDate = format({ day: "numeric", month: "long", year: "numeric" });
    const shortDate = format({ day: "numeric", month: "short" });
    const time = format({ hour: "numeric", minute: "2-digit" });
    const plural = new Intl.PluralRules(code);

    return {
        code,
        messages: MESSAGES[code],
        months: Array.from({ length: 12 }, (_, month) => monthName.format(new Date(2000, month, 1))),
        weekdays: Array.from({ length: 7 }, (_, weekday) => {
            const sample = new Date(2000, 0, 2 + weekday);
            return {
                long: weekdayLong.format(sample),
                short: weekdayShort.format(sample),
                narrow: weekdayNarrow.format(sample)
            };
        }),
        formatTitle: (year, month) => title.format(new Date(year, month, 1)),
        formatYear: year => yearOnly.format(new Date(year, 0, 1)),
        formatDate: key => fullDate.format(keyToDate(key)),
        formatShortDate: key => shortDate.format(keyToDate(key)),
        formatRange: (start, end) => fullDate.formatRange(keyToDate(start), keyToDate(end)),
        formatTime: value => {
            const [hours, minutes] = value.split(":").map(Number);
            return time.format(new Date(2000, 0, 1, hours, minutes));
        },
        pluralCategory: count => plural.select(count)
    };
}

function orderKeys(a, b) {
    return a <= b ? [a, b] : [b, a];
}

function setParam(params, name, value) {
    if (value) {
        params.set(name, value);
    } else {
        params.delete(name);
    }
}

function isKeyInMonth(key, year, month) {
    const parsed = parseDateKey(key);
    return parsed.year === year && parsed.month === month;
}

function addDaysToKey(key, delta) {
    const date = keyToDate(key);
    date.setDate(date.getDate() + delta);
    return dateToKey(date);
}

function addMonthsToKey(key, delta) {
    const { year, month, day } = parseDateKey(key);
    const target = addMonths(year, month, delta);
    return toDateKey(target.year, target.month, Math.min(day, getDaysInMonth(target.year, target.month)));
}

function getKeyboardTarget(key, pressedKey, shiftKey, weekStart) {
    const offset = getWeekdayOffset(keyToDate(key).getDay(), weekStart);
    const monthStep = shiftKey ? 12 : 1;
    switch (pressedKey) {
        case "ArrowLeft": return addDaysToKey(key, -1);
        case "ArrowRight": return addDaysToKey(key, 1);
        case "ArrowUp": return addDaysToKey(key, -7);
        case "ArrowDown": return addDaysToKey(key, 7);
        case "Home": return addDaysToKey(key, -offset);
        case "End": return addDaysToKey(key, 6 - offset);
        case "PageUp": return addMonthsToKey(key, -monthStep);
        case "PageDown": return addMonthsToKey(key, monthStep);
        default: return null;
    }
}

function getMonthGridRange(year, month, weekStart) {
    const leadingDays = getWeekdayOffset(getFirstWeekday(year, month), weekStart);
    const first = dateToKey(new Date(year, month, 1 - leadingDays));
    return [first, addDaysToKey(first, GRID_CELLS - 1)];
}

function getWeekRange(key, weekStart) {
    const first = addDaysToKey(key, -getWeekdayOffset(keyToDate(key).getDay(), weekStart));
    return [first, addDaysToKey(first, 6)];
}

function getYearRange(year) {
    return [toDateKey(year, 0, 1), toDateKey(year, 11, 31)];
}

function getYearsInRange([first, last]) {
    const firstYear = parseDateKey(first).year;
    const lastYear = parseDateKey(last).year;
    return Array.from({ length: lastYear - firstYear + 1 }, (_, index) => firstYear + index);
}

function toHolidayMap(items) {
    return items
        .filter(item => isValidDateKey(item?.date))
        .reduce((days, { date, localName, name }) => ({
            ...days,
            [date]: [...(days[date] ?? []), { localName, name }]
        }), {});
}

async function fetchHolidays(country, year) {
    const response = await fetch(`${HOLIDAYS_URL}/${year}/${country}`);
    if (!response.ok) {
        throw new Error(`Holiday request failed with status ${response.status}`);
    }
    const items = await response.json();
    if (!Array.isArray(items)) {
        throw new Error("Holiday response is not a list");
    }
    return toHolidayMap(items);
}

function getHolidayCacheKey(country, year) {
    return `${HOLIDAYS_KEY}:${country}:${year}`;
}

function loadHolidayCache(country, year, now = Date.now()) {
    const { savedAt, days } = loadObject(getHolidayCacheKey(country, year));
    const isFresh = Number.isFinite(savedAt) && now - savedAt < HOLIDAYS_MAX_AGE;
    return isFresh && days && typeof days === "object" ? days : null;
}

function saveHolidayCache(country, year, days) {
    saveObject(getHolidayCacheKey(country, year), { savedAt: Date.now(), days });
}

function createId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function compareEvents(a, b) {
    return a.time.localeCompare(b.time) || a.title.localeCompare(b.title);
}

function loadObject(storageKey) {
    try {
        const data = JSON.parse(localStorage.getItem(storageKey));
        return data && typeof data === "object" && !Array.isArray(data) ? data : {};
    } catch {
        return {};
    }
}

function saveObject(storageKey, value) {
    localStorage.setItem(storageKey, JSON.stringify(value));
}

function readSettings(storageKey) {
    const { weekStart, locale, theme } = loadObject(storageKey);
    return {
        weekStart: isValidWeekday(weekStart) ? weekStart : 0,
        locale: isSupportedLocale(locale) ? locale : getDefaultLocale(),
        theme: THEMES.includes(theme) ? theme : "system"
    };
}

function setValue(element, value) {
    if (element) {
        element.value = String(value);
    }
}

function createElement(tag, { classes = [], text, attrs = {} } = {}) {
    const element = document.createElement(tag);
    element.classList.add(...classes);
    if (text !== undefined) {
        element.textContent = text;
    }
    Object.entries(attrs).forEach(([name, value]) => element.setAttribute(name, value));
    return element;
}

class Calendar {
    constructor(root) {
        this.root = root;
        this.yearSelect = root.querySelector("[data-calendar-year]");
        this.monthSelect = root.querySelector("[data-calendar-month]");
        this.prevButton = root.querySelector("[data-calendar-prev]");
        this.nextButton = root.querySelector("[data-calendar-next]");
        this.todayButton = root.querySelector("[data-calendar-today]");
        this.title = root.querySelector("[data-calendar-title]");
        this.grid = root.querySelector("[data-calendar-grid]");
        this.agendaTitle = root.querySelector("[data-calendar-agenda-title]");
        this.agendaList = root.querySelector("[data-calendar-agenda-list]");
        this.addButton = root.querySelector("[data-calendar-add]");
        this.dialog = root.querySelector("[data-calendar-dialog]");
        this.dialogTitle = root.querySelector("[data-calendar-dialog-title]");
        this.form = root.querySelector("[data-calendar-form]");
        this.weekStartSelect = root.querySelector("[data-calendar-week-start]");
        this.modeSelect = root.querySelector("[data-calendar-mode]");
        this.localeSelect = root.querySelector("[data-calendar-locale]");
        this.themeSelect = root.querySelector("[data-calendar-theme]");
        this.viewSelect = root.querySelector("[data-calendar-view]");
        this.holidayStatus = root.querySelector("[data-calendar-holiday-status]");
        this.holidayCountry = root.dataset.holidays?.toUpperCase() || null;

        const name = root.dataset.calendar;
        this.eventsKey = name ? `${EVENTS_KEY}:${name}` : EVENTS_KEY;
        this.settingsKey = name ? `${SETTINGS_KEY}:${name}` : SETTINGS_KEY;
        this.paramPrefix = name ? `${name}-` : "";
        this.syncsUrl = root.dataset.syncUrl !== "false";

        const today = new Date();
        this.state = {
            year: today.getFullYear(),
            month: today.getMonth(),
            view: "month",
            selectionMode: "single",
            selectedDate: null,
            rangeStart: null,
            rangeEnd: null,
            hoverDate: null,
            focusedDate: null,
            highlightedWeekday: null,
            ...readSettings(this.settingsKey),
            events: loadObject(this.eventsKey),
            holidays: {},
            ...(this.syncsUrl ? this.readUrlState() : {})
        };

        if (this.yearSelect) {
            this.populateYearSelect();
        }
        if (this.monthSelect) {
            this.populateMonthSelect();
        }
        this.weekdayCells = this.createWeekdayCells();
        this.dayContent = [];
        this.grid.append(...this.weekdayCells);

        this.bindEvents();
        this.render();
        this.syncUrl({ initial: true });
        this.loadHolidays();
    }

    setState(patch) {
        this.state = { ...this.state, ...patch };
        this.render();
        this.syncUrl();
        this.loadHolidays();
    }

    getVisibleRange() {
        const { view, year, month, weekStart } = this.state;
        switch (view) {
            case "week": return getWeekRange(this.getTabbableDate(), weekStart);
            case "year": return getYearRange(year);
            default: return getMonthGridRange(year, month, weekStart);
        }
    }

    getTitle() {
        const { view, year, month } = this.state;
        switch (view) {
            case "week": return this.locale.formatRange(...this.getVisibleRange());
            case "year": return this.locale.formatYear(year);
            default: return this.locale.formatTitle(year, month);
        }
    }

    loadHolidays() {
        if (this.holidayCountry) {
            getYearsInRange(this.getVisibleRange()).forEach(year => this.loadHolidayYear(year));
        }
    }

    async loadHolidayYear(year) {
        if (this.state.holidays[year]) {
            return;
        }
        const country = this.holidayCountry;
        const cached = loadHolidayCache(country, year);
        if (cached) {
            this.setHolidayYear(year, { status: "ready", days: cached });
            return;
        }

        this.setHolidayYear(year, { status: "loading" });
        try {
            const days = await fetchHolidays(country, year);
            saveHolidayCache(country, year, days);
            this.setHolidayYear(year, { status: "ready", days });
        } catch (error) {
            console.warn(error);
            this.setHolidayYear(year, { status: "error" });
        }
    }

    setHolidayYear(year, entry) {
        this.setState({ holidays: { ...this.state.holidays, [year]: entry } });
    }

    retryHolidays() {
        const holidays = Object.fromEntries(
            Object.entries(this.state.holidays).filter(([, entry]) => entry.status !== "error")
        );
        this.setState({ holidays });
    }

    getHolidays(date) {
        const entry = this.state.holidays[parseDateKey(date).year];
        const useLocalName = this.locale.code.split("-")[1] === this.holidayCountry;
        return (entry?.days?.[date] ?? []).map(holiday => useLocalName ? holiday.localName : holiday.name);
    }

    getHolidayEntries(from, to) {
        return Object.values(this.state.holidays)
            .flatMap(entry => Object.keys(entry.days ?? {}))
            .filter(date => date >= from && date <= to)
            .flatMap(date => this.getHolidays(date).map(holiday => ({ date, holiday })));
    }

    selectDate(date) {
        const key = isValidDateKey(date) ? date : null;
        const { year, month } = key ? parseDateKey(key) : parseDateKey(getTodayKey());
        this.setState({ year, month, selectedDate: key, focusedDate: key, hoverDate: null });
    }

    focus() {
        this.grid.querySelector('[data-date][tabindex="0"]')?.focus();
    }

    emit(name, detail) {
        this.root.dispatchEvent(new CustomEvent(`calendar:${name}`, { bubbles: true, detail }));
    }

    saveStored(storageKey, value) {
        saveObject(storageKey, value);
        document.dispatchEvent(new CustomEvent("calendar:storagechange", { detail: { key: storageKey, source: this } }));
    }

    handleStorageChange(storageKey) {
        if (storageKey === this.eventsKey) {
            this.setState({ events: loadObject(this.eventsKey) });
        } else if (storageKey === this.settingsKey) {
            this.setState(readSettings(this.settingsKey));
        }
    }

    param(name) {
        return this.paramPrefix + name;
    }

    readUrlState() {
        const params = new URLSearchParams(location.search);
        const date = params.get(this.param("date"));
        const from = params.get(this.param("from"));
        const to = params.get(this.param("to"));
        const monthParam = params.get(this.param("month"));
        const viewParam = params.get(this.param("view"));
        const isRange = params.get(this.param("mode")) === "range";
        const state = {
            view: VIEWS.includes(viewParam) ? viewParam : "month",
            selectionMode: isRange ? "range" : "single",
            selectedDate: null,
            rangeStart: null,
            rangeEnd: null
        };

        if (isRange && isValidDateKey(from)) {
            const { year, month } = parseDateKey(from);
            const rangeEnd = isValidDateKey(to) && to >= from ? to : null;
            Object.assign(state, { year, month, rangeStart: from, rangeEnd });
        } else if (!isRange && isValidDateKey(date)) {
            const { year, month } = parseDateKey(date);
            Object.assign(state, { year, month, selectedDate: date });
        }
        if (isValidMonthKey(monthParam)) {
            Object.assign(state, parseMonthKey(monthParam));
        }
        return state;
    }

    syncUrl({ initial = false } = {}) {
        if (!this.syncsUrl) {
            return;
        }
        const { view, year, month, selectionMode, selectedDate, rangeStart, rangeEnd } = this.state;
        const isRange = selectionMode === "range";
        const params = new URLSearchParams(location.search);
        const monthKey = toMonthKey(year, month);
        const monthChanged = params.get(this.param("month")) !== monthKey;
        const viewChanged = (params.get(this.param("view")) ?? "month") !== view;

        params.set(this.param("month"), monthKey);
        setParam(params, this.param("view"), view === "month" ? null : view);
        setParam(params, this.param("mode"), isRange ? "range" : null);
        setParam(params, this.param("date"), isRange ? null : selectedDate);
        setParam(params, this.param("from"), isRange ? rangeStart : null);
        setParam(params, this.param("to"), isRange ? rangeEnd : null);

        const search = `?${params}`;
        if (search === location.search) {
            return;
        }
        const url = location.pathname + search + location.hash;
        if ((monthChanged || viewChanged) && !initial) {
            history.pushState(null, "", url);
        } else {
            history.replaceState(null, "", url);
        }
    }

    populateYearSelect() {
        const { year } = this.state;
        for (let y = year - YEAR_RANGE; y <= year + YEAR_RANGE; y++) {
            this.yearSelect.append(this.createYearOption(y));
        }
    }

    createYearOption(year) {
        return createElement("option", { text: year, attrs: { value: year } });
    }

    ensureYearOption(year) {
        if (this.yearSelect.querySelector(`option[value="${year}"]`)) {
            return;
        }
        const nextOption = Array.from(this.yearSelect.options).find(option => Number(option.value) > year);
        this.yearSelect.insertBefore(this.createYearOption(year), nextOption ?? null);
    }

    populateMonthSelect() {
        for (let month = 0; month < 12; month++) {
            this.monthSelect.append(createElement("option", { attrs: { value: month } }));
        }
    }

    createWeekdayCells() {
        return Array.from({ length: 7 }, (_, weekday) => {
            const cell = createElement("button", {
                classes: ["calendar-weekday"],
                attrs: { type: "button", "data-weekday": weekday }
            });
            cell.append(
                createElement("span", { classes: ["d-none", "d-sm-inline"], attrs: { "aria-hidden": "true" } }),
                createElement("span", { classes: ["d-sm-none"], attrs: { "aria-hidden": "true" } })
            );
            return cell;
        });
    }

    t(key, params) {
        return formatMessage(this.locale.messages[key], params);
    }

    formatEventCount(count) {
        const forms = this.locale.messages.eventCount;
        return formatMessage(forms[this.locale.pluralCategory(count)] ?? forms.other, { count });
    }

    bindEvents() {
        this.yearSelect?.addEventListener("change", () => this.setState({ year: Number(this.yearSelect.value) }));
        this.monthSelect?.addEventListener("change", () => this.setState({ month: Number(this.monthSelect.value) }));
        this.prevButton?.addEventListener("click", () => this.step(-1));
        this.nextButton?.addEventListener("click", () => this.step(1));
        this.viewSelect?.addEventListener("change", () => this.setState({ view: this.viewSelect.value, hoverDate: null }));
        this.todayButton?.addEventListener("click", () => this.goToToday());
        this.weekStartSelect?.addEventListener("change", () => this.updateSettings({ weekStart: Number(this.weekStartSelect.value) }));
        this.localeSelect?.addEventListener("change", () => this.updateSettings({ locale: this.localeSelect.value }));
        this.themeSelect?.addEventListener("change", () => this.updateSettings({ theme: this.themeSelect.value }));
        this.modeSelect?.addEventListener("change", () => this.setState({ selectionMode: this.modeSelect.value, hoverDate: null }));
        this.grid.addEventListener("click", event => this.handleGridClick(event));
        this.grid.addEventListener("keydown", event => this.handleGridKeydown(event));
        this.grid.addEventListener("pointerover", event => this.handleGridPointerOver(event));
        this.grid.addEventListener("pointerleave", () => this.setHoverDate(null));
        this.addButton?.addEventListener("click", () => this.openDialog());
        this.form?.addEventListener("submit", event => this.handleFormSubmit(event));
        this.dialog?.addEventListener("close", () => this.form.reset());
        this.agendaList?.addEventListener("click", event => this.handleAgendaClick(event));
        this.holidayStatus?.addEventListener("click", event => {
            if (event.target.closest("[data-holiday-retry]")) {
                this.retryHolidays();
            }
        });
        document.addEventListener("calendar:storagechange", event => {
            if (event.detail.source !== this) {
                this.handleStorageChange(event.detail.key);
            }
        });
        window.addEventListener("storage", event => this.handleStorageChange(event.key));
        if (this.syncsUrl) {
            window.addEventListener("popstate", () => this.setState(this.readUrlState()));
        }
    }

    openDialog() {
        this.dialogTitle.textContent = this.t("newEvent", { date: this.locale.formatDate(this.state.selectedDate) });
        this.dialog.showModal();
    }

    handleFormSubmit(event) {
        if (event.submitter?.value !== "save") {
            return;
        }
        const data = new FormData(this.form);
        this.addEvent(this.state.selectedDate, {
            title: data.get("title").trim(),
            time: data.get("time")
        });
    }

    handleAgendaClick(event) {
        const deleteButton = event.target.closest("[data-event-id]");
        if (deleteButton) {
            this.deleteEvent(deleteButton.dataset.eventDate, deleteButton.dataset.eventId);
            (this.addButton.disabled ? this.agendaTitle : this.addButton).focus();
        }
    }

    addEvent(date, { title, time }) {
        const { events } = this.state;
        const dayEvents = [...(events[date] ?? []), { id: createId(), title, time }].sort(compareEvents);
        this.updateEvents({ ...events, [date]: dayEvents });
    }

    deleteEvent(date, id) {
        const { [date]: dayEvents = [], ...otherEvents } = this.state.events;
        const remaining = dayEvents.filter(event => event.id !== id);
        this.updateEvents(remaining.length ? { ...otherEvents, [date]: remaining } : otherEvents);
    }

    updateEvents(events) {
        this.saveStored(this.eventsKey, events);
        this.setState({ events });
    }

    updateSettings(patch) {
        const { weekStart, locale, theme } = { ...this.state, ...patch };
        this.saveStored(this.settingsKey, { weekStart, locale, theme });
        this.setState(patch);
    }

    step(delta) {
        const { view, year, month } = this.state;
        if (view === "week") {
            const focusedDate = addDaysToKey(this.getTabbableDate(), delta * 7);
            const target = parseDateKey(focusedDate);
            this.setState({ year: target.year, month: target.month, focusedDate });
        } else if (view === "year") {
            this.setState({ year: year + delta });
        } else {
            this.setState(addMonths(year, month, delta));
        }
    }

    goToToday() {
        const today = new Date();
        this.setState({ year: today.getFullYear(), month: today.getMonth(), focusedDate: getTodayKey() });
    }

    openMonth(month) {
        this.setState({ view: "month", month, hoverDate: null });
        this.focus();
    }

    handleGridClick(event) {
        const monthButton = event.target.closest("[data-month]");
        if (monthButton) {
            this.openMonth(Number(monthButton.dataset.month));
            return;
        }

        const weekdayCell = event.target.closest("[data-weekday]");
        if (weekdayCell) {
            this.toggleWeekday(Number(weekdayCell.dataset.weekday));
            return;
        }

        const dayCell = event.target.closest("[data-date]");
        if (!dayCell) {
            return;
        }
        if (this.state.selectionMode === "range") {
            this.pickRangeDate(dayCell.dataset.date);
        } else {
            this.toggleDate(dayCell.dataset.date);
        }
    }

    isPickingRange() {
        const { selectionMode, rangeStart, rangeEnd } = this.state;
        return selectionMode === "range" && rangeStart !== null && rangeEnd === null;
    }

    handleGridPointerOver(event) {
        const dayCell = event.target.closest("[data-date]");
        if (dayCell && this.isPickingRange()) {
            this.setHoverDate(dayCell.dataset.date);
        }
    }

    setHoverDate(date) {
        if (this.state.hoverDate !== date) {
            this.setState({ hoverDate: date });
        }
    }

    handleGridKeydown(event) {
        const dayCell = event.target.closest("[data-date]");
        if (!dayCell) {
            return;
        }

        if (event.key === "Escape" && this.isPickingRange()) {
            event.preventDefault();
            this.setState({ rangeStart: null, hoverDate: null });
            return;
        }

        const target = getKeyboardTarget(dayCell.dataset.date, event.key, event.shiftKey, this.state.weekStart);
        if (target) {
            event.preventDefault();
            this.moveFocus(target);
        }
    }

    moveFocus(date) {
        const { year, month } = parseDateKey(date);
        this.setState({ year, month, focusedDate: date, hoverDate: null });
        this.focusDate(date);
    }

    focusDate(date) {
        this.grid.querySelector(`[data-date="${date}"]`).focus();
    }

    toggleWeekday(weekday) {
        const { highlightedWeekday } = this.state;
        this.setState({ highlightedWeekday: highlightedWeekday === weekday ? null : weekday });
    }

    toggleDate(date) {
        const { year, month } = parseDateKey(date);
        const selectedDate = this.state.selectedDate === date ? null : date;
        this.setState({ year, month, focusedDate: date, selectedDate });
        this.focusDate(date);
        this.emit("select", { date: selectedDate });
    }

    pickRangeDate(date) {
        const { year, month } = parseDateKey(date);
        const [rangeStart, rangeEnd] = this.isPickingRange()
            ? orderKeys(this.state.rangeStart, date)
            : [date, null];
        this.setState({ year, month, focusedDate: date, hoverDate: null, rangeStart, rangeEnd });
        this.focusDate(date);
        if (rangeEnd) {
            this.emit("select", { from: rangeStart, to: rangeEnd });
        }
    }

    getRangeBounds() {
        const { selectionMode, rangeStart, rangeEnd, hoverDate, focusedDate } = this.state;
        if (selectionMode !== "range" || !rangeStart) {
            return null;
        }
        return orderKeys(rangeStart, rangeEnd ?? hoverDate ?? focusedDate ?? rangeStart);
    }

    getTabbableDate() {
        const { view, year, month, focusedDate, selectedDate, rangeStart } = this.state;
        const isVisible = view === "year"
            ? key => parseDateKey(key).year === year
            : key => isKeyInMonth(key, year, month);
        const candidates = [focusedDate, selectedDate, rangeStart, getTodayKey()];
        return candidates.find(key => key && isVisible(key)) ?? toDateKey(year, month, 1);
    }

    render() {
        const { view, year, month, weekStart, selectionMode } = this.state;
        const unit = VIEW_UNITS[view];
        this.renderLocale();
        this.renderTheme();
        if (this.title) {
            this.title.textContent = this.getTitle();
        }
        this.prevButton?.setAttribute("aria-label", this.t(`previous${unit}`));
        this.nextButton?.setAttribute("aria-label", this.t(`next${unit}`));
        setValue(this.viewSelect, view);
        if (this.yearSelect) {
            this.ensureYearOption(year);
            this.yearSelect.value = String(year);
        }
        setValue(this.monthSelect, month);
        setValue(this.weekStartSelect, weekStart);
        setValue(this.modeSelect, selectionMode);

        this.renderWeekdays();
        this.renderDays();
        this.renderAgenda();
        this.renderHolidayStatus();
    }

    renderHolidayStatus() {
        if (!this.holidayStatus) {
            return;
        }
        const statuses = getYearsInRange(this.getVisibleRange()).map(year => this.state.holidays[year]?.status);
        if (statuses.includes("loading")) {
            this.holidayStatus.replaceChildren(this.t("loadingHolidays"));
        } else if (statuses.includes("error")) {
            this.holidayStatus.replaceChildren(
                this.t("holidaysError") + " ",
                createElement("button", {
                    classes: ["btn", "btn-sm"],
                    text: this.t("retry"),
                    attrs: { type: "button", "data-holiday-retry": "" }
                })
            );
        } else {
            this.holidayStatus.replaceChildren();
        }
    }

    renderTheme() {
        if (!this.themeSelect) {
            return;
        }
        const { theme } = this.state;
        this.themeSelect.value = theme;
        if (theme === "system") {
            delete document.documentElement.dataset.theme;
        } else {
            document.documentElement.dataset.theme = theme;
        }
    }

    renderLocale() {
        const code = this.state.locale;
        if (this.locale?.code === code) {
            return;
        }

        this.locale = createLocale(code);
        this.root.lang = code;
        setValue(this.localeSelect, code);

        this.root.querySelectorAll("[data-i18n]").forEach(element => {
            element.textContent = this.t(element.dataset.i18n);
        });
        this.root.querySelectorAll("[data-i18n-aria-label]").forEach(element => {
            element.setAttribute("aria-label", this.t(element.dataset.i18nAriaLabel));
        });

        Array.from(this.monthSelect?.options ?? []).forEach((option, month) => {
            option.textContent = this.locale.months[month];
        });
        Array.from(this.weekStartSelect?.options ?? []).forEach(option => {
            option.textContent = this.t("startsOn", { day: this.locale.weekdays[Number(option.value)].long });
        });
        this.weekdayCells.forEach((cell, weekday) => {
            const { long, short, narrow } = this.locale.weekdays[weekday];
            const [shortLabel, narrowLabel] = cell.children;
            cell.setAttribute("aria-label", long);
            shortLabel.textContent = short;
            narrowLabel.textContent = narrow;
        });
    }

    renderAgenda() {
        if (!this.agendaList) {
            return;
        }
        const isRange = this.state.selectionMode === "range";
        const { title, entries, canAdd } = isRange ? this.getRangeAgenda() : this.getSingleAgenda();

        if (this.addButton) {
            this.addButton.disabled = !canAdd;
        }
        if (this.agendaTitle) {
            this.agendaTitle.textContent = title;
        }

        if (!entries) {
            this.agendaList.replaceChildren();
        } else if (!entries.length) {
            this.agendaList.replaceChildren(createElement("li", { classes: ["agenda-empty"], text: this.t("noEvents") }));
        } else {
            this.agendaList.replaceChildren(...entries.map(entry => entry.holiday
                ? this.createHolidayItem(entry, isRange)
                : this.createEventItem(entry, isRange)));
        }
    }

    getSingleAgenda() {
        const { selectedDate, events } = this.state;
        if (!selectedDate) {
            return { title: this.t("selectDate"), entries: null, canAdd: false };
        }
        const entries = [
            ...this.getHolidayEntries(selectedDate, selectedDate),
            ...(events[selectedDate] ?? []).map(event => ({ date: selectedDate, event }))
        ];
        return { title: this.locale.formatDate(selectedDate), entries, canAdd: true };
    }

    getRangeAgenda() {
        const { rangeStart, rangeEnd, events } = this.state;
        if (!rangeStart) {
            return { title: this.t("selectRangeStart"), entries: null, canAdd: false };
        }
        if (!rangeEnd) {
            return { title: this.t("selectRangeEnd", { date: this.locale.formatDate(rangeStart) }), entries: null, canAdd: false };
        }
        const eventEntries = Object.keys(events)
            .filter(date => date >= rangeStart && date <= rangeEnd)
            .flatMap(date => events[date].map(event => ({ date, event })));
        const entries = [...this.getHolidayEntries(rangeStart, rangeEnd), ...eventEntries]
            .sort((a, b) => a.date.localeCompare(b.date));
        return { title: this.locale.formatRange(rangeStart, rangeEnd), entries, canAdd: false };
    }

    createHolidayItem({ date, holiday }, showDate) {
        const label = this.t("holiday");
        const item = createElement("li", { classes: ["agenda-item", "agenda-holiday"] });
        item.append(
            createElement("span", {
                classes: ["agenda-time"],
                text: showDate ? `${this.locale.formatShortDate(date)}, ${label}` : label
            }),
            createElement("span", { classes: ["agenda-text"], text: holiday })
        );
        return item;
    }

    createEventItem({ date, event: { id, title, time } }, showDate) {
        const timeLabel = time ? this.locale.formatTime(time) : this.t("allDay");
        const item = createElement("li", { classes: ["agenda-item"] });
        item.append(
            createElement("span", {
                classes: ["agenda-time"],
                text: showDate ? `${this.locale.formatShortDate(date)}, ${timeLabel}` : timeLabel
            }),
            createElement("span", { classes: ["agenda-text"], text: title }),
            createElement("button", {
                classes: ["btn", "btn-sm", "btn-outline-danger"],
                text: this.t("delete"),
                attrs: { type: "button", "data-event-id": id, "data-event-date": date, "aria-label": this.t("deleteEvent", { title }) }
            })
        );
        return item;
    }

    renderWeekdays() {
        const { view, highlightedWeekday, weekStart } = this.state;
        if (view === "year") {
            this.weekdayCells.forEach(cell => cell.remove());
            return;
        }
        this.weekdayCells.forEach((cell, weekday) => {
            const isActive = weekday === highlightedWeekday;
            cell.classList.toggle("active", isActive);
            cell.setAttribute("aria-pressed", String(isActive));
        });

        if (this.grid.firstElementChild !== this.weekdayCells[weekStart]) {
            const orderedCells = this.weekdayCells.map((_, index) => this.weekdayCells[(weekStart + index) % 7]);
            this.grid.prepend(...orderedCells);
        }
    }

    renderDays() {
        const { view } = this.state;
        const context = {
            todayKey: getTodayKey(),
            tabbableDate: this.getTabbableDate(),
            range: this.getRangeBounds()
        };
        const focusSelector = this.getFocusSelector();

        this.grid.classList.toggle("calendar-grid-week", view === "week");
        this.grid.classList.toggle("calendar-grid-year", view === "year");
        this.dayContent.forEach(node => node.remove());
        this.dayContent = view === "year" ? this.createYearContent(context) : this.createDayCells(context);
        this.grid.append(...this.dayContent);

        if (focusSelector) {
            this.grid.querySelector(focusSelector)?.focus();
        }
    }

    getFocusSelector() {
        const focused = this.dayContent.find(node => node.contains(document.activeElement)) && document.activeElement;
        if (focused?.dataset.date) {
            return `[data-date="${focused.dataset.date}"]`;
        }
        if (focused?.dataset.month) {
            return `[data-month="${focused.dataset.month}"]`;
        }
        return null;
    }

    createDayCells(context) {
        const [firstDate] = this.getVisibleRange();
        const count = this.state.view === "week" ? 7 : GRID_CELLS;
        return Array.from({ length: count }, (_, index) => this.createDayCell(addDaysToKey(firstDate, index), context));
    }

    createYearContent(context) {
        const { year } = this.state;
        return Array.from({ length: 12 }, (_, month) => this.createMiniMonth(year, month, context));
    }

    createMiniMonth(year, month, context) {
        const { weekStart } = this.state;
        const section = createElement("section", { classes: ["calendar-mini-month"] });
        const grid = createElement("div", { classes: ["calendar-mini-grid"] });
        const weekdays = Array.from({ length: 7 }, (_, index) => createElement("span", {
            classes: ["calendar-mini-weekday"],
            text: this.locale.weekdays[(weekStart + index) % 7].narrow,
            attrs: { "aria-hidden": "true" }
        }));
        const blanks = Array.from({ length: getWeekdayOffset(getFirstWeekday(year, month), weekStart) }, () => createElement("span"));
        const days = Array.from({ length: getDaysInMonth(year, month) }, (_, index) =>
            this.createDayCell(toDateKey(year, month, index + 1), context)
        );

        grid.append(...weekdays, ...blanks, ...days);
        section.append(
            createElement("button", {
                classes: ["calendar-mini-title"],
                text: this.locale.months[month],
                attrs: { type: "button", "data-month": month, "aria-label": this.locale.formatTitle(year, month) }
            }),
            grid
        );
        return section;
    }

    createDayItems(date, holidays) {
        const items = createElement("span", { classes: ["calendar-day-items"], attrs: { "aria-hidden": "true" } });
        items.append(
            ...holidays.map(holiday => createElement("span", { classes: ["calendar-day-item", "is-holiday-item"], text: holiday })),
            ...(this.state.events[date] ?? []).map(({ title, time }) => createElement("span", {
                classes: ["calendar-day-item"],
                text: time ? `${this.locale.formatTime(time)} ${title}` : title
            }))
        );
        return items;
    }

    getSelectionFlags(date, range) {
        const { selectionMode, selectedDate, rangeEnd } = this.state;
        if (selectionMode !== "range") {
            return { isEndpoint: date === selectedDate, isBetween: false, isPressed: date === selectedDate };
        }
        if (!range) {
            return { isEndpoint: false, isBetween: false, isPressed: false };
        }
        const [low, high] = range;
        const isEndpoint = date === low || date === high;
        const isBetween = date > low && date < high;
        return { isEndpoint, isBetween, isPressed: rangeEnd !== null && (isEndpoint || isBetween) };
    }

    createDayCell(date, { todayKey, tabbableDate, range }) {
        const { view, month: viewMonth, highlightedWeekday, events } = this.state;
        const cellDate = keyToDate(date);
        const isToday = date === todayKey;
        const { isEndpoint, isBetween, isPressed } = this.getSelectionFlags(date, range);
        const eventCount = events[date]?.length ?? 0;
        const holidays = this.getHolidays(date);
        const extraLabels = [...holidays, ...(eventCount ? [this.formatEventCount(eventCount)] : [])];

        const cell = createElement("button", {
            classes: ["calendar-day"],
            attrs: {
                type: "button",
                tabindex: date === tabbableDate ? "0" : "-1",
                "data-date": date,
                "aria-label": [this.locale.formatDate(date), ...extraLabels].join(", "),
                "aria-pressed": String(isPressed)
            }
        });
        if (view === "week") {
            cell.append(
                createElement("span", { classes: ["calendar-day-number"], text: cellDate.getDate() }),
                this.createDayItems(date, holidays)
            );
        } else {
            cell.textContent = cellDate.getDate();
        }
        cell.classList.toggle("is-today", isToday);
        cell.classList.toggle("is-outside", view === "month" && cellDate.getMonth() !== viewMonth);
        cell.classList.toggle("has-events", eventCount > 0);
        cell.classList.toggle("is-holiday", holidays.length > 0);
        if (holidays.length) {
            cell.title = holidays.join(", ");
        }
        cell.classList.toggle("is-highlighted", cellDate.getDay() === highlightedWeekday);
        cell.classList.toggle("in-range", isBetween);
        cell.classList.toggle("active", isEndpoint);
        if (isToday) {
            cell.setAttribute("aria-current", "date");
        }
        return cell;
    }
}

class DatePicker {
    constructor(root) {
        this.root = root;
        this.input = root.querySelector("[data-date-picker-input]");
        this.toggleButton = root.querySelector("[data-date-picker-toggle]");
        this.popover = root.querySelector("[data-date-picker-popover]");
        this.calendar = new Calendar(root);
        this.handleOutsidePointer = event => {
            if (!this.root.contains(event.target)) {
                this.close();
            }
        };

        this.toggleButton.addEventListener("click", () => this.isOpen() ? this.close({ focus: this.input }) : this.open());
        this.input.addEventListener("change", () => this.handleInputChange());
        root.addEventListener("calendar:select", event => this.handleSelect(event.detail));
        root.addEventListener("keydown", event => this.handleKeydown(event));
        root.addEventListener("focusout", event => {
            if (this.isOpen() && event.relatedTarget && !this.root.contains(event.relatedTarget)) {
                this.close();
            }
        });
    }

    isOpen() {
        return !this.popover.hidden;
    }

    open() {
        this.calendar.selectDate(this.input.value);
        this.setOpen(true);
        this.calendar.focus();
    }

    close({ focus } = {}) {
        this.setOpen(false);
        focus?.focus();
    }

    setOpen(isOpen) {
        this.popover.hidden = !isOpen;
        this.toggleButton.setAttribute("aria-expanded", String(isOpen));
        if (isOpen) {
            document.addEventListener("pointerdown", this.handleOutsidePointer);
        } else {
            document.removeEventListener("pointerdown", this.handleOutsidePointer);
        }
    }

    handleInputChange() {
        const value = this.input.value.trim();
        if (isValidDateKey(value)) {
            this.calendar.selectDate(value);
        }
        this.input.setCustomValidity(value === "" || isValidDateKey(value) ? "" : this.calendar.t("invalidDate"));
    }

    handleSelect(detail) {
        if (!("date" in detail)) {
            return;
        }
        const { date } = detail;
        this.input.value = date ?? "";
        this.input.setCustomValidity("");
        if (date) {
            this.close({ focus: this.input });
        }
    }

    handleKeydown(event) {
        if (event.key === "Escape" && this.isOpen() && !event.defaultPrevented) {
            event.preventDefault();
            this.close({ focus: this.toggleButton });
        }
    }
}

if (typeof document !== "undefined") {
    document.querySelectorAll("[data-calendar]:not([data-date-picker])").forEach(root => new Calendar(root));
    document.querySelectorAll("[data-date-picker]").forEach(root => new DatePicker(root));
}

if (typeof module === "object" && module.exports) {
    module.exports = {
        MESSAGES,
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
        dateToKey,
        keyToDate,
        isSupportedLocale,
        formatMessage,
        createLocale,
        orderKeys,
        isKeyInMonth,
        addDaysToKey,
        addMonthsToKey,
        getKeyboardTarget,
        getMonthGridRange,
        getWeekRange,
        getYearRange,
        getYearsInRange,
        toHolidayMap,
        fetchHolidays,
        getHolidayCacheKey,
        loadHolidayCache,
        saveHolidayCache,
        compareEvents,
        loadObject,
        readSettings
    };
}
