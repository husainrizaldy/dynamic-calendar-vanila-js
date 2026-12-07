# Dynamic Calendar

A responsive, accessible calendar component built with vanilla HTML, CSS, and JavaScript. No frameworks, no build step.

## Features

- **Month view** for any month and year, with today's date marked. The grid always shows 6 weeks (42 cells), so its height never jumps between months.
- **Adjacent days**: dates from the previous and next month fill the leading and trailing cells in a muted color. Clicking one moves to that month and selects the date.
- **Navigation** with Previous / Next buttons or the Year and Month dropdowns. Buttons and dropdowns always stay in sync, and the year list grows automatically when you navigate past its initial ±10 year range.
- **Today button** jumps back to the current month from anywhere.
- **Date selection**: click a date to select it, click again to deselect. The selection is kept when you navigate away and come back.
- **Range selection**: switch the mode to "Date range", click a first and a last date, and every date in between is shaded. A preview follows the mouse or the keyboard focus before the second click. The agenda then lists the events of the whole range (see [Range Selection](#range-selection)).
- **Agenda**: add events (title and optional time) to the selected date in a dialog, see them listed under the grid, and delete them. Dates with events show a dot. Events are saved in `localStorage`, so they survive a page reload (see [Agenda and Storage](#agenda-and-storage)).
- **Shareable URL**: the shown month and the selected date are kept in the address bar (`?month=2026-12&date=2026-12-07`). Reloading or sharing the link opens the same view, and the browser's Back / Forward buttons move between visited months (see [URL State](#url-state)).
- **Weekday highlight**: click a weekday header (e.g. "Mon") to highlight every date on that weekday. Click again to clear.
- **First day of the week**: choose whether weeks start on Sunday or Monday. The choice is saved in `localStorage` (see [Week Start](#week-start)).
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
        <select class="form-select" data-calendar-week-start aria-label="First day of the week">
            <option value="0">Starts Sunday</option>
            <option value="1">Starts Monday</option>
        </select>
        <select class="form-select" data-calendar-mode aria-label="Selection mode">
            <option value="single">Single date</option>
            <option value="range">Date range</option>
        </select>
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

    <section class="agenda">
        <div class="agenda-header">
            <h2 class="agenda-title" data-calendar-agenda-title tabindex="-1"></h2>
            <button type="button" class="btn btn-sm" data-calendar-add>Add event</button>
        </div>
        <ul class="agenda-list" data-calendar-agenda-list></ul>
    </section>

    <dialog class="dialog" data-calendar-dialog>
        <form method="dialog" class="dialog-form" data-calendar-form>
            <h2 class="dialog-title" data-calendar-dialog-title></h2>
            <label class="form-label">
                Title
                <input class="form-control" name="title" required maxlength="80" pattern=".*\S.*" autocomplete="off">
            </label>
            <label class="form-label">
                Time
                <input class="form-control" type="time" name="time">
            </label>
            <div class="dialog-actions">
                <button type="submit" class="btn btn-outline-danger" value="cancel" formnovalidate>Cancel</button>
                <button type="submit" class="btn" value="save">Save</button>
            </div>
        </form>
    </dialog>
</div>

<script src="index.js"></script>
```

| Attribute | Element |
|---|---|
| `data-calendar` | Root of one calendar instance. An optional value (e.g. `data-calendar="work"`) gives the instance its own event storage, settings, and URL parameters |
| `data-calendar-year` | Year `<select>` |
| `data-calendar-month` | Month `<select>` |
| `data-calendar-prev` / `data-calendar-next` | Navigation buttons |
| `data-calendar-today` | Button that jumps to the current month |
| `data-calendar-week-start` | `<select>` for the first day of the week. Option values are weekday numbers (`0` = Sunday, `1` = Monday, … `6` = Saturday) |
| `data-calendar-mode` | `<select>` for the selection mode, with the values `single` and `range` |
| `data-calendar-title` | Element showing the current month and year |
| `data-calendar-grid` | Container the weekday and date cells are rendered into |
| `data-calendar-agenda-title` | Heading showing the selected date |
| `data-calendar-agenda-list` | `<ul>` the selected date's events are rendered into |
| `data-calendar-add` | Button that opens the new event dialog |
| `data-calendar-dialog` | `<dialog>` for adding an event |
| `data-calendar-dialog-title` | Heading inside the dialog |
| `data-calendar-form` | `<form method="dialog">` inside the dialog |

## CSS Architecture

`style.css` follows a Bootstrap-like approach: small, reusable classes composed in the markup. It is ordered in layers, from general to specific:

1. **Tokens**: colors, spacing, radius, and fluid font sizes as custom properties on `:root`. Sizes use `clamp()` so they scale with the viewport without extra breakpoints.
2. **Base**: box-sizing reset and `body` defaults.
3. **Layout**: `.container`.
4. **Components**: `.btn` (with `.btn-sm`), `.form-select`, `.form-control`, `.form-label`, the calendar parts (`.calendar-header`, `.calendar-title`, `.calendar-grid`, `.calendar-weekday`, `.calendar-day`), the agenda parts (`.agenda`, `.agenda-header`, `.agenda-list`, `.agenda-item`), and the dialog parts (`.dialog`, `.dialog-form`, `.dialog-actions`).
5. **States**: `.active`, `.is-today`, `.is-outside`, `.is-highlighted`, `.in-range`, `.has-events`, always combined with a component class, e.g. `.calendar-day.is-today`.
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

`index.js` is a single classic script (not an ES module, so it still runs from `file://`). It has five parts:

1. **Constants**: `MONTHS`, `WEEKDAYS`, `YEAR_RANGE`, `GRID_CELLS`, `EVENTS_KEY`, `SETTINGS_KEY`.
2. **Date helpers**: pure functions with no DOM access, such as `getDaysInMonth`, `getFirstWeekday`, `getWeekdayOffset`, `isValidWeekday`, `addMonths`, `toDateKey`, `parseDateKey`, `toMonthKey`, `parseMonthKey`, `isValidMonthKey`, `isValidDateKey`, `formatDateLabel`, `formatShortDate`, `orderKeys`, `addDaysToKey`, `addMonthsToKey`, and `getKeyboardTarget`. Dates are compared as `YYYY-MM-DD` strings.
3. **Event, storage, and URL helpers**: `createId`, `compareEvents`, `loadObject`, `saveObject`, `setParam`.
4. **DOM helper**: `createElement(tag, { classes, text, attrs })`.
5. **`Calendar` class**: one instance per `[data-calendar]` element.

Inside `Calendar`, data flows in one direction:

```
user event ──► setState(patch) ──► render() ──► DOM
                                 └─► syncUrl() ──► address bar
```

- All state lives in `this.state`: `year`, `month`, `selectionMode`, `selectedDate`, `rangeStart`, `rangeEnd`, `hoverDate`, `focusedDate`, `highlightedWeekday`, `weekStart`, `events`.
- Event handlers don't change the DOM themselves; they call `setState`, which re-renders. The only exceptions are moving focus and opening the dialog.
- The grid uses **event delegation**: one `click` listener finds the clicked cell with `event.target.closest("[data-weekday]")` or `closest("[data-date]")`.
- Weekday cells are created once and only have their `active` class toggled. Date cells are rebuilt on each render. If a date had focus, `renderDays()` moves focus to the new cell of the same date, so re-rendering (e.g. on hover) never drops focus.
- Each of the 42 date cells is built with `new Date(year, month, index - leadingDays + 1)`. `Date` rolls day numbers below 1 or past the month's end over into the adjacent month, so no extra math is needed for the leading and trailing days.

## Keyboard

The date grid uses a **roving tabindex**: only one date has `tabindex="0"`, all others have `tabindex="-1"`. Tab enters the grid once and leaves it on the next press, instead of stopping on every date. The tabbable date is the last focused date, else the selected date, else the range start, else today, else the 1st, whichever is in the shown month.

| Key | Action |
|---|---|
| ← / → | Previous / next day |
| ↑ / ↓ | Same weekday in the previous / next week |
| Home / End | First / last day of the week (follows the chosen week start) |
| Page Up / Page Down | Same day in the previous / next month |
| Shift + Page Up / Page Down | Same day in the previous / next year |
| Enter / Space | Select or deselect the focused date (in range mode: pick the first or last date) |
| Escape | Cancel a range whose last date isn't picked yet |

Moving past the edge of the month switches the view to that month. When the target month is shorter, the day is clamped (31 March + Page Up → 29 February in a leap year).

## Range Selection

In range mode, a click (or Enter / Space) does one of two things:

1. **No range in progress** (nothing picked yet, or a range is already complete): the date becomes `rangeStart`, and `rangeEnd` is cleared.
2. **Range in progress** (`rangeStart` set, `rangeEnd` empty): the date completes the range. `orderKeys()` puts the earlier date first, so the range can be picked in either direction, and picking the same date twice gives a one-day range.

While a range is in progress, the preview end is `hoverDate` (set by `pointerover` on the grid, cleared by `pointerleave`), else `focusedDate` (moved by the arrow keys). `getRangeBounds()` returns the ordered `[low, high]` pair, and every cell compares its date against it:

| Cell | Classes |
|---|---|
| `low` and `high` | `.active` |
| Strictly between | `.in-range` |

Because dates are `YYYY-MM-DD` strings, `date > low && date < high` is a correct date comparison without creating any `Date` objects. The same trick filters the agenda: `Object.keys(events).filter(date => date >= rangeStart && date <= rangeEnd)`.

- `hoverDate` only changes when the pointer enters a *different* date, so moving inside one cell doesn't re-render.
- `aria-pressed` is only `true` for a completed range, not for the preview.
- In range mode the agenda shows every event in the range with its date, and **Add event** is disabled, because an event belongs to one date. Delete buttons carry `data-event-date`, so they work for any date in the list.
- The single selection and the range are kept side by side in state, so switching the mode back and forth doesn't lose either one.

## Week Start

`weekStart` is a weekday number like `Date.getDay()` returns (`0` = Sunday, `1` = Monday). Everything that depends on it goes through one helper:

```js
getWeekdayOffset(weekday, weekStart) === (weekday - weekStart + 7) % 7
```

It answers "how many days after the start of the week is this weekday?". The `+ 7` keeps the result positive, because `%` in JavaScript can return negative numbers.

- **Leading days**: with Monday as the start, a month beginning on Sunday needs 6 leading days, not 0: `getWeekdayOffset(0, 1) === 6`.
- **Header order**: the seven weekday cells are created once, in Sunday-first order. Rendering moves them into the order `(weekStart + i) % 7` with `grid.prepend()`, only when the order actually changes, so a focused header keeps its focus.
- **Home / End** go to offset `0` and `6` of the current week.
- `highlightedWeekday` and `data-weekday` keep the real weekday number, so a highlight stays on the same day after the week start changes.

The choice is saved as `{ "weekStart": 1 }` under `calendar-settings` (or `calendar-settings:<name>`). It is a personal preference, not part of the view, so it lives in `localStorage` instead of the URL.

## Agenda and Storage

Events are stored per date in one object, saved as JSON in `localStorage` under `calendar-events` (or `calendar-events:<name>` for `data-calendar="<name>"`):

```json
{
    "2026-12-07": [
        { "id": "mf2k9x3a1b2c", "title": "Standup", "time": "09:00" },
        { "id": "mf2kb7q8d4e5", "title": "Code review", "time": "" }
    ]
}
```

- Events of one date are sorted by time; events without a time are shown first as "All day".
- Adding or deleting builds a new `events` object instead of changing the old one, then `updateEvents()` saves it and calls `setState`.
- A date with no events left is removed from the object, so storage only holds dates that have events.
- Broken or missing storage data falls back to an empty object.

The dialog is a native `<dialog>` with `<form method="dialog">`:

- `showModal()` traps focus, closes on Escape, and returns focus to the button that opened it.
- Both buttons are submit buttons. `event.submitter.value` tells Save from Cancel, and Cancel uses `formnovalidate` so it closes even with an empty title.
- Validation is plain HTML: `required`, `maxlength="80"`, and `pattern=".*\S.*"` to reject a title made only of spaces. `:user-invalid` marks the field red only after the user has interacted with it.
- Values are read with `FormData`, and the form is reset on the dialog's `close` event.

## URL State

The URL is a second place the view is stored, next to `this.state`:

| Parameter | Format | Meaning |
|---|---|---|
| `month` | `YYYY-MM` | Shown month |
| `date` | `YYYY-MM-DD` | Selected date, left out when nothing is selected |
| `mode` | `range` | Present only in range mode |
| `from` / `to` | `YYYY-MM-DD` | First and last date of the range (range mode only). A `to` before `from` is ignored |

Only the active mode's parameters are written: `date` in single mode, `mode`, `from`, and `to` in range mode.

For `data-calendar="work"` the names get a prefix (`work-month`, `work-date`, …), so several calendars can share one URL. Other query parameters are kept as they are.

- **On load**, `readUrlState()` reads the parameters with `URLSearchParams` and merges them into the first state. Invalid values (e.g. `month=2026-13` or `date=2026-02-30`) are ignored. A valid date round-trips through `Date` unchanged, which is how impossible dates are caught.
- **On every `setState`**, `syncUrl()` writes the state back. Changing the month uses `history.pushState`, which adds a history entry. Selecting a date only uses `history.replaceState`, so clicking dates doesn't fill up the Back button. The first sync on load also uses `replaceState`.
- **On Back / Forward**, the `popstate` event calls `setState(readUrlState())`. The URL then already matches the state, so `syncUrl()` sees nothing to change and doesn't push again. That comparison is what stops a loop between the two.

Only the query string changes, never the path. The HTML spec allows that on `file://` pages too, but browsers have been stricter with `file://` history in the past; if Back / Forward misbehaves there, serve the folder with a local server.

## Accessibility

- Every interactive cell is a native `<button>`, so Enter and Space work without extra code.
- Dates with events add the count to their label, e.g. "7 December 2026, 2 events".
- Selected cells use `aria-pressed`, today's date uses `aria-current="date"`, and the month title is an `aria-live` region.
- Weekday headers keep the full name in `aria-label`, so screen readers say "Mon" even when only "M" is shown.
- Visible focus outlines via `:focus-visible`, and touch targets of at least 44px for the navigation buttons on small screens.

## Browser Support

Requires a modern evergreen browser (Chrome, Edge, Firefox, Safari). The code relies on CSS `clamp()`, `aspect-ratio`, `:focus-visible`, `:user-invalid`, the `<dialog>` element, the History API, and JavaScript ES2020 features such as `??`, `?.`, and class syntax.
