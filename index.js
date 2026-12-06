// code by uce
const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const YEAR_RANGE = 10;
const GRID_CELLS = 42;

function getFirstWeekday(year, month) {
    return new Date(year, month, 1).getDay();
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

function getTodayKey() {
    const today = new Date();
    return toDateKey(today.getFullYear(), today.getMonth(), today.getDate());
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

        const today = new Date();
        this.state = {
            year: today.getFullYear(),
            month: today.getMonth(),
            selectedDate: null,
            highlightedWeekday: null
        };

        this.populateYearSelect();
        this.populateMonthSelect();
        this.weekdayCells = this.createWeekdayCells();
        this.dayCells = [];
        this.grid.append(...this.weekdayCells);

        this.bindEvents();
        this.render();
    }

    setState(patch) {
        this.state = { ...this.state, ...patch };
        this.render();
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
        this.grid.addEventListener("click", event => this.handleGridClick(event));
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

    toggleWeekday(weekday) {
        const { highlightedWeekday } = this.state;
        this.setState({ highlightedWeekday: highlightedWeekday === weekday ? null : weekday });
    }

    toggleDate(date) {
        const { selectedDate } = this.state;
        const { year, month } = parseDateKey(date);
        this.setState({ year, month, selectedDate: selectedDate === date ? null : date });
        this.grid.querySelector(`[data-date="${date}"]`).focus();
    }

    render() {
        const { year, month } = this.state;
        this.title.textContent = `${MONTHS[month]} ${year}`;

        this.ensureYearOption(year);
        this.yearSelect.value = String(year);
        this.monthSelect.value = String(month);

        this.renderWeekdays();
        this.renderDays();
    }

    renderWeekdays() {
        const { highlightedWeekday } = this.state;
        this.weekdayCells.forEach((cell, weekday) => {
            const isActive = weekday === highlightedWeekday;
            cell.classList.toggle("active", isActive);
            cell.setAttribute("aria-pressed", String(isActive));
        });
    }

    renderDays() {
        const { year, month } = this.state;
        const firstWeekday = getFirstWeekday(year, month);
        const todayKey = getTodayKey();

        this.dayCells.forEach(cell => cell.remove());
        this.dayCells = Array.from({ length: GRID_CELLS }, (_, index) =>
            this.createDayCell(new Date(year, month, index - firstWeekday + 1), todayKey)
        );
        this.grid.append(...this.dayCells);
    }

    createDayCell(cellDate, todayKey) {
        const { month: viewMonth, selectedDate, highlightedWeekday } = this.state;
        const year = cellDate.getFullYear();
        const month = cellDate.getMonth();
        const day = cellDate.getDate();
        const date = toDateKey(year, month, day);
        const isToday = date === todayKey;
        const isSelected = date === selectedDate;

        const cell = createElement("button", {
            classes: ["calendar-day"],
            text: day,
            attrs: {
                type: "button",
                "data-date": date,
                "aria-label": `${day} ${MONTHS[month]} ${year}`,
                "aria-pressed": String(isSelected)
            }
        });
        cell.classList.toggle("is-today", isToday);
        cell.classList.toggle("is-outside", month !== viewMonth);
        cell.classList.toggle("is-highlighted", cellDate.getDay() === highlightedWeekday);
        cell.classList.toggle("active", isSelected);
        if (isToday) {
            cell.setAttribute("aria-current", "date");
        }
        return cell;
    }
}

document.querySelectorAll("[data-calendar]").forEach(root => new Calendar(root));
