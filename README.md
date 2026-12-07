# Dynamic Calendar

A responsive, accessible calendar component built with vanilla HTML, CSS, and JavaScript. No frameworks, no build step.

## Features

- **Month view** for any month and year, with today's date marked. The grid always shows 6 weeks (42 cells), so its height never jumps between months.
- **Week and Year views**: next to the month view, a week view shows seven tall days with their holidays and events written out, and a year view shows twelve small months. Previous / Next move by one month, week, or year, and the view is kept in the URL (see [Views](#views)).
- **Adjacent days**: dates from the previous and next month fill the leading and trailing cells in a muted color. Clicking one moves to that month and selects the date.
- **Navigation** with Previous / Next buttons or the Year and Month dropdowns. Buttons and dropdowns always stay in sync, and the year list grows automatically when you navigate past its initial ±10 year range.
- **Today button** jumps back to the current month from anywhere.
- **Date selection**: click a date to select it, click again to deselect. The selection is kept when you navigate away and come back.
- **Range selection**: switch the mode to "Date range", click a first and a last date, and every date in between is shaded. A preview follows the mouse or the keyboard focus before the second click. The agenda then lists the events of the whole range (see [Range Selection](#range-selection)).
- **Agenda**: add events (title and optional time) to the selected date in a dialog, see them listed under the grid, and delete them. Dates with events show a dot. Events are saved in `localStorage`, so they survive a page reload (see [Agenda and Storage](#agenda-and-storage)).
- **Shareable URL**: the shown month and the selected date are kept in the address bar (`?month=2026-12&date=2026-12-07`). Reloading or sharing the link opens the same view, and the browser's Back / Forward buttons move between visited months (see [URL State](#url-state)).
- **Weekday highlight**: click a weekday header (e.g. "Mon") to highlight every date on that weekday. Click again to clear.
- **First day of the week**: choose whether weeks start on Sunday or Monday. The choice is saved in `localStorage` (see [Week Start](#week-start)).
- **Languages**: English and Bahasa Indonesia. Month and weekday names, dates, times, and plurals come from the browser's built-in `Intl` API; the rest of the interface text comes from a small dictionary. The first language follows the browser, and a change is saved in `localStorage` (see [Localization](#localization)).
- **Public holidays**: national holidays are fetched from a public API, shown in red with their name, and listed in the agenda. A loading message is shown while they load, an error message with a retry button when they fail, and every year is cached in `localStorage` for 30 days (see [Holidays](#holidays)).
- **Dark mode**: follows the system setting by default, or can be forced to light or dark. The choice is saved in `localStorage` (see [Theming](#theming)).
- **Date picker**: the same component, without the toolbar and agenda, opens in a popover under a text field. Picking a date fills the field and closes it; Escape, a click outside, or tabbing away closes it too (see [Date Picker](#date-picker)).
- **Component events**: every calendar dispatches a `calendar:select` DOM event, so other code can react to a selection without touching the calendar's internals (see [Events](#events)).
- **Responsive layout** that scales fluidly from small phones to desktop:
  - below 481px, the navigation buttons collapse to ‹ › arrows;
  - below 401px, weekday headers shorten to a single letter.
- **Keyboard navigation** inside the date grid with arrow keys, Home / End, and Page Up / Page Down (see [Keyboard](#keyboard)).
- **Keyboard and screen reader support** (see [Accessibility](#accessibility)).
- **Unit tests** for the pure helpers, run with Node's built-in test runner, without any test framework or install (see [Tests](#tests)).

## Getting Started

Open `index.html` in a modern browser. It works directly from the file system; no server or install is needed.

Public holidays are loaded over the network, so they need an internet connection. The holiday API allows requests from any origin, so this also works from `file://` (see [Holidays](#holidays) for when a local server is needed).

## Project Structure

```
.
├── index.html   Calendar markup with data-calendar-* hooks
├── style.css    Design tokens, components, states, and utilities
├── index.js     Date helpers and the Calendar class
├── tests/
│   ├── dates.test.js     Date keys, arithmetic, keyboard targets, visible ranges
│   ├── locale.test.js    Messages and Intl formatting
│   └── storage.test.js   localStorage, settings, events, and holiday fetching
└── README.md
```

## Usage

Any element with `data-calendar` becomes a calendar. The script finds its parts through `data-calendar-*` attributes inside that element, so you can place several independent calendars on one page.

```html
<div class="container" data-calendar data-holidays="ID">
    <div class="d-flex flex-wrap gap-2 mb-fluid">
        <select class="form-select" data-calendar-year aria-label="Year" data-i18n-aria-label="year"></select>
        <select class="form-select" data-calendar-month aria-label="Month" data-i18n-aria-label="month"></select>
        <button type="button" data-calendar-today class="btn" data-i18n="today">Today</button>
        <select class="form-select" data-calendar-view aria-label="View" data-i18n-aria-label="view">
            <option value="month" data-i18n="viewMonth">Month</option>
            <option value="week" data-i18n="viewWeek">Week</option>
            <option value="year" data-i18n="viewYear">Year</option>
        </select>
        <select class="form-select" data-calendar-week-start aria-label="First day of the week" data-i18n-aria-label="weekStart">
            <option value="0">Starts Sunday</option>
            <option value="1">Starts Monday</option>
        </select>
        <select class="form-select" data-calendar-mode aria-label="Selection mode" data-i18n-aria-label="mode">
            <option value="single" data-i18n="single">Single date</option>
            <option value="range" data-i18n="range">Date range</option>
        </select>
        <select class="form-select" data-calendar-locale aria-label="Language" data-i18n-aria-label="language">
            <option value="en-US">English</option>
            <option value="id-ID">Bahasa Indonesia</option>
        </select>
        <select class="form-select" data-calendar-theme aria-label="Theme" data-i18n-aria-label="theme">
            <option value="system" data-i18n="themeSystem">System theme</option>
            <option value="light" data-i18n="themeLight">Light</option>
            <option value="dark" data-i18n="themeDark">Dark</option>
        </select>
    </div>
    <div class="calendar-header mb-fluid">
        <button type="button" data-calendar-prev class="btn btn-outline-danger btn-square-md-down" aria-label="Previous month">
            <span class="btn-icon d-md-none" aria-hidden="true">&lsaquo;</span>
            <span class="d-none d-md-inline" aria-hidden="true" data-i18n="previous">Previous</span>
        </button>
        <div class="calendar-title" data-calendar-title aria-live="polite"></div>
        <button type="button" data-calendar-next class="btn btn-outline-danger btn-square-md-down" aria-label="Next month">
            <span class="d-none d-md-inline" aria-hidden="true" data-i18n="next">Next</span>
            <span class="btn-icon d-md-none" aria-hidden="true">&rsaquo;</span>
        </button>
    </div>

    <div class="calendar-grid" data-calendar-grid></div>
    <p class="calendar-status" data-calendar-holiday-status role="status"></p>

    <section class="agenda">
        <div class="agenda-header">
            <h2 class="agenda-title" data-calendar-agenda-title tabindex="-1"></h2>
            <button type="button" data-calendar-add class="btn btn-sm" data-i18n="addEvent">Add event</button>
        </div>
        <ul class="agenda-list" data-calendar-agenda-list></ul>
    </section>

    <dialog class="dialog" data-calendar-dialog>
        <form method="dialog" class="dialog-form" data-calendar-form>
            <h2 class="dialog-title" data-calendar-dialog-title></h2>
            <label class="form-label">
                <span data-i18n="eventTitle">Title</span>
                <input class="form-control" name="title" required maxlength="80" pattern=".*\S.*" autocomplete="off">
            </label>
            <label class="form-label">
                <span data-i18n="eventTime">Time</span>
                <input class="form-control" type="time" name="time">
            </label>
            <div class="dialog-actions">
                <button type="submit" class="btn btn-outline-danger" value="cancel" formnovalidate data-i18n="cancel">Cancel</button>
                <button type="submit" class="btn" value="save" data-i18n="save">Save</button>
            </div>
        </form>
    </dialog>
</div>

<script src="index.js"></script>
```

| Attribute | Element |
|---|---|
| `data-calendar` | Root of one calendar instance. An optional value (e.g. `data-calendar="work"`) gives the instance its own event storage, settings, and URL parameters |
| `data-holidays` | Optional, on the root. A two-letter country code (e.g. `ID`, `US`) whose public holidays are loaded. Leave it out to show no holidays |
| `data-sync-url="false"` | Optional, on the root. Keeps the instance out of the address bar (used by the date picker) |
| `data-calendar-year` | Year `<select>` |
| `data-calendar-month` | Month `<select>` |
| `data-calendar-prev` / `data-calendar-next` | Navigation buttons. Their `aria-label` is set on every render ("Previous month", "Previous week", or "Previous year") |
| `data-calendar-today` | Button that jumps to the current month |
| `data-calendar-view` | `<select>` for the view, with the values `month`, `week`, and `year` |
| `data-calendar-week-start` | `<select>` for the first day of the week. Option values are weekday numbers (`0` = Sunday, `1` = Monday, … `6` = Saturday) |
| `data-calendar-mode` | `<select>` for the selection mode, with the values `single` and `range` |
| `data-calendar-locale` | `<select>` for the language. Option values are locale codes that have an entry in `MESSAGES` |
| `data-calendar-theme` | `<select>` for the theme, with the values `system`, `light`, and `dark` |
| `data-i18n="key"` | Any element whose text is replaced with the message `key` in the current language |
| `data-i18n-aria-label="key"` | Any element whose `aria-label` is replaced with the message `key` |
| `data-calendar-title` | Element showing the current month, week, or year |
| `data-calendar-grid` | Container the weekday and date cells are rendered into |
| `data-calendar-holiday-status` | Element showing the holiday loading and error messages |
| `data-calendar-agenda-title` | Heading showing the selected date |
| `data-calendar-agenda-list` | `<ul>` the selected date's events are rendered into |
| `data-calendar-add` | Button that opens the new event dialog |
| `data-calendar-dialog` | `<dialog>` for adding an event |
| `data-calendar-dialog-title` | Heading inside the dialog |
| `data-calendar-form` | `<form method="dialog">` inside the dialog |

Only `data-calendar-grid` is required. Every other part is optional: an instance without a year `<select>` simply has no year picker, one without an agenda list renders no agenda, and one without a theme `<select>` never changes the page theme.

## CSS Architecture

`style.css` follows a Bootstrap-like approach: small, reusable classes composed in the markup. It is ordered in layers, from general to specific:

1. **Tokens**: colors, spacing, radius, and fluid font sizes as custom properties on `:root`. Sizes use `clamp()` so they scale with the viewport without extra breakpoints. Colors use `light-dark()` so each one holds its light and dark value (see [Theming](#theming)).
2. **Base**: box-sizing reset and `body` defaults.
3. **Layout**: `.container`.
4. **Components**: `.btn` (with `.btn-sm`), `.form-select`, `.form-control`, `.form-label`, the calendar parts (`.calendar-header`, `.calendar-title`, `.calendar-grid`, `.calendar-weekday`, `.calendar-day`, `.calendar-day-number`, `.calendar-day-items`, `.calendar-day-item`), the year view parts (`.calendar-mini-month`, `.calendar-mini-title`, `.calendar-mini-grid`, `.calendar-mini-weekday`), `.calendar-status`, the agenda parts (`.agenda`, `.agenda-header`, `.agenda-list`, `.agenda-item`, `.agenda-holiday`), and the dialog parts (`.dialog`, `.dialog-form`, `.dialog-actions`), and the date picker parts (`.date-picker`, `.date-picker-field`, `.date-picker-popover`).
5. **States**: `.active`, `.is-today`, `.is-outside`, `.is-highlighted`, `.in-range`, `.has-events`, `.is-holiday`, always combined with a component class, e.g. `.calendar-day.is-today`.
6. **Utilities**: single-purpose classes (`.d-flex`, `.flex-wrap`, `.gap-2`, `.mb-2`, `.mb-fluid`, `.d-none`, `.d-sm-*`, `.d-md-*`), marked `!important` so they always win over component styles.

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

### Theming

Every color token is written once, with both values:

```css
:root {
    color-scheme: light dark;
    --color-bg: light-dark(#fff, #121212);
    --color-text: light-dark(#000, #e8e8e8);
}

:root[data-theme="light"] { color-scheme: light; }
:root[data-theme="dark"]  { color-scheme: dark; }
```

`light-dark(a, b)` picks `a` or `b` from the element's `color-scheme`:

- `color-scheme: light dark` means "follow the system", so the system setting decides.
- `data-theme="light"` or `"dark"` on `<html>` narrows `color-scheme` to one value and overrides the system.

Nothing else changes between themes: no second list of tokens, and no `@media (prefers-color-scheme)` block. `color-scheme` also switches the browser's own parts (select menus, the time picker, scrollbars) to match.

Components only use semantic tokens such as `--color-surface`, `--color-text`, and `--color-on-accent` (text on a colored background), never raw colors. The dialog backdrop is the one exception, because `::backdrop` doesn't inherit custom properties in older browsers.

The theme is set on `<html>`, not on the calendar root, so the page background changes too. With several calendars on one page, the last one rendered decides.

## JS Architecture

`index.js` is a single classic script (not an ES module, so it still runs from `file://`). It has nine parts:

1. **Constants**: `MESSAGES`, `THEMES`, `VIEWS`, `VIEW_UNITS`, `YEAR_RANGE`, `GRID_CELLS`, `EVENTS_KEY`, `SETTINGS_KEY`, `HOLIDAYS_KEY`, `HOLIDAYS_URL`, `HOLIDAYS_MAX_AGE`.
2. **Date helpers**: pure functions with no DOM access, such as `getDaysInMonth`, `getFirstWeekday`, `getWeekdayOffset`, `isValidWeekday`, `addMonths`, `toDateKey`, `parseDateKey`, `toMonthKey`, `parseMonthKey`, `isValidMonthKey`, `isValidDateKey`, `orderKeys`, `addDaysToKey`, `addMonthsToKey`, `getKeyboardTarget`, `getMonthGridRange`, `getWeekRange`, `getYearRange`, and `getYearsInRange`. Dates are compared as `YYYY-MM-DD` strings.
3. **Locale helpers**: `isSupportedLocale`, `getDefaultLocale`, `formatMessage`, `createLocale`.
4. **Holiday helpers**: `toHolidayMap`, `fetchHolidays`, `getHolidayCacheKey`, `loadHolidayCache`, `saveHolidayCache`.
5. **Event, storage, and URL helpers**: `createId`, `compareEvents`, `loadObject`, `saveObject`, `readSettings`, `setParam`.
6. **DOM helpers**: `setValue(element, value)`, `createElement(tag, { classes, text, attrs })`.
7. **`Calendar` class**: one instance per `[data-calendar]` element.
8. **`DatePicker` class**: one instance per `[data-date-picker]` element. It creates the `Calendar` for that element itself, so the startup code skips those roots: `[data-calendar]:not([data-date-picker])`.
9. **Startup and exports**: the startup code only runs when `document` exists, and the pure helpers are exported with `module.exports` only when `module` exists. The browser takes the first branch, Node (in the tests) the second, so the same file works in both without a build step.

Inside `Calendar`, data flows in one direction:

```
user event ──► setState(patch) ──► render() ──► DOM
                                 ├─► syncUrl() ──► address bar
                                 └─► loadHolidays() ──► fetch ──► setState(...)
```

- All state lives in `this.state`: `view`, `year`, `month`, `selectionMode`, `selectedDate`, `rangeStart`, `rangeEnd`, `hoverDate`, `focusedDate`, `highlightedWeekday`, `weekStart`, `locale`, `theme`, `events`, `holidays`.
- Event handlers don't change the DOM themselves; they call `setState`, which re-renders. The only exceptions are moving focus and opening the dialog.
- The grid uses **event delegation**: one `click` listener finds the clicked cell with `event.target.closest("[data-weekday]")` or `closest("[data-date]")`.
- Weekday cells are created once and only have their `active` class toggled. Date cells are rebuilt on each render. If a date (or a month title in the year view) had focus, `renderDays()` moves focus to the new element with the same `data-date` (or `data-month`), so re-rendering (e.g. on hover) never drops focus.
- The grid's date cells are built from the first date of the visible range with `addDaysToKey(firstDate, index)`. `getMonthGridRange()` finds that first date with `new Date(year, month, 1 - leadingDays)`: `Date` rolls day numbers below 1 over into the previous month, so no extra math is needed for the leading and trailing days.

## Views

`state.view` is `month`, `week`, or `year`. Everything that differs between views is answered by a few methods, each with one `switch` on the view, so the rest of the code doesn't need to know which view is shown:

| Question | Method | Month | Week | Year |
|---|---|---|---|---|
| Which dates are visible? | `getVisibleRange()` | 42 days around the month (`getMonthGridRange`) | The week of the tabbable date (`getWeekRange`) | 1 January to 31 December (`getYearRange`) |
| What is the title? | `getTitle()` | December 2026 | December 6 – 12, 2026 | 2026 |
| What do Previous / Next do? | `step(delta)` | ± 1 month | ± 7 days | ± 1 year |
| What goes in the grid? | `renderDays()` | Weekday headers + 42 cells | Weekday headers + 7 tall cells | 12 mini months |

Because `getVisibleRange()` is shared, holiday loading works in every view without changes: a week from 27 December to 2 January, or a whole year, simply asks for the years it touches.

**Week view.** The week has no state of its own: it is the week that contains `getTabbableDate()` (the focused, selected, or today's date, or the 1st of the month). `step()` moves `focusedDate` by seven days and updates `year` and `month` with it, so the week, the tabbable date, and the month selects stay in agreement. Arrow keys work unchanged: moving past Saturday focuses next Sunday, and the view follows. Each cell lists its holidays and events as short chips (`.calendar-day-item`, hidden from screen readers because the cell's `aria-label` already says the same).

**Year view.** The grid gets the class `.calendar-grid-year`, the seven weekday buttons are taken out, and twelve `.calendar-mini-month` sections are added. Each has a month title button (`data-month`), narrow weekday letters, empty `<span>`s for the leading days, and one regular date cell per day, so selection, ranges, holidays, event dots, and the keyboard all work as in the month view. Clicking a month title opens that month in the month view. The tabbable date in the year view can be anywhere in the year, not only in the shown month.

- Date cells in the week and year views never get `.is-outside`, since every visible day belongs to the shown period.
- The view is saved in the URL as `view=week` or `view=year` (left out for `month`). Changing the view uses `pushState`, so Back returns to the previous view.
- The date picker has no view `<select>`, so it always stays in the month view.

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

Moving past the edge of the month (or week, or year) switches the view to show the new date. When the target month is shorter, the day is clamped (31 March + Page Up → 29 February in a leap year).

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

The choice is saved as `{ "weekStart": 1, "locale": "id-ID", "theme": "dark" }` under `calendar-settings` (or `calendar-settings:<name>`), together with the language and theme. It is a personal preference, not part of the view, so it lives in `localStorage` instead of the URL.

## Localization

Text comes from two sources:

| What | Where it comes from |
|---|---|
| Month and weekday names, dates, date ranges, times, plural forms | `Intl.DateTimeFormat` and `Intl.PluralRules`, built into the browser |
| Button labels, headings, hints | The `MESSAGES` dictionary in `index.js` |

`createLocale(code)` builds all `Intl` formatters for one language once and returns them with the names and messages. The `Calendar` keeps it in `this.locale` and only rebuilds it when `state.locale` changes.

| Function | `en-US` | `id-ID` |
|---|---|---|
| `formatTitle` | December 2026 | Desember 2026 |
| `formatDate` | December 7, 2026 | 7 Desember 2026 |
| `formatRange` | December 7 – 12, 2026 | 7–12 Desember 2026 |
| `formatShortDate` | Dec 7 | 7 Des |
| `formatTime("09:00")` | 9:00 AM | 9.00 |
| Weekday names | Sunday / Sun / S | Minggu / Min / M |

- **Names without a list**: month names are made by formatting the 1st of each month in a fixed year, weekday names by formatting the seven days from Sunday 2 January 2000.
- **Ranges**: `formatRange()` doesn't repeat the parts both dates share ("7–12 Desember 2026" instead of "7 Desember 2026 – 12 Desember 2026").
- **Plurals**: `Intl.PluralRules` picks the category for a number (`one` or `other` in English, always `other` in Indonesian), and `eventCount` in `MESSAGES` has one template per category.
- **Placeholders**: messages like `"New event · {date}"` are filled by `formatMessage(template, params)`.
- **Static text in the HTML** keeps its English text as a default. When the language changes, `renderLocale()` replaces the text of every `[data-i18n]` element and the `aria-label` of every `[data-i18n-aria-label]` element, fills in the month and week start options, updates the weekday headers, and sets `lang` on the calendar root so screen readers use the right pronunciation.
- **Language names** in the language picker are written in their own language and are not translated, so people can always find their own.
- **First language**: a saved choice, else the first entry of `navigator.languages` that matches a supported language, else English.

To add a language, add an entry to `MESSAGES` with the same keys and an `<option>` with its code to the language `<select>`. `Intl` handles the dates on its own.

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

## Holidays

`data-holidays="ID"` on the root turns on public holidays for one country. They come from the free [Nager.Date](https://date.nager.at) API, one request per year:

```
GET https://date.nager.at/api/v3/PublicHolidays/2026/ID
```

```json
[
    { "date": "2026-08-17", "localName": "Hari Ulang Tahun Kemerdekaan Republik Indonesia", "name": "Independence Day" }
]
```

`toHolidayMap()` turns the list into an object keyed by date, with a list per date because two holidays can fall on the same day. `state.holidays` holds one entry per year, and each entry goes through three steps:

| Entry | Meaning | Shown as |
|---|---|---|
| `{ status: "loading" }` | Request in flight | "Loading holidays…" under the grid |
| `{ status: "error" }` | Request failed | "Couldn't load holidays." and a **Try again** button |
| `{ status: "ready", days }` | Holidays known (possibly none) | Red dates and agenda items |

How a year gets loaded:

1. After every `setState`, `loadHolidays()` works out which years the visible grid touches with `getMonthGridRange()` and `getYearsInRange()`. January shows the last days of December, so it can need two years.
2. `loadHolidayYear(year)` returns at once when the year already has an entry. Because `setState` runs synchronously, the `loading` entry is in place before any second call can start the same request again.
3. A fresh copy in `localStorage` (`calendar-holidays:ID:2026`, younger than 30 days) is used directly, without a request.
4. Otherwise it stores `loading`, `await`s `fetchHolidays()`, then stores `ready` and saves the cache, or stores `error` if anything throws.

`fetchHolidays()` is an `async` function: `await fetch(...)` waits for the response headers and `await response.json()` for the body. `fetch` only rejects on network errors, so a `404` or `500` has to be checked with `response.ok` and turned into an error by hand. A response that isn't a list is treated as an error too.

**Try again** removes the `error` entries from state; the `setState` call that does this runs `loadHolidays()`, which sees the years as missing and requests them again.

- Holiday names follow the language: the local name (`localName`) when the language's region matches the country (`id-ID` and `ID`), else the English name (`name`).
- A holiday adds its name to the date's `aria-label` and `title`, and its date is shown in red. In the agenda, holidays are listed before the events of the same date and can't be deleted.
- The cache is shared by all calendars with the same country, because holidays are public data, not personal data.

### Why `file://` sometimes needs a server

A page opened from `file://` has the origin `null`. A `fetch` to another origin is only allowed when the response says so with `Access-Control-Allow-Origin`. Nager.Date answers `Access-Control-Allow-Origin: *`, so the request works even from `file://`. Two things don't:

- `fetch("holidays.json")` for a file next to the page: browsers refuse to `fetch` `file://` URLs.
- An API that only allows specific origins, such as `http://localhost:5500`.

For those, serve the folder with a local server (e.g. the Live Server extension, or `npx serve`) and open `http://localhost:…` instead.

## Events

A calendar talks to the rest of the page through DOM events, the same way a native `<input>` fires `change`. Each event is a `CustomEvent` dispatched on the calendar root with `bubbles: true`, so it can be caught on the root or any ancestor:

```js
document.addEventListener("calendar:select", event => {
    console.log(event.target, event.detail);
});
```

| Event | `detail` | When |
|---|---|---|
| `calendar:select` | `{ date: "2026-12-07" }` | A date is clicked or picked with Enter / Space in single mode |
| `calendar:select` | `{ date: null }` | The selected date is clicked again (deselected) |
| `calendar:select` | `{ from: "2026-12-01", to: "2026-12-03" }` | A range is completed. Picking the first date doesn't fire |

Events only fire for user actions, not when state is restored from the URL or changed through the methods below. That avoids loops where a listener changes the calendar and gets an event back.

Two public methods let other code control a calendar:

| Method | Effect |
|---|---|
| `selectDate(date)` | Selects a `YYYY-MM-DD` date and shows its month. An invalid or empty value clears the selection and shows the current month |
| `focus()` | Moves focus to the tabbable date in the grid |

Calendars that share a name (the same `data-calendar` value) share their events and settings in `localStorage`. After saving, a calendar dispatches an internal `calendar:storagechange` event on `document`, and the other instances with the same key reload from storage, so an event added in one shows its dot in the other at once. The browser's own `storage` event does the same for other tabs.

## Date Picker

```html
<div class="date-picker" data-calendar data-date-picker data-sync-url="false" data-holidays="ID">
    <label class="form-label" for="due-date" data-i18n="dueDate">Due date</label>
    <div class="date-picker-field">
        <input class="form-control" id="due-date" name="due-date" data-date-picker-input placeholder="YYYY-MM-DD" inputmode="numeric" autocomplete="off">
        <button type="button" class="btn" data-date-picker-toggle aria-haspopup="dialog" aria-expanded="false" aria-controls="due-date-popover" aria-label="Choose date" data-i18n-aria-label="chooseDate">
            <span aria-hidden="true" data-i18n="choose">Choose</span>
        </button>
    </div>
    <div class="date-picker-popover" id="due-date-popover" data-date-picker-popover role="dialog" aria-label="Choose date" data-i18n-aria-label="chooseDate" hidden>
        <div class="calendar-header mb-2">
            <button type="button" data-calendar-prev class="btn btn-outline-danger btn-square" aria-label="Previous month">
                <span class="btn-icon" aria-hidden="true">&lsaquo;</span>
            </button>
            <div class="calendar-title" data-calendar-title aria-live="polite"></div>
            <button type="button" data-calendar-next class="btn btn-outline-danger btn-square" aria-label="Next month">
                <span class="btn-icon" aria-hidden="true">&rsaquo;</span>
            </button>
        </div>
        <div class="calendar-grid" data-calendar-grid></div>
    </div>
</div>
```

| Attribute | Element |
|---|---|
| `data-date-picker` | Root of a date picker. It is also the calendar root, so the label and toggle button are translated with the rest |
| `data-date-picker-input` | Text field holding the date as `YYYY-MM-DD` |
| `data-date-picker-toggle` | Button that opens and closes the popover |
| `data-date-picker-popover` | Element shown under the field, holding the calendar parts |

The picker is built only from the calendar's public API:

- **Opening** calls `calendar.selectDate(input.value)`, removes `hidden`, sets `aria-expanded="true"`, and calls `calendar.focus()`, so the keyboard lands on the field's date.
- **Picking** a date fires `calendar:select`. The picker writes `detail.date` into the field, closes, and moves focus back to the field. Clicking the selected date again clears the field and keeps the popover open.
- **Typing** a valid date and leaving the field selects it in the calendar. An invalid one sets a message with `setCustomValidity()`, so the field matches `:user-invalid` and shows the browser's validation bubble on form submit.

It closes in three more ways, each a fundamental browser technique:

| Trigger | How |
|---|---|
| Escape | A `keydown` listener on the root. It skips events with `defaultPrevented`, so Escape inside the grid that cancels a range doesn't also close the picker. Focus goes back to the toggle button |
| Click outside | A `pointerdown` listener on `document`, added only while the popover is open, closes it when `root.contains(event.target)` is false. `pointerdown` fires before focus moves, and covers mouse, touch, and pen |
| Tab away | A `focusout` listener on the root closes it when `event.relatedTarget` (the element receiving focus) is outside the root. A `null` `relatedTarget` (a click on empty space inside the popover, or switching windows) is ignored |

The picker has no name, so it shares settings and events with the main calendar: it follows its language, week start, and event dots live. `data-sync-url="false"` keeps it out of the URL, and because it has no theme `<select>`, it leaves the page theme alone.

## URL State

The URL is a second place the view is stored, next to `this.state`:

| Parameter | Format | Meaning |
|---|---|---|
| `month` | `YYYY-MM` | Shown month |
| `view` | `week` or `year` | Shown view, left out for the month view |
| `date` | `YYYY-MM-DD` | Selected date, left out when nothing is selected |
| `mode` | `range` | Present only in range mode |
| `from` / `to` | `YYYY-MM-DD` | First and last date of the range (range mode only). A `to` before `from` is ignored |

Only the active mode's parameters are written: `date` in single mode, `mode`, `from`, and `to` in range mode.

For `data-calendar="work"` the names get a prefix (`work-month`, `work-date`, …), so several calendars can share one URL. Other query parameters are kept as they are.

- **On load**, `readUrlState()` reads the parameters with `URLSearchParams` and merges them into the first state. Invalid values (e.g. `month=2026-13` or `date=2026-02-30`) are ignored. A valid date round-trips through `Date` unchanged, which is how impossible dates are caught.
- **On every `setState`**, `syncUrl()` writes the state back. Changing the month or the view uses `history.pushState`, which adds a history entry. Selecting a date only uses `history.replaceState`, so clicking dates doesn't fill up the Back button. The first sync on load also uses `replaceState`.
- **On Back / Forward**, the `popstate` event calls `setState(readUrlState())`. The URL then already matches the state, so `syncUrl()` sees nothing to change and doesn't push again. That comparison is what stops a loop between the two.

Only the query string changes, never the path. The HTML spec allows that on `file://` pages too, but browsers have been stricter with `file://` history in the past; if Back / Forward misbehaves there, serve the folder with a local server.

## Accessibility

- Every interactive cell is a native `<button>`, so Enter and Space work without extra code.
- Dates with events add the count to their label, e.g. "7 December 2026, 2 events".
- Selected cells use `aria-pressed`, today's date uses `aria-current="date"`, and the month title is an `aria-live` region.
- Weekday headers keep the full name in `aria-label`, so screen readers say "Monday" even when only "M" is shown.
- The calendar root gets a `lang` attribute matching the chosen language.
- The date picker's toggle button has `aria-haspopup="dialog"`, `aria-expanded`, and `aria-controls`, and the popover is a `role="dialog"` with its own label. Focus moves into the grid on open and back to the field or button on close.
- Visible focus outlines via `:focus-visible`, and touch targets of at least 44px for the navigation buttons on small screens.

## Tests

The pure helpers (no DOM) are tested with Node's built-in test runner and `node:assert`, so there is nothing to install. With Node 20 or newer:

```
node --test
```

`node --test` finds every `*.test.js` file in the folder and runs it. A test file loads the helpers with `require("../index.js")`, which works because of the export at the end of `index.js`:

```js
if (typeof document !== "undefined") {
    document.querySelectorAll("[data-calendar]:not([data-date-picker])").forEach(root => new Calendar(root));
}

if (typeof module === "object" && module.exports) {
    module.exports = { getDaysInMonth, addMonths, toDateKey, ... };
}
```

In the browser `module` doesn't exist and in Node `document` doesn't, so each environment only runs the part meant for it. Classes and helpers that touch the DOM are defined but never called in Node.

| File | Covers |
|---|---|
| `dates.test.js` | Leap years (2024, 1900, 2000), month and year rollover, key formatting and validation (`2026-02-30` is invalid), clamping in `addMonthsToKey`, keyboard targets with both week starts, and the visible range of each view |
| `locale.test.js` | Both languages have the same message keys, `formatMessage`, and the `Intl` output for names, dates, ranges, times, and plurals |
| `storage.test.js` | `loadObject` fallbacks, `readSettings` validation, event sorting, `toHolidayMap`, the 30-day holiday cache, and `fetchHolidays` for success, HTTP errors, bad bodies, and network errors |

Two browser APIs are replaced with small fakes in `storage.test.js`:

- **`localStorage`**: a `Map`-based object on `globalThis`, created fresh in `beforeEach` so tests don't share data.
- **`fetch`**: an `async` function returning `{ ok, status, json }`, which is all `fetchHolidays` uses. It is restored in `afterEach`. `assert.rejects` checks that the returned promise fails with the expected error.

Dates are built in local time, and the tests pass in any time zone, including ones with daylight saving time (try `TZ=America/Sao_Paulo node --test`).

## Browser Support

Requires a modern evergreen browser (Chrome, Edge, Firefox, Safari). The code relies on CSS `clamp()`, `aspect-ratio`, `:focus-visible`, `:user-invalid`, `light-dark()` (Chrome / Edge 123, Firefox 120, Safari 17.5; older browsers ignore the color tokens and fall back to default colors), the `<dialog>` element, the History API, `Intl.DateTimeFormat` with `formatRange()`, `Intl.PluralRules`, `Object.hasOwn`, `fetch`, `CustomEvent`, and JavaScript ES2020 features such as `async` / `await`, `??`, `?.`, and class syntax.
