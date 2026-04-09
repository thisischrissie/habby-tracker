---
name: Habit Tracker Vanilla Plan
overview: Create a beginner-friendly plan to build a mobile-style habit tracker using only HTML, CSS, JavaScript, and browser localStorage.
todos:
  - id: create-base-files
    content: Create `index.html`, `styles.css`, and `app.js` with the basic app shell and section placeholders.
    status: pending
  - id: style-mobile-ui
    content: Implement mobile-style CSS to closely match the provided screenshot (phone frame, cards, spacing, colors, bottom tabs).
    status: pending
  - id: render-habits
    content: Build JavaScript rendering for habits list from an in-memory array and attach checkbox interactions.
    status: pending
  - id: persist-data
    content: Add `localStorage` load/save functions and initialize app state from saved data.
    status: pending
  - id: streak-progress-logic
    content: Implement streak/date logic and daily progress calculations, then update UI text and bar width.
    status: pending
  - id: daily-reset-and-testing
    content: Add daily reset behavior on app load and run manual test scenarios for refresh persistence and streak correctness.
    status: pending
isProject: false
---

# Build Habit Tracker (Vanilla JS) Plan

## Goal
Build a simple mobile-style habit tracker app that runs in the browser and includes:
- A streak counter
- A daily progress bar
- A habit list with checkboxes and streak counts
- A bottom navigation bar with 4 tabs
- Data saved in `localStorage` so habits stay after refresh

## UI Reference (Your Screenshot)
Use this screenshot as the visual source of truth for the first version:
- `assets/c__Users_chris_AppData_Roaming_Cursor_User_workspaceStorage_1cdd213a3b4299e8651c2afc2fc150d7_images_Screen_Shot_2026-04-09_at_02.41.23.490_PM-fc1f4240-c8b1-4772-9692-037098befa60.png`

What to match closely:
- Phone-like centered container with rounded corners and dark outer frame
- Header text hierarchy (`My habits`, date below)
- Purple streak card with large streak number on right
- Gray progress track with green fill
- Habit cards: green-tinted for completed, light gray for incomplete
- Circular checkboxes (filled green with checkmark vs empty gray)
- Purple `+ Add habit` button with rounded corners
- Bottom nav with 4 tabs and active `Today` tab styling

What can be approximate in v1:
- Exact font family (use system sans-serif)
- Tiny icon differences (emoji or simple symbols are acceptable)
- Pixel-perfect spacing (aim for visually close, not exact design-tool precision)

## What This Stack Means (Plain English)
- **HTML**: the page structure (buttons, cards, text, lists)
- **CSS**: the visual style (colors, spacing, mobile layout)
- **JavaScript**: the app logic (checking habits, calculating streaks, updating screen)
- **localStorage**: browser memory that saves your habits on your own device

## Implementation Steps

### 1) Set up starter files
Create these files in one folder:
- `index.html`
- `styles.css`
- `app.js`

Purpose:
- Keep code separated and easy to understand.

### 2) Build the page structure in HTML
Add sections for:
- Header (app title + date)
- Streak card (current streak and encouragement text)
- Progress area ("X of Y done" + progress bar)
- Habit list area (habit rows)
- Add-habit button
- Bottom nav with 4 tabs (Today, Habits, Stats, Profile)

Purpose:
- Create placeholders so JavaScript can fill in live data.

### 3) Style a mobile-like UI in CSS
Add styles for:
- Centered phone-like container
- Cards, rounded corners, spacing, readable fonts
- Checkbox styles for done/not-done states
- Colored streak/progress indicators
- Fixed bottom navigation look
- Visual values tuned to match the screenshot first, then adjusted for responsiveness

Purpose:
- Make it feel like a mobile app while still running in browser.

### 4) Create initial habit data model in JavaScript
Use an array of habit objects like:
- `id`
- `name`
- `completedToday` (true/false)
- `currentStreak` (number)
- `lastCompletedDate` (string)

Purpose:
- Keep habit information organized so it is easy to render and update.

### 5) Render habits to the page
Write a render function that:
- Clears the list area
- Creates one row per habit
- Shows checkbox, habit name, and streak text
- Attaches click handlers to checkboxes

Purpose:
- Ensure UI always reflects current data.

### 6) Add localStorage save/load
Implement helper functions:
- `loadHabits()` to read saved data
- `saveHabits()` to write data

Startup behavior:
- If saved habits exist, use them
- Otherwise load starter habits

Purpose:
- Preserve habits and streaks between page refreshes.

### 7) Add checkbox toggle logic + streak rules
When user checks/unchecks a habit:
- Update `completedToday`
- Update streak safely using date checks:
  - If completed on consecutive day, increment streak
  - If day gap is too large, reset streak to 1 on next completion
- Save data
- Re-render UI

Purpose:
- Make streak math reliable and understandable.

### 8) Compute and show daily progress
Create a function to calculate:
- `completedCount`
- `totalHabits`
- Percent complete

Update:
- Progress text (example: "3 of 5 done")
- Progress bar width (%)

Purpose:
- Give instant visual feedback for daily progress.

### 9) Show top streak card data
Create logic to display:
- Best/active streak value
- Friendly message ("Keep it going!")

Purpose:
- Highlight motivation at the top of the app.

### 10) Add simple habit creation (optional in phase 1, recommended in phase 2)
Add an input + button to create a new habit with:
- Default streak `0`
- `completedToday: false`

Purpose:
- Let you grow your habit list without editing code.

### 11) Add a daily reset strategy
On app load, compare saved date vs today:
- If day changed, set all `completedToday` to false
- Keep streak history intact

Purpose:
- Ensure each new day starts fresh.

### 12) Test manually in browser
Test these cases:
- Checking/unchecking habits updates UI
- Refresh keeps data
- Progress updates correctly
- Streak behaves across day changes
- Empty state works (if no habits)

Purpose:
- Catch logic bugs before polishing.

## Suggested Milestones (Small, Easy Wins)
1. **Milestone A**: Static UI done (no logic yet)
2. **Milestone B**: Habit list renders from JS array
3. **Milestone C**: localStorage works
4. **Milestone D**: Streak + progress logic works
5. **Milestone E**: Optional add-habit + polish

## Out of Scope for First Version
Keep version 1 simple by skipping:
- User accounts / cloud sync
- Real backend/database
- Notifications
- Charts analytics

## File Responsibility (Who does what)
- `index.html`: page structure only
- `styles.css`: all styling only
- `app.js`: all behavior and data logic

## How You’ll Run It
- Open `index.html` in your browser, or use a simple local server.
- No build tools required for version 1.

## Success Criteria
The app is successful when:
- You can mark habits done/undone
- Streak numbers update correctly based on dates
- Progress bar updates immediately
- Data remains after refresh via `localStorage`
- UI includes 4-tab bottom nav and is visually close to your screenshot
