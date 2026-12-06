document.addEventListener("DOMContentLoaded", function () {
    const calendarGrid = document.getElementById("calendarGrid");
    const prevMonthBtn = document.getElementById("prevMonthBtn");
    const nextMonthBtn = document.getElementById("nextMonthBtn");
    const monthYearElement = document.getElementById("monthYear");
    const selectYear = document.getElementById("selectYear");
    const selectMonth = document.getElementById("selectMonth");

    const MONTHS = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];
    const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const YEAR_RANGE = 10;

    let currentYear = null;
    let currentMonth = null;
    let selectedWeekday = null;
    let selectedDate = null;

    function initialize() {
        const today = new Date();
        currentYear = today.getFullYear();
        currentMonth = today.getMonth();

        populateYearDropdown(currentYear);
        populateMonthDropdown();
        renderCalendar();
    }

    function populateYearDropdown(centerYear) {
        for (let year = centerYear - YEAR_RANGE; year <= centerYear + YEAR_RANGE; year++) {
            selectYear.appendChild(createYearOption(year));
        }
    }

    function createYearOption(year) {
        const option = document.createElement("option");
        option.value = year;
        option.textContent = year;
        return option;
    }

    function ensureYearOption(year) {
        const years = Array.from(selectYear.options, option => parseInt(option.value, 10));
        if (years.includes(year)) return;

        const option = createYearOption(year);
        const nextOption = Array.from(selectYear.options).find(o => parseInt(o.value, 10) > year);
        selectYear.insertBefore(option, nextOption || null);
    }

    function populateMonthDropdown() {
        MONTHS.forEach((name, index) => {
            const option = document.createElement("option");
            option.value = index;
            option.textContent = name;
            selectMonth.appendChild(option);
        });
    }

    function syncDropdowns() {
        ensureYearOption(currentYear);
        selectYear.value = currentYear.toString();
        selectMonth.value = currentMonth.toString();
    }

    function handleYearChange() {
        currentYear = parseInt(selectYear.value, 10);
        renderCalendar();
    }

    function handleMonthChange() {
        currentMonth = parseInt(selectMonth.value, 10);
        renderCalendar();
    }

    function changeMonth(delta) {
        currentMonth += delta;

        if (currentMonth > 11) {
            currentMonth = 0;
            currentYear++;
        } else if (currentMonth < 0) {
            currentMonth = 11;
            currentYear--;
        }

        renderCalendar();
    }

    function renderCalendar() {
        calendarGrid.innerHTML = "";
        monthYearElement.textContent = `${MONTHS[currentMonth]} ${currentYear}`;

        syncDropdowns();
        createCalendarHeader();
        createCalendarBody();
    }

    function createCalendarHeader() {
        DAYS_OF_WEEK.forEach((name, weekday) => {
            calendarGrid.appendChild(createDayHeaderElement(name, weekday));
        });
    }

    function createDayHeaderElement(name, weekday) {
        const dayElement = document.createElement("div");
        dayElement.classList.add("calendar-weekday");
        dayElement.setAttribute("aria-label", name);
        dayElement.appendChild(createHeaderLabel(name, ["d-none", "d-sm-inline"]));
        dayElement.appendChild(createHeaderLabel(name.charAt(0), ["d-sm-none"]));
        dayElement.setAttribute("aria-pressed", String(selectedWeekday === weekday));
        if (selectedWeekday === weekday) {
            dayElement.classList.add("active");
        }

        makeClickable(dayElement, `weekday-${weekday}`, () => {
            selectedWeekday = (selectedWeekday === weekday) ? null : weekday;
            renderCalendar();
        });
        return dayElement;
    }

    function createHeaderLabel(text, classNames) {
        const label = document.createElement("span");
        label.classList.add(...classNames);
        label.setAttribute("aria-hidden", "true");
        label.textContent = text;
        return label;
    }

    function createCalendarBody() {
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
        const today = new Date();
        const isCurrentMonth = currentYear === today.getFullYear() && currentMonth === today.getMonth();

        for (let i = 0; i < firstDayOfMonth; i++) {
            calendarGrid.appendChild(createEmptyDayElement());
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const weekday = (firstDayOfMonth + day - 1) % 7;
            const isToday = isCurrentMonth && day === today.getDate();
            calendarGrid.appendChild(createDayBodyElement(day, weekday, isToday));
        }
    }

    function createEmptyDayElement() {
        const emptyDayElement = document.createElement("div");
        emptyDayElement.classList.add("calendar-day-empty");
        return emptyDayElement;
    }

    function createDayBodyElement(day, weekday, isToday) {
        const dayElement = document.createElement("div");
        dayElement.classList.add("calendar-day");
        dayElement.textContent = day;
        dayElement.setAttribute("aria-label", `${day} ${MONTHS[currentMonth]} ${currentYear}`);

        if (isToday) {
            dayElement.classList.add("is-today");
            dayElement.setAttribute("aria-current", "date");
        }
        if (weekday === selectedWeekday) {
            dayElement.classList.add("is-highlighted");
        }

        const isSelected = isSelectedDate(day);
        dayElement.setAttribute("aria-pressed", String(isSelected));
        if (isSelected) {
            dayElement.classList.add("active");
        }

        makeClickable(dayElement, `day-${day}`, () => {
            selectedDate = isSelectedDate(day)
                ? null
                : { year: currentYear, month: currentMonth, day };
            renderCalendar();
        });
        return dayElement;
    }

    function isSelectedDate(day) {
        return selectedDate !== null
            && selectedDate.year === currentYear
            && selectedDate.month === currentMonth
            && selectedDate.day === day;
    }

    function makeClickable(element, focusKey, onActivate) {
        element.setAttribute("role", "button");
        element.tabIndex = 0;
        element.dataset.focusKey = focusKey;

        const activate = () => {
            onActivate();
            const target = calendarGrid.querySelector(`[data-focus-key="${focusKey}"]`);
            if (target) target.focus();
        };

        element.addEventListener("click", activate);
        element.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                activate();
            }
        });
    }

    initialize();

    selectYear.addEventListener("change", handleYearChange);
    selectMonth.addEventListener("change", handleMonthChange);

    prevMonthBtn.addEventListener("click", () => changeMonth(-1));
    nextMonthBtn.addEventListener("click", () => changeMonth(1));
});
