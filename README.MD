# Dynamic Calendar - Exercise

This project is a simple exercise to create a dynamic calendar using vanilla JavaScript. The calendar enables users to navigate between months and highlights the current date.

## Features

1. **Dynamic Calendar Display:**
   - The calendar dynamically presents the days of the week and dates for the selected month and year.
   - Clicking on a date highlights it, offering a visual cue for the selected date.

2. **Month Navigation:**
   - Users can navigate to the previous or next month using the "Previous" and "Next" buttons.
   - Users can jump to any month and year with the Year and Month dropdowns.
   - The buttons and dropdowns stay in sync, and the calendar updates accordingly.

3. **Weekday Highlight:**
   - Clicking a weekday header (e.g. "Mon") highlights every date on that weekday. Click it again to clear.

4. **Keyboard Support:**
   - Dates and weekday headers can be focused with Tab and activated with Enter or Space.

## How to Use

1. Open the HTML file in a web browser.
2. The calendar for the current month will be displayed.
3. Click "Previous" / "Next", or pick a year and month from the dropdowns, to change the month.
4. Click on a date to select it; click it again to deselect. The selection is kept when you navigate away and back.
5. Click a weekday header to highlight all dates on that weekday.

## Code Overview

- **HTML:**
  - Defines the structure of the calendar and includes buttons for navigating between months.

- **CSS:**
  - Provides styling for the calendar, days, and buttons.

- **JavaScript:**
  - Dynamically generates the calendar grid based on the selected month and year.
  - Allows navigation between months by updating the displayed calendar.
  - Highlights the current date and enables the selection of a specific date.

## How to Contribute

Feel free to contribute to the exercise by opening issues or submitting pull requests. Your feedback and contributions are welcome!