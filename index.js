// code by uce
const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const YEAR_RANGE = 10;
const GRID_CELLS = 42;
const EVENTS_KEY = "calendar-events";
const SETTINGS_KEY = "calendar-settings";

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

function formatDateLabel(key) {
    const { year, month, day } = parseDateKey(key);
    return `${day} ${MONTHS[month]} ${year}`;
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

        const name = root.dataset.calendar;
        this.eventsKey = name ? `${EVENTS_KEY}:${name}` : EVENTS_KEY;
        this.settingsKey = name ? `${SETTINGS_KEY}:${name}` : SETTINGS_KEY;
        this.paramPrefix = name ? `${name}-` : "";

        const { weekStart } = loadObject(this.settingsKey);
        const today = new Date();
        this.state = {
            year: today.getFullYear(),
            month: today.getMonth(),
            selectedDate: null,
            focusedDate: null,
            highlightedWeekday: null,
            weekStart: isValidWeekday(weekStart) ? weekStart : 0,
            events: loadObject(this.eventsKey),
            ...this.readUrlState()
        };

        this.populateYearSelect();
        this.populateMonthSelect();
        this.weekdayCells = this.createWeekdayCells();
        this.dayCells = [];
        this.grid.append(...this.weekdayCells);

        this.bindEvents();
        this.render();
        this.syncUrl({ initial: true });
    }

    setState(patch) {
        this.state = { ...this.state, ...patch };
        this.render();
        this.syncUrl();
    }

    param(name) {
        return this.paramPrefix + name;
    }

    readUrlState() {
        const params = new URLSearchParams(location.search);
        const date = params.get(this.param("date"));
        const view = params.get(this.param("month"));
        const state = { selectedDate: null };

        if (isValidDateKey(date)) {
            const { year, month } = parseDateKey(date);
            Object.assign(state, { year, month, selectedDate: date });
        }
        if (isValidMonthKey(view)) {
            Object.assign(state, parseMonthKey(view));
        }
        return state;
    }

    syncUrl({ initial = false } = {}) {
        const { year, month, selectedDate } = this.state;
        const params = new URLSearchParams(location.search);
        const monthKey = toMonthKey(year, month);
        const monthChanged = params.get(this.param("month")) !== monthKey;

        params.set(this.param("month"), monthKey);
        if (selectedDate) {
            params.set(this.param("date"), selectedDate);
        } else {
            params.delete(this.param("date"));
        }

        const search = `?${params}`;
        if (search === location.search) {
            return;
        }
        const url = location.pathname + search + location.hash;
        if (monthChanged && !initial) {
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
        MONTHS.forEach((name, index) => {
            this.monthSelect.append(createElement("option", { text: name, attrs: { value: index } }));
        });
    }

    createWeekdayCells() {
        return WEEKDAYS.map((name, weekday) => {
            const cell = createElement("button", {
                classes: ["calendar-weekday"],
                attrs: { type: "button", "aria-label": name, "data-weekday": weekday }
            });
            cell.append(
                createElement("span", { classes: ["d-none", "d-sm-inline"], text: name, attrs: { "aria-hidden": "true" } }),
                createElement("span", { classes: ["d-sm-none"], text: name.charAt(0), attrs: { "aria-hidden": "true" } })
            );
            return cell;
        });
    }

    bindEvents() {
        this.yearSelect.addEventListener("change", () => this.setState({ year: Number(this.yearSelect.value) }));
        this.monthSelect.addEventListener("change", () => this.setState({ month: Number(this.monthSelect.value) }));
        this.prevButton.addEventListener("click", () => this.changeMonth(-1));
        this.nextButton.addEventListener("click", () => this.changeMonth(1));
        this.todayButton.addEventListener("click", () => this.goToToday());
        this.weekStartSelect.addEventListener("change", () => this.changeWeekStart(Number(this.weekStartSelect.value)));
        this.grid.addEventListener("click", event => this.handleGridClick(event));
        this.grid.addEventListener("keydown", event => this.handleGridKeydown(event));
        this.addButton.addEventListener("click", () => this.openDialog());
        this.form.addEventListener("submit", event => this.handleFormSubmit(event));
        this.dialog.addEventListener("close", () => this.form.reset());
        this.agendaList.addEventListener("click", event => this.handleAgendaClick(event));
        window.addEventListener("popstate", () => this.setState(this.readUrlState()));
    }

    openDialog() {
        this.dialogTitle.textContent = `New event · ${formatDateLabel(this.state.selectedDate)}`;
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
            this.deleteEvent(this.state.selectedDate, deleteButton.dataset.eventId);
            this.addButton.focus();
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
        saveObject(this.eventsKey, events);
        this.setState({ events });
    }

    changeWeekStart(weekStart) {
        saveObject(this.settingsKey, { weekStart });
        this.setState({ weekStart });
    }

    changeMonth(delta) {
        const { year, month } = this.state;
        this.setState(addMonths(year, month, delta));
    }

    goToToday() {
        const today = new Date();
        this.setState({ year: today.getFullYear(), month: today.getMonth() });
    }

    handleGridClick(event) {
        const weekdayCell = event.target.closest("[data-weekday]");
        if (weekdayCell) {
            this.toggleWeekday(Number(weekdayCell.dataset.weekday));
            return;
        }

        const dayCell = event.target.closest("[data-date]");
        if (dayCell) {
            this.toggleDate(dayCell.dataset.date);
        }
    }

    handleGridKeydown(event) {
        const dayCell = event.target.closest("[data-date]");
        if (!dayCell) {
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
        this.setState({ year, month, focusedDate: date });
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
        const { selectedDate } = this.state;
        const { year, month } = parseDateKey(date);
        this.setState({ year, month, focusedDate: date, selectedDate: selectedDate === date ? null : date });
        this.focusDate(date);
    }

    getTabbableDate() {
        const { year, month, focusedDate, selectedDate } = this.state;
        const candidates = [focusedDate, selectedDate, getTodayKey()];
        return candidates.find(key => key && isKeyInMonth(key, year, month)) ?? toDateKey(year, month, 1);
    }

    render() {
        const { year, month, weekStart } = this.state;
        this.title.textContent = `${MONTHS[month]} ${year}`;

        this.ensureYearOption(year);
        this.yearSelect.value = String(year);
        this.monthSelect.value = String(month);
        this.weekStartSelect.value = String(weekStart);

        this.renderWeekdays();
        this.renderDays();
        this.renderAgenda();
    }

    renderAgenda() {
        const { selectedDate, events } = this.state;
        this.addButton.disabled = !selectedDate;

        if (!selectedDate) {
            this.agendaTitle.textContent = "Select a date to see its events";
            this.agendaList.replaceChildren();
            return;
        }

        const dayEvents = events[selectedDate] ?? [];
        this.agendaTitle.textContent = formatDateLabel(selectedDate);
        this.agendaList.replaceChildren(
            ...(dayEvents.length
                ? dayEvents.map(event => this.createEventItem(event))
                : [createElement("li", { classes: ["agenda-empty"], text: "No events" })])
        );
    }

    createEventItem({ id, title, time }) {
        const item = createElement("li", { classes: ["agenda-item"] });
        item.append(
            createElement("span", { classes: ["agenda-time"], text: time || "All day" }),
            createElement("span", { classes: ["agenda-text"], text: title }),
            createElement("button", {
                classes: ["btn", "btn-sm", "btn-outline-danger"],
                text: "Delete",
                attrs: { type: "button", "data-event-id": id, "aria-label": `Delete ${title}` }
            })
        );
        return item;
    }

    renderWeekdays() {
        const { highlightedWeekday, weekStart } = this.state;
        this.weekdayCells.forEach((cell, weekday) => {
            const isActive = weekday === highlightedWeekday;
            cell.classList.toggle("active", isActive);
            cell.setAttribute("aria-pressed", String(isActive));
        });

        if (this.grid.firstElementChild !== this.weekdayCells[weekStart]) {
            const orderedCells = WEEKDAYS.map((_, index) => this.weekdayCells[(weekStart + index) % 7]);
            this.grid.prepend(...orderedCells);
        }
    }

    renderDays() {
        const { year, month, weekStart } = this.state;
        const leadingDays = getWeekdayOffset(getFirstWeekday(year, month), weekStart);
        const todayKey = getTodayKey();
        const tabbableDate = this.getTabbableDate();

        this.dayCells.forEach(cell => cell.remove());
        this.dayCells = Array.from({ length: GRID_CELLS }, (_, index) =>
            this.createDayCell(new Date(year, month, index - leadingDays + 1), todayKey, tabbableDate)
        );
        this.grid.append(...this.dayCells);
    }

    createDayCell(cellDate, todayKey, tabbableDate) {
        const { month: viewMonth, selectedDate, highlightedWeekday, events } = this.state;
        const date = dateToKey(cellDate);
        const isToday = date === todayKey;
        const isSelected = date === selectedDate;
        const eventCount = events[date]?.length ?? 0;
        const eventLabel = eventCount ? `, ${eventCount} ${eventCount === 1 ? "event" : "events"}` : "";

        const cell = createElement("button", {
            classes: ["calendar-day"],
            text: cellDate.getDate(),
            attrs: {
                type: "button",
                tabindex: date === tabbableDate ? "0" : "-1",
                "data-date": date,
                "aria-label": formatDateLabel(date) + eventLabel,
                "aria-pressed": String(isSelected)
            }
        });
        cell.classList.toggle("is-today", isToday);
        cell.classList.toggle("is-outside", cellDate.getMonth() !== viewMonth);
        cell.classList.toggle("has-events", eventCount > 0);
        cell.classList.toggle("is-highlighted", cellDate.getDay() === highlightedWeekday);
        cell.classList.toggle("active", isSelected);
        if (isToday) {
            cell.setAttribute("aria-current", "date");
        }
        return cell;
    }
}

document.querySelectorAll("[data-calendar]").forEach(root => new Calendar(root));
