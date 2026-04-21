# Tracking App — Design Spec
*2026-04-21*

## Overview

A personal health tracking web app (React + Vite) deployed to Vercel. Tracks daily calories, protein, sleep, and weight over time. Designed as a mobile-first single-page app with a glassmorphism aesthetic. All data stored in localStorage — no backend, no auth.

---

## Stack

- **Framework:** React 18 + Vite
- **Routing:** React Router v6 (hash router for Vercel SPA compatibility)
- **Charts:** Recharts
- **Styling:** Plain CSS with CSS custom properties (no CSS framework)
- **Data:** localStorage via a thin `storage.js` module
- **Deployment:** Vercel (static site)

---

## Data Model

All data lives in localStorage. No component reads/writes localStorage directly — all access goes through `src/storage.js`.

### `meals`
```json
[
  {
    "id": "uuid",
    "date": "2026-04-21",
    "name": "Chicken & rice",
    "calories": 520,
    "protein": 42,
    "time": "13:30"
  }
]
```

### `weights`
```json
[
  { "id": "uuid", "date": "2026-04-21", "value": 68.5 }
]
```

### `sleep`
```json
[
  {
    "id": "uuid",
    "date": "2026-04-21",
    "bedtime": "23:30",
    "waketime": "07:15",
    "hours": 7.75
  }
]
```
`date` = the date you woke up. `hours` is calculated from bedtime/waketime (handles midnight crossover).

### `settings`
```json
{
  "calorieGoal": 1400,
  "proteinGoal": 90,
  "weightUnit": "kg",
  "name": "Karina"
}
```

---

## Screens (5 bottom-nav tabs)

### 1. Today
The main dashboard screen.

**Contents:**
- Date header with greeting ("Good morning, Karina")
- **Calorie ring** — circular SVG progress ring showing calories consumed / 1400 kcal goal. Glows orange while under goal, shifts to soft red glow if over.
- **Protein bar** — horizontal progress bar showing grams consumed / 90g goal. Glows purple.
- **Sleep card** — last night's hours (e.g. "7h 32m") with moon icon. Tapping navigates to Sleep tab.
- **Weight card** — today's logged weight or a subtle "log weight →" prompt.
- **Floating `+` button** — expands into three quick-add options: Add Meal / Log Weight / Log Sleep.

### 2. Meals
Meal log with day navigation.

**Contents:**
- Day selector strip at top — scroll left/right between dates, today highlighted.
- Daily totals row: total kcal, total protein for selected day.
- List of meal cards for that day (name, time, kcal, protein). Tap to delete.
- "Add meal" FAB → opens bottom-sheet form: name (text), calories (number), protein (number), time (time picker, defaults to now).

### 3. Weight
Weight trajectory.

**Contents:**
- Line chart (Recharts) — last 30 days of weight entries.
- Reverse-chronological list of entries below chart.
- FAB to add today's weight (opens inline input). If an entry already exists for today, it is overwritten (one entry per day).

### 4. Sleep
Sleep tracking and history.

**Contents:**
- 7-bar chart — last 7 nights, hours slept per night. Dashed target line at 8h.
- Log form: bedtime picker + wake time picker → auto-calculates hours (handles midnight crossover).
- Recent entries list with date and hours.

### 5. History
Rolling weekly overview.

**Contents:**
- Scrollable list of days (most recent first).
- Each day row: date, kcal (colored green/red vs goal), protein ✓/✗, sleep hours, weight.
- Tap a day row to expand and see that day's individual meals.

---

## Visual Design

### Background
`ChatGPT Image Apr 21, 2026, 07_01_04 PM.png` (frosted cream/purple texture) as a fixed full-screen background. A subtle grain/noise overlay on top adds tactile depth.

### Color Palette
| Token | Value | Use |
|---|---|---|
| `--cream` | `#F5EFE6` | Base warm tone |
| `--off-white` | `#FAF7F2` | Light surfaces |
| `--purple` | `#A78BFA` | Protein, active states |
| `--purple-dark` | `#7C3AED` | Glow deep |
| `--orange` | `#FB923C` | Calories, CTAs |
| `--orange-dark` | `#EA580C` | Glow deep |
| `--text-primary` | `#FDF8F0` | Primary text |
| `--text-secondary` | `rgba(253,248,240,0.6)` | Secondary text |

### Glassmorphism Cards
```css
background: rgba(255, 248, 240, 0.15);
backdrop-filter: blur(20px);
-webkit-backdrop-filter: blur(20px);
border: 1px solid rgba(255, 255, 255, 0.3);
border-radius: 24px;
box-shadow: 0 8px 32px rgba(0,0,0,0.12);
```
Top edge gets a subtle `1px` inner highlight (white at 20% opacity) for the liquid glass effect.

### Glow Effects
- Calorie ring: `filter: drop-shadow(0 0 12px #FB923C)` — shifts to `#EF4444` if over goal
- Protein bar fill: `box-shadow: 0 0 16px #A78BFA`
- Active nav icon: glowing dot `background: radial-gradient(#A78BFA, transparent)`
- Cards: context-appropriate purple or orange `box-shadow`

### Typography
```css
font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif;
```
Large display numerals (`font-size: 3rem`, `font-weight: 700`) for key stats. Clean and native-feeling.

### Bottom Navigation
Frosted glass bar, 5 icons (Home, Fork, Scale, Moon, Clock). Active tab: pill-shaped indicator with glow.

---

## Component Structure

```
src/
  main.jsx
  App.jsx                  # Router + bottom nav shell
  storage.js               # All localStorage read/write
  components/
    BottomNav.jsx
    GlassCard.jsx           # Reusable card wrapper
    CalorieRing.jsx         # SVG circular progress
    ProteinBar.jsx          # Horizontal progress bar
    MealForm.jsx            # Bottom-sheet add meal form
    QuickAddFab.jsx         # Floating + button
  pages/
    Today.jsx
    Meals.jsx
    Weight.jsx
    Sleep.jsx
    History.jsx
  styles/
    global.css              # CSS vars, reset, base
    glass.css               # Glassmorphism utilities
```

---

## Goals & Success Criteria

- [ ] Can log a meal in under 10 seconds
- [ ] Today screen shows accurate calorie/protein totals for the day
- [ ] Weight chart renders correctly after 3+ entries
- [ ] Sleep hours calculate correctly across midnight
- [ ] History shows correct data for 7+ days ago
- [ ] App is usable on iPhone-sized screen (375px wide)
- [ ] No data loss on page refresh
- [ ] Deploys cleanly to Vercel with `vite build`
