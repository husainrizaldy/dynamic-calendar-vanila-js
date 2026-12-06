# Dynamic Calendar

A responsive, accessible calendar component built with vanilla HTML, CSS, and JavaScript. No frameworks, no build step.

## Features

- **Month view** for any month and year, with today's date marked. The grid always shows 6 weeks (42 cells), so its height never jumps between months.
- **Adjacent days**: dates from the previous and next month fill the leading and trailing cells in a muted color. Clicking one moves to that month and selects the date.
- **Navigation** with Previous / Next buttons or the Year and Month dropdowns. Buttons and dropdowns always stay in sync, and the year list grows automatically when you navigate past its initial ±10 year range.
- **Today button** jumps back to the current month from anywhere.
- **Date selection**: click a date to select it, click again to deselect. The selection is kept when you navigate away and come back.
- **Weekday highlight**: click a weekday header (e.g. "Mon") to highlight every date on that weekday. Click again to clear.
- **Responsive layout** that scales fluidly from small phones to desktop:
  - below 481px, the navigation buttons collapse to ‹ › arrows;
  - below 401px, weekday headers shorten to a single letter.
- **Keyboard navigation** inside the date grid with arrow keys, Home / End, and Page Up / Page Down (see [Keyboard](#keyboard)).
- **Keyboard and screen reader support** (see [Accessibility](#accessibility)).

## Getting Started

Open `index.html` in a modern browser. It works directly from the file system; no server or install is needed.

## Project Structure

```
.
├── index.html   Calendar markup with data-calendar-* hooks
├── style.css    Design tokens, components, states, and utilities
├── index.js     Date helpers and the Calendar class
└── README.md
```

## Usage

Any element with `data-calendar` becomes a calendar. The script finds its parts through `data-calendar-*` attributes inside that element, so you can place several independent calendars on one page.

```html
<div class="container" data-calendar>
    <div class="d-flex flex-wrap gap-2 mb-fluid">
        <select class="form-select" data-calendar-year aria-label="Year"></select>
        <select class="form-select" data-calendar-month aria-label="Month"></select>
        <button type="button" class="btn" data-calendar-today>Today</button>
    </div>
    <div class="calendar-header mb-fluid">
        <button type="button" class="btn btn-outline-danger btn-square-md-down" data-calendar-prev aria-label="Previous month">
            <span class="btn-icon d-md-none" aria-hidden="true">&lsaquo;</span>
            <span class="d-none d-md-inline" aria-hidden="true">Previous</span>
        </button>
        <div class="calendar-title" data-calendar-title aria-live="polite"></div>
        <button type="button" class="btn btn-outline-danger btn-square-md-down" data-calendar-next aria-label="Next month">
            <span class="d-none d-md-inline" aria-hidden="true">Next</span>
            <span class="btn-icon d-md-none" aria-hidden="true">&rsaquo;</span>
        </button>
    </div>
    <div class="calendar-grid" data-calendar-grid></div>
</div>

<script src="index.js"></script>
```

| Attribute | Element |
|---|---|
| `data-calendar` | Root of one calendar instance |
| `data-calendar-year` | Year `<select>` |
| `data-calendar-month` | Month `<select>` |
| `data-calendar-prev` / `data-calendar-next` | Navigation buttons |
| `data-calendar-today` | Button that jumps to the current month |
| `data-calendar-title` | Element showing the current month and year |
| `data-calendar-grid` | Container the weekday and date cells are rendered into |

## CSS Architecture

`style.css` follows a Bootstrap-like approach: small, reusable classes composed in the markup. It is ordered in layers, from general to specific:

1. **Tokens**: colors, spacing, radius, and fluid font sizes as custom properties on `:root`. Sizes use `clamp()` so they scale with the viewport without extra breakpoints.
2. **Base**: box-sizing reset and `body` defaults.
3. **Layout**: `.container`.
4. **Components**: `.btn`, `.form-select`, and the calendar parts (`.calendar-header`, `.calendar-title`, `.calendar-grid`, `.calendar-weekday`, `.calendar-day`).
5. **States**: `.active`, `.is-today`, `.is-outside`, `.is-highlighted`, always combined with a component class, e.g. `.calendar-day.is-today`.
6. **Utilities**: single-purpose classes (`.d-flex`, `.flex-wrap`, `.gap-2`, `.mb-fluid`, `.d-none`, `.d-sm-*`, `.d-md-*`), marked `!important` so they always win over component styles.

Components expose their changeable values as local custom properties. A variant only overrides those values instead of repeating whole rules:

```css
.btn {
    --btn-color: var(--color-primary);
    --btn-hover-bg: var(--color-primary);
    color: var(--btn-color);
    border: 2px solid var(--btn-color);
}

.btn-outline-danger {
    --btn-color: var(--color-danger);
    --btn-hover-bg: var(--color-danger);
}
```

### Breakpoints

Utilities are mobile-first: the class without an infix applies everywhere, and `-sm-` / `-md-` apply from that width up. Modifiers ending in `-down` apply below a breakpoint instead.

| Name | Min width | Used by |
|---|---|---|
| `sm` | 401px | `.d-sm-none`, `.d-sm-inline` (weekday labels) |
| `md` | 481px | `.d-md-none`, `.d-md-inline`, `.btn-square-md-down` (navigation buttons) |

Hover styles are wrapped in `@media (hover: hover)` so they don't stick on touch screens.

## JS Architecture

`index.js` is a single classic script (not an ES module, so it still runs from `file://`). It has four parts:

1. **Constants**: `MONTHS`, `WEEKDAYS`, `YEAR_RANGE`, `GRID_CELLS`.
2. **Date helpers**: pure functions with no DOM access, such as `getDaysInMonth`, `getFirstWeekday`, `addMonths`, `toDateKey`, `parseDateKey`, `addDaysToKey`, `addMonthsToKey`, and `getKeyboardTarget`. Dates are compared as `YYYY-MM-DD` strings.
3. **DOM helper**: `createElement(tag, { classes, text, attrs })`.
4. **`Calendar` class**: one instance per `[data-calendar]` element.

Inside `Calendar`, data flows in one direction:

```
user event ──► setState(patch) ──► render() ──► DOM
```

- All state lives in `this.state`: `year`, `month`, `selectedDate`, `focusedDate`, `highlightedWeekday`.
- Event handlers never touch the DOM directly; they only call `setState`, which re-renders.
- The grid uses **event delegation**: one `click` listener finds the clicked cell with `event.target.closest("[data-weekday]")` or `closest("[data-date]")`.
- Weekday cells are created once and only have their `active` class toggled. Date cells are rebuilt on each render, and focus is restored to the clicked date.
- Each of the 42 date cells is built with `new Date(year, month, index - firstWeekday + 1)`. `Date` rolls day numbers below 1 or past the month's end over into the adjacent month, so no extra math is needed for the leading and trailing days.

## Keyboard

The date grid uses a **roving tabindex**: only one date has `tabindex="0"`, all others have `tabindex="-1"`. Tab enters the grid once and leaves it on the next press, instead of stopping on every date. The tabbable date is the last focused date, else the selected date, else today, else the 1st, whichever is in the shown month.

| Key | Action |
|---|---|
| ← / → | Previous / next day |
| ↑ / ↓ | Same weekday in the previous / next week |
| Home / End | First / last day of the week |
| Page Up / Page Down | Same day in the previous / next month |
| Shift + Page Up / Page Down | Same day in the previous / next year |
| Enter / Space | Select or deselect the focused date |

Moving past the edge of the month switches the view to that month. When the target month is shorter, the day is clamped (31 March + Page Up → 29 February in a leap year).

## Accessibility

- Every interactive cell is a native `<button>`, so Enter and Space work without extra code.
- Selected cells use `aria-pressed`, today's date uses `aria-current="date"`, and the month title is an `aria-live` region.
- Weekday headers keep the full name in `aria-label`, so screen readers say "Mon" even when only "M" is shown.
- Visible focus outlines via `:focus-visible`, and touch targets of at least 44px for the navigation buttons on small screens.

## Browser Support

Requires a modern evergreen browser (Chrome, Edge, Firefox, Safari). The code relies on CSS `clamp()`, `aspect-ratio`, `:focus-visible`, and JavaScript ES2020 features such as `??` and class syntax.
