# Tracking App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a mobile-first personal health tracker (calories, protein, sleep, weight) as a React + Vite PWA deployed to Vercel, with a warm cream/purple/orange liquid glassmorphism design.

**Architecture:** Single-page app with React Router v6 hash routing (5 bottom-nav tabs). All data persisted in localStorage via a central `storage.js` module. No backend, no auth.

**Tech Stack:** React 18, Vite, React Router v6, Recharts, plain CSS with custom properties.

---

## File Map

```
tracking-app/
  index.html
  vite.config.js
  package.json
  vercel.json
  public/
    bg.png                         # Renamed copy of the purple frosted glass image
  src/
    main.jsx                       # React root mount
    App.jsx                        # Router shell + bottom nav layout
    storage.js                     # All localStorage read/write (pure JS)
    utils/
      sleep.js                     # calcSleepHours(bedtime, waketime) utility
    components/
      BottomNav.jsx                # 5-tab navigation bar
      GlassCard.jsx                # Reusable frosted glass card wrapper
      CalorieRing.jsx              # SVG circular progress ring
      ProteinBar.jsx               # Horizontal progress bar
      MealForm.jsx                 # Bottom-sheet add meal form
      QuickAddFab.jsx              # Floating + button with 3 options
    pages/
      Today.jsx                    # Dashboard tab
      Meals.jsx                    # Meal log tab
      Weight.jsx                   # Weight chart tab
      Sleep.jsx                    # Sleep tracking tab
      History.jsx                  # 7-day history tab
    styles/
      global.css                   # CSS reset, custom properties, base styles
      glass.css                    # Glassmorphism utility classes
  src/__tests__/
    storage.test.js                # Unit tests for all storage functions
    sleep.test.js                  # Unit tests for sleep hours calculation
```

---

## Task 1: Project Scaffold

**Files:**
- Create: `package.json`
- Create: `vite.config.js`
- Create: `index.html`
- Create: `src/main.jsx`
- Create: `vercel.json`
- Create: `public/bg.png` (copy from existing image)

- [ ] **Step 1: Copy background image to public/**

```bash
cp "/Users/karina/Documents/tracking-app/ChatGPT Image Apr 21, 2026, 07_01_04 PM.png" /Users/karina/Documents/tracking-app/public/bg.png
```

- [ ] **Step 2: Create package.json**

```json
{
  "name": "tracking-app",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest run"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.26.0",
    "recharts": "^2.12.7"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.1",
    "vite": "^5.4.2",
    "vitest": "^2.0.5",
    "@vitest/ui": "^2.0.5",
    "jsdom": "^25.0.0",
    "@testing-library/react": "^16.0.0",
    "@testing-library/jest-dom": "^6.5.0"
  }
}
```

- [ ] **Step 3: Create vite.config.js**

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/__tests__/setup.js'],
  },
})
```

- [ ] **Step 4: Create index.html**

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="theme-color" content="#1a0a2e" />
    <title>Track</title>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- [ ] **Step 5: Create vercel.json**

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

- [ ] **Step 6: Create src/main.jsx**

```jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './styles/global.css'
import './styles/glass.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
```

- [ ] **Step 7: Create test setup file src/__tests__/setup.js**

```js
import '@testing-library/jest-dom'

// Clear localStorage between tests
beforeEach(() => {
  localStorage.clear()
})
```

- [ ] **Step 8: Install dependencies**

```bash
cd /Users/karina/Documents/tracking-app && npm install
```

Expected: `node_modules/` created, no errors.

- [ ] **Step 9: Commit**

```bash
git add package.json vite.config.js index.html vercel.json public/bg.png src/main.jsx src/__tests__/setup.js
git commit -m "feat: scaffold Vite+React project with test setup"
```

---

## Task 2: CSS Design System

**Files:**
- Create: `src/styles/global.css`
- Create: `src/styles/glass.css`

- [ ] **Step 1: Create src/styles/global.css**

```css
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

:root {
  --cream: #F5EFE6;
  --off-white: #FAF7F2;
  --purple: #A78BFA;
  --purple-dark: #7C3AED;
  --purple-glow: rgba(167, 139, 250, 0.4);
  --orange: #FB923C;
  --orange-dark: #EA580C;
  --orange-glow: rgba(251, 146, 60, 0.4);
  --red: #EF4444;
  --red-glow: rgba(239, 68, 68, 0.4);
  --text-primary: #FDF8F0;
  --text-secondary: rgba(253, 248, 240, 0.6);
  --text-muted: rgba(253, 248, 240, 0.35);
  --glass-bg: rgba(255, 248, 240, 0.12);
  --glass-border: rgba(255, 255, 255, 0.22);
  --glass-highlight: rgba(255, 255, 255, 0.18);
  --nav-height: 80px;
  --safe-bottom: env(safe-area-inset-bottom, 0px);
}

html, body {
  height: 100%;
  overflow: hidden;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Helvetica, Arial, sans-serif;
  color: var(--text-primary);
  background: #1a0a2e;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

#root {
  height: 100%;
  display: flex;
  flex-direction: column;
}

/* Background */
.app-bg {
  position: fixed;
  inset: 0;
  z-index: 0;
  background-image: url('/bg.png');
  background-size: cover;
  background-position: center;
}

.app-bg::after {
  content: '';
  position: absolute;
  inset: 0;
  background: rgba(20, 8, 40, 0.45);
}

/* Noise texture overlay */
.app-bg::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E");
  background-size: 200px 200px;
  opacity: 0.06;
  z-index: 1;
  pointer-events: none;
}

/* App layout */
.app-shell {
  position: relative;
  z-index: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  max-width: 430px;
  margin: 0 auto;
  width: 100%;
}

.page-scroll {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 0 16px;
  padding-bottom: calc(var(--nav-height) + var(--safe-bottom) + 16px);
  scrollbar-width: none;
}

.page-scroll::-webkit-scrollbar {
  display: none;
}

/* Typography helpers */
.display-num {
  font-size: 3rem;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.02em;
}

.label {
  font-size: 0.7rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-secondary);
}

/* Glow utilities */
.glow-orange {
  filter: drop-shadow(0 0 12px var(--orange-glow));
}

.glow-purple {
  filter: drop-shadow(0 0 12px var(--purple-glow));
}

/* Button reset */
button {
  border: none;
  background: none;
  cursor: pointer;
  font-family: inherit;
  color: inherit;
}

input, select {
  font-family: inherit;
}
```

- [ ] **Step 2: Create src/styles/glass.css**

```css
/* Core glass card */
.glass-card {
  background: var(--glass-bg);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid var(--glass-border);
  border-radius: 24px;
  position: relative;
  overflow: hidden;
}

/* Inner top-edge highlight (liquid glass effect) */
.glass-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--glass-highlight), transparent);
}

.glass-card-sm {
  border-radius: 16px;
}

.glass-card-lg {
  border-radius: 28px;
}

/* Orange glow card variant */
.glass-card-orange {
  box-shadow: 0 4px 32px rgba(251, 146, 60, 0.15), 0 1px 0 rgba(255,255,255,0.12) inset;
}

/* Purple glow card variant */
.glass-card-purple {
  box-shadow: 0 4px 32px rgba(167, 139, 250, 0.15), 0 1px 0 rgba(255,255,255,0.12) inset;
}

/* Default subtle shadow */
.glass-card-default {
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2), 0 1px 0 rgba(255,255,255,0.1) inset;
}

/* Glass pill button */
.glass-btn {
  background: var(--glass-bg);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid var(--glass-border);
  border-radius: 100px;
  padding: 10px 20px;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-primary);
  transition: all 0.15s ease;
}

.glass-btn:active {
  transform: scale(0.96);
  opacity: 0.85;
}

/* Orange accent button */
.btn-orange {
  background: linear-gradient(135deg, var(--orange), var(--orange-dark));
  border: none;
  border-radius: 100px;
  padding: 12px 28px;
  font-size: 0.9rem;
  font-weight: 600;
  color: #fff;
  box-shadow: 0 4px 20px var(--orange-glow);
  transition: all 0.15s ease;
}

.btn-orange:active {
  transform: scale(0.96);
}

/* Purple accent button */
.btn-purple {
  background: linear-gradient(135deg, var(--purple), var(--purple-dark));
  border: none;
  border-radius: 100px;
  padding: 12px 28px;
  font-size: 0.9rem;
  font-weight: 600;
  color: #fff;
  box-shadow: 0 4px 20px var(--purple-glow);
  transition: all 0.15s ease;
}

.btn-purple:active {
  transform: scale(0.96);
}

/* Glass input */
.glass-input {
  background: rgba(255, 248, 240, 0.08);
  border: 1px solid var(--glass-border);
  border-radius: 12px;
  padding: 12px 16px;
  color: var(--text-primary);
  font-size: 1rem;
  width: 100%;
  outline: none;
  transition: border-color 0.15s ease;
}

.glass-input::placeholder {
  color: var(--text-muted);
}

.glass-input:focus {
  border-color: var(--purple);
  box-shadow: 0 0 0 3px rgba(167, 139, 250, 0.15);
}

/* Glass input label */
.input-label {
  display: block;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text-secondary);
  margin-bottom: 6px;
}
```

- [ ] **Step 3: Verify dev server starts**

```bash
cd /Users/karina/Documents/tracking-app && npm run dev
```

Expected: Server running at `http://localhost:5173`. Open in browser — should show dark purple/cream background. Kill with Ctrl+C.

- [ ] **Step 4: Commit**

```bash
git add src/styles/
git commit -m "feat: add CSS design system with glassmorphism utilities"
```

---

## Task 3: Storage Module (TDD)

**Files:**
- Create: `src/storage.js`
- Create: `src/__tests__/storage.test.js`

- [ ] **Step 1: Write failing tests — src/__tests__/storage.test.js**

```js
import { describe, test, expect, beforeEach } from 'vitest'
import {
  getSettings, saveSettings,
  getMeals, getMealsByDate, addMeal, deleteMeal,
  getWeights, addWeight, updateTodayWeight,
  getSleep, getSleepByDate, addSleep,
} from '../storage.js'

describe('settings', () => {
  test('getSettings returns defaults when nothing stored', () => {
    const s = getSettings()
    expect(s.calorieGoal).toBe(1400)
    expect(s.proteinGoal).toBe(90)
    expect(s.weightUnit).toBe('kg')
    expect(s.name).toBe('')
  })

  test('saveSettings persists and getSettings retrieves', () => {
    saveSettings({ calorieGoal: 1600, proteinGoal: 120, weightUnit: 'lbs', name: 'Karina' })
    const s = getSettings()
    expect(s.calorieGoal).toBe(1600)
    expect(s.name).toBe('Karina')
  })
})

describe('meals', () => {
  test('getMeals returns empty array when nothing stored', () => {
    expect(getMeals()).toEqual([])
  })

  test('addMeal adds a meal with generated id', () => {
    addMeal({ date: '2026-04-21', name: 'Oats', calories: 300, protein: 10, time: '08:00' })
    const meals = getMeals()
    expect(meals).toHaveLength(1)
    expect(meals[0].name).toBe('Oats')
    expect(meals[0].id).toBeDefined()
  })

  test('getMealsByDate returns only meals for that date', () => {
    addMeal({ date: '2026-04-21', name: 'Oats', calories: 300, protein: 10, time: '08:00' })
    addMeal({ date: '2026-04-20', name: 'Eggs', calories: 200, protein: 15, time: '09:00' })
    const meals = getMealsByDate('2026-04-21')
    expect(meals).toHaveLength(1)
    expect(meals[0].name).toBe('Oats')
  })

  test('deleteMeal removes the meal with given id', () => {
    addMeal({ date: '2026-04-21', name: 'Oats', calories: 300, protein: 10, time: '08:00' })
    const id = getMeals()[0].id
    deleteMeal(id)
    expect(getMeals()).toHaveLength(0)
  })
})

describe('weights', () => {
  test('getWeights returns empty array when nothing stored', () => {
    expect(getWeights()).toEqual([])
  })

  test('addWeight adds an entry with generated id', () => {
    addWeight({ date: '2026-04-21', value: 68.5 })
    const weights = getWeights()
    expect(weights).toHaveLength(1)
    expect(weights[0].value).toBe(68.5)
    expect(weights[0].id).toBeDefined()
  })

  test('updateTodayWeight replaces existing entry for same date', () => {
    addWeight({ date: '2026-04-21', value: 68.5 })
    updateTodayWeight('2026-04-21', 69.0)
    const weights = getWeights()
    expect(weights).toHaveLength(1)
    expect(weights[0].value).toBe(69.0)
  })

  test('updateTodayWeight adds new entry if none exists for that date', () => {
    updateTodayWeight('2026-04-21', 68.5)
    expect(getWeights()).toHaveLength(1)
  })
})

describe('sleep', () => {
  test('getSleep returns empty array when nothing stored', () => {
    expect(getSleep()).toEqual([])
  })

  test('addSleep adds entry with generated id', () => {
    addSleep({ date: '2026-04-21', bedtime: '23:00', waketime: '07:00', hours: 8 })
    const entries = getSleep()
    expect(entries).toHaveLength(1)
    expect(entries[0].hours).toBe(8)
    expect(entries[0].id).toBeDefined()
  })

  test('getSleepByDate returns entry for that date', () => {
    addSleep({ date: '2026-04-21', bedtime: '23:00', waketime: '07:00', hours: 8 })
    addSleep({ date: '2026-04-20', bedtime: '22:00', waketime: '06:30', hours: 8.5 })
    const entry = getSleepByDate('2026-04-21')
    expect(entry).not.toBeNull()
    expect(entry.bedtime).toBe('23:00')
  })
})
```

- [ ] **Step 2: Run tests — verify they all fail**

```bash
cd /Users/karina/Documents/tracking-app && npm test -- src/__tests__/storage.test.js
```

Expected: All tests fail with `Cannot find module '../storage.js'`.

- [ ] **Step 3: Implement src/storage.js**

```js
const KEYS = {
  MEALS: 'meals',
  WEIGHTS: 'weights',
  SLEEP: 'sleep',
  SETTINGS: 'settings',
}

function uid() {
  return crypto.randomUUID()
}

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? null
  } catch {
    return null
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

// Settings
export function getSettings() {
  return read(KEYS.SETTINGS) ?? {
    calorieGoal: 1400,
    proteinGoal: 90,
    weightUnit: 'kg',
    name: '',
  }
}

export function saveSettings(settings) {
  write(KEYS.SETTINGS, settings)
}

// Meals
export function getMeals() {
  return read(KEYS.MEALS) ?? []
}

export function getMealsByDate(date) {
  return getMeals().filter(m => m.date === date)
}

export function addMeal(meal) {
  const meals = getMeals()
  meals.push({ ...meal, id: uid() })
  write(KEYS.MEALS, meals)
}

export function deleteMeal(id) {
  write(KEYS.MEALS, getMeals().filter(m => m.id !== id))
}

// Weights
export function getWeights() {
  return read(KEYS.WEIGHTS) ?? []
}

export function addWeight(entry) {
  const weights = getWeights()
  weights.push({ ...entry, id: uid() })
  write(KEYS.WEIGHTS, weights)
}

export function updateTodayWeight(date, value) {
  const weights = getWeights()
  const idx = weights.findIndex(w => w.date === date)
  if (idx >= 0) {
    weights[idx].value = value
    write(KEYS.WEIGHTS, weights)
  } else {
    addWeight({ date, value })
  }
}

// Sleep
export function getSleep() {
  return read(KEYS.SLEEP) ?? []
}

export function getSleepByDate(date) {
  return getSleep().find(s => s.date === date) ?? null
}

export function addSleep(entry) {
  const sleep = getSleep()
  // Replace existing entry for same date
  const idx = sleep.findIndex(s => s.date === entry.date)
  if (idx >= 0) {
    sleep[idx] = { ...entry, id: sleep[idx].id }
  } else {
    sleep.push({ ...entry, id: uid() })
  }
  write(KEYS.SLEEP, sleep)
}
```

- [ ] **Step 4: Run tests — verify they all pass**

```bash
npm test -- src/__tests__/storage.test.js
```

Expected: All 12 tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/storage.js src/__tests__/storage.test.js src/__tests__/setup.js
git commit -m "feat: add storage module with full test coverage"
```

---

## Task 4: Sleep Hours Utility (TDD)

**Files:**
- Create: `src/utils/sleep.js`
- Create: `src/__tests__/sleep.test.js`

- [ ] **Step 1: Write failing tests — src/__tests__/sleep.test.js**

```js
import { describe, test, expect } from 'vitest'
import { calcSleepHours, formatHours } from '../utils/sleep.js'

describe('calcSleepHours', () => {
  test('handles same-day sleep (no midnight crossover)', () => {
    expect(calcSleepHours('14:00', '15:30')).toBeCloseTo(1.5)
  })

  test('handles midnight crossover', () => {
    expect(calcSleepHours('23:30', '07:15')).toBeCloseTo(7.75)
  })

  test('handles exactly midnight as bedtime', () => {
    expect(calcSleepHours('00:00', '08:00')).toBe(8)
  })

  test('handles standard overnight sleep', () => {
    expect(calcSleepHours('22:00', '06:00')).toBe(8)
  })

  test('handles late night bedtime, early wake', () => {
    expect(calcSleepHours('01:00', '05:00')).toBe(4)
  })
})

describe('formatHours', () => {
  test('formats 7.5 as "7h 30m"', () => {
    expect(formatHours(7.5)).toBe('7h 30m')
  })

  test('formats 8 as "8h 0m"', () => {
    expect(formatHours(8)).toBe('8h 0m')
  })

  test('formats 0.75 as "0h 45m"', () => {
    expect(formatHours(0.75)).toBe('0h 45m')
  })
})
```

- [ ] **Step 2: Run tests — verify they fail**

```bash
npm test -- src/__tests__/sleep.test.js
```

Expected: All fail with `Cannot find module '../utils/sleep.js'`.

- [ ] **Step 3: Implement src/utils/sleep.js**

```js
/**
 * Calculate sleep hours from bedtime and waketime strings ("HH:MM").
 * Handles midnight crossover: if waketime <= bedtime, adds 24 hours to waketime.
 */
export function calcSleepHours(bedtime, waketime) {
  const [bh, bm] = bedtime.split(':').map(Number)
  const [wh, wm] = waketime.split(':').map(Number)
  let bedMinutes = bh * 60 + bm
  let wakeMinutes = wh * 60 + wm
  if (wakeMinutes <= bedMinutes) {
    wakeMinutes += 24 * 60
  }
  return (wakeMinutes - bedMinutes) / 60
}

/**
 * Format decimal hours to "Xh Ym" string.
 */
export function formatHours(hours) {
  const h = Math.floor(hours)
  const m = Math.round((hours - h) * 60)
  return `${h}h ${m}m`
}
```

- [ ] **Step 4: Run tests — verify they pass**

```bash
npm test -- src/__tests__/sleep.test.js
```

Expected: All 8 tests pass.

- [ ] **Step 5: Run full test suite**

```bash
npm test
```

Expected: All 20 tests pass.

- [ ] **Step 6: Commit**

```bash
git add src/utils/sleep.js src/__tests__/sleep.test.js
git commit -m "feat: add sleep hours calculation utility with tests"
```

---

## Task 5: App Shell + Router + BottomNav

**Files:**
- Create: `src/App.jsx`
- Create: `src/components/BottomNav.jsx`
- Create: `src/pages/Today.jsx` (stub)
- Create: `src/pages/Meals.jsx` (stub)
- Create: `src/pages/Weight.jsx` (stub)
- Create: `src/pages/Sleep.jsx` (stub)
- Create: `src/pages/History.jsx` (stub)

- [ ] **Step 1: Create page stubs**

`src/pages/Today.jsx`:
```jsx
export default function Today() {
  return <div className="page-scroll"><h1 style={{color:'var(--text-primary)',padding:'24px 0'}}>Today</h1></div>
}
```

`src/pages/Meals.jsx`:
```jsx
export default function Meals() {
  return <div className="page-scroll"><h1 style={{color:'var(--text-primary)',padding:'24px 0'}}>Meals</h1></div>
}
```

`src/pages/Weight.jsx`:
```jsx
export default function Weight() {
  return <div className="page-scroll"><h1 style={{color:'var(--text-primary)',padding:'24px 0'}}>Weight</h1></div>
}
```

`src/pages/Sleep.jsx`:
```jsx
export default function Sleep() {
  return <div className="page-scroll"><h1 style={{color:'var(--text-primary)',padding:'24px 0'}}>Sleep</h1></div>
}
```

`src/pages/History.jsx`:
```jsx
export default function History() {
  return <div className="page-scroll"><h1 style={{color:'var(--text-primary)',padding:'24px 0'}}>History</h1></div>
}
```

- [ ] **Step 2: Create src/components/BottomNav.jsx**

```jsx
import { NavLink } from 'react-router-dom'
import './BottomNav.css'

const tabs = [
  { to: '/',        icon: HomeIcon,    label: 'Today'   },
  { to: '/meals',   icon: ForkIcon,    label: 'Meals'   },
  { to: '/weight',  icon: ScaleIcon,   label: 'Weight'  },
  { to: '/sleep',   icon: MoonIcon,    label: 'Sleep'   },
  { to: '/history', icon: ClockIcon,   label: 'History' },
]

export default function BottomNav() {
  return (
    <nav className="bottom-nav glass-card">
      {tabs.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) => `nav-tab${isActive ? ' nav-tab--active' : ''}`}
        >
          <Icon />
          <span className="nav-label">{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

function HomeIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
      <polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  )
}

function ForkIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/>
      <path d="M7 2v20"/>
      <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/>
    </svg>
  )
}

function ScaleIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>
      <path d="M19 3v4"/>
      <path d="M21 5h-4"/>
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <polyline points="12 6 12 12 16 14"/>
    </svg>
  )
}
```

- [ ] **Step 3: Create src/components/BottomNav.css**

```css
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: calc(100% - 32px);
  max-width: 398px;
  height: var(--nav-height);
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding: 0 8px;
  padding-bottom: var(--safe-bottom);
  border-radius: 28px 28px 0 0;
  z-index: 100;
  border-bottom: none;
}

.nav-tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding: 8px 12px;
  border-radius: 16px;
  color: var(--text-muted);
  text-decoration: none;
  transition: color 0.2s ease;
  position: relative;
}

.nav-tab--active {
  color: var(--text-primary);
}

.nav-tab--active::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 50%;
  transform: translateX(-50%);
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: radial-gradient(circle, var(--purple), transparent);
  box-shadow: 0 0 8px var(--purple);
}

.nav-label {
  font-size: 0.6rem;
  font-weight: 600;
  letter-spacing: 0.04em;
}
```

- [ ] **Step 4: Create src/App.jsx**

```jsx
import { HashRouter, Routes, Route } from 'react-router-dom'
import BottomNav from './components/BottomNav.jsx'
import Today from './pages/Today.jsx'
import Meals from './pages/Meals.jsx'
import Weight from './pages/Weight.jsx'
import Sleep from './pages/Sleep.jsx'
import History from './pages/History.jsx'

export default function App() {
  return (
    <HashRouter>
      <div className="app-bg" />
      <div className="app-shell">
        <Routes>
          <Route path="/"        element={<Today />} />
          <Route path="/meals"   element={<Meals />} />
          <Route path="/weight"  element={<Weight />} />
          <Route path="/sleep"   element={<Sleep />} />
          <Route path="/history" element={<History />} />
        </Routes>
        <BottomNav />
      </div>
    </HashRouter>
  )
}
```

- [ ] **Step 5: Verify in browser**

```bash
npm run dev
```

Open `http://localhost:5173`. Should see:
- Purple/cream frosted glass background
- Tab labels navigating between stub pages
- Glowing bottom nav bar
- No console errors

- [ ] **Step 6: Commit**

```bash
git add src/App.jsx src/components/BottomNav.jsx src/components/BottomNav.css src/pages/
git commit -m "feat: add app shell, router, and bottom navigation"
```

---

## Task 6: Shared Glass Components

**Files:**
- Create: `src/components/GlassCard.jsx`
- Create: `src/components/CalorieRing.jsx`
- Create: `src/components/ProteinBar.jsx`

- [ ] **Step 1: Create src/components/GlassCard.jsx**

```jsx
export default function GlassCard({ children, className = '', variant = 'default', style }) {
  return (
    <div
      className={`glass-card glass-card-${variant} ${className}`}
      style={style}
    >
      {children}
    </div>
  )
}
```

- [ ] **Step 2: Create src/components/CalorieRing.jsx**

```jsx
const RADIUS = 80
const STROKE = 12
const SIZE = 200
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export default function CalorieRing({ current, goal }) {
  const clamped = Math.min(current / goal, 1)
  const offset = CIRCUMFERENCE * (1 - clamped)
  const isOver = current > goal
  const strokeColor = isOver ? 'var(--red)' : 'var(--orange)'
  const glowColor = isOver ? 'var(--red-glow)' : 'var(--orange-glow)'
  const pct = Math.round((current / goal) * 100)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        style={{ filter: `drop-shadow(0 0 16px ${glowColor})` }}
      >
        {/* Track ring */}
        <circle
          cx={SIZE / 2} cy={SIZE / 2} r={RADIUS}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={STROKE}
        />
        {/* Progress ring */}
        <circle
          cx={SIZE / 2} cy={SIZE / 2} r={RADIUS}
          fill="none"
          stroke={strokeColor}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
          style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.4,0,0.2,1)' }}
        />
        {/* Center: current calories */}
        <text
          x={SIZE / 2} y={SIZE / 2 - 10}
          textAnchor="middle"
          fill="var(--text-primary)"
          fontSize="38"
          fontWeight="700"
          fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
        >
          {current}
        </text>
        <text
          x={SIZE / 2} y={SIZE / 2 + 14}
          textAnchor="middle"
          fill="var(--text-secondary)"
          fontSize="13"
          fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
        >
          / {goal} kcal
        </text>
        <text
          x={SIZE / 2} y={SIZE / 2 + 34}
          textAnchor="middle"
          fill={isOver ? 'var(--red)' : 'var(--text-muted)'}
          fontSize="11"
          fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
        >
          {isOver ? `+${current - goal} over` : `${goal - current} remaining`}
        </text>
      </svg>
      <span className="label">{pct}% of goal</span>
    </div>
  )
}
```

- [ ] **Step 3: Create src/components/ProteinBar.jsx**

```jsx
export default function ProteinBar({ current, goal }) {
  const pct = Math.min((current / goal) * 100, 100)
  const isOver = current >= goal

  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <span className="label">Protein</span>
        <span style={{ fontSize: '0.8rem', color: isOver ? 'var(--purple)' : 'var(--text-secondary)' }}>
          {current}g / {goal}g
        </span>
      </div>
      <div style={{
        height: 10,
        borderRadius: 100,
        background: 'rgba(255,255,255,0.08)',
        overflow: 'hidden',
        position: 'relative',
      }}>
        <div style={{
          height: '100%',
          width: `${pct}%`,
          borderRadius: 100,
          background: `linear-gradient(90deg, var(--purple-dark), var(--purple))`,
          boxShadow: isOver ? '0 0 16px var(--purple-glow)' : 'none',
          transition: 'width 0.6s cubic-bezier(0.4,0,0.2,1)',
        }} />
      </div>
      {isOver && (
        <p style={{ fontSize: '0.7rem', color: 'var(--purple)', marginTop: 4, textAlign: 'right' }}>
          Goal reached!
        </p>
      )}
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add src/components/GlassCard.jsx src/components/CalorieRing.jsx src/components/ProteinBar.jsx
git commit -m "feat: add GlassCard, CalorieRing, and ProteinBar components"
```

---

## Task 7: Today Page

**Files:**
- Modify: `src/pages/Today.jsx`
- Create: `src/pages/Today.css`

- [ ] **Step 1: Create src/pages/Today.css**

```css
.today-header {
  padding: 56px 0 20px;
}

.today-greeting {
  font-size: 0.8rem;
  color: var(--text-secondary);
  letter-spacing: 0.04em;
  margin-bottom: 2px;
}

.today-date {
  font-size: 1.6rem;
  font-weight: 700;
  color: var(--text-primary);
}

.today-ring-card {
  padding: 28px 20px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  margin-bottom: 16px;
}

.today-stats-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 12px;
}

.stat-card {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--text-primary);
}

.stat-icon {
  font-size: 1.1rem;
}
```

- [ ] **Step 2: Replace src/pages/Today.jsx with full implementation**

```jsx
import { useState, useEffect } from 'react'
import GlassCard from '../components/GlassCard.jsx'
import CalorieRing from '../components/CalorieRing.jsx'
import ProteinBar from '../components/ProteinBar.jsx'
import { getMealsByDate, getWeights, getSleepByDate, getSettings } from '../storage.js'
import { formatHours } from '../utils/sleep.js'
import './Today.css'

function todayDate() {
  return new Date().toISOString().slice(0, 10)
}

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function formatDate(iso) {
  return new Date(iso + 'T12:00:00').toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  })
}

export default function Today() {
  const [meals, setMeals] = useState([])
  const [sleep, setSleep] = useState(null)
  const [latestWeight, setLatestWeight] = useState(null)
  const [settings, setSettings] = useState(getSettings())
  const today = todayDate()

  useEffect(() => {
    function load() {
      setMeals(getMealsByDate(today))
      setSleep(getSleepByDate(today))
      const weights = getWeights()
      const sorted = [...weights].sort((a, b) => b.date.localeCompare(a.date))
      setLatestWeight(sorted[0] ?? null)
      setSettings(getSettings())
    }
    load()
    window.addEventListener('storage-updated', load)
    return () => window.removeEventListener('storage-updated', load)
  }, [today])

  const totalCalories = meals.reduce((s, m) => s + Number(m.calories), 0)
  const totalProtein = meals.reduce((s, m) => s + Number(m.protein), 0)

  return (
    <div className="page-scroll">
      <div className="today-header">
        <p className="today-greeting">{greeting()}{settings.name ? `, ${settings.name}` : ''}</p>
        <p className="today-date">{formatDate(today)}</p>
      </div>

      {/* Calorie ring + protein bar */}
      <GlassCard variant="orange" className="today-ring-card" style={{ marginBottom: 16 }}>
        <CalorieRing current={totalCalories} goal={settings.calorieGoal} />
        <div style={{ width: '100%', padding: '0 8px' }}>
          <ProteinBar current={totalProtein} goal={settings.proteinGoal} />
        </div>
      </GlassCard>

      {/* Sleep + Weight stat cards */}
      <div className="today-stats-row">
        <GlassCard variant="purple" className="stat-card">
          <span className="stat-icon">🌙</span>
          <span className="label">Last night</span>
          <span className="stat-value">
            {sleep ? formatHours(sleep.hours) : '—'}
          </span>
          {sleep && (
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              {sleep.bedtime} → {sleep.waketime}
            </span>
          )}
          {!sleep && (
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              Not logged
            </span>
          )}
        </GlassCard>

        <GlassCard variant="default" className="stat-card">
          <span className="stat-icon">⚖️</span>
          <span className="label">Weight</span>
          <span className="stat-value">
            {latestWeight ? `${latestWeight.value}` : '—'}
          </span>
          {latestWeight && (
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              {settings.weightUnit} · {latestWeight.date === today ? 'today' : latestWeight.date}
            </span>
          )}
          {!latestWeight && (
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              Not logged
            </span>
          )}
        </GlassCard>
      </div>

      {/* Today's meals preview */}
      <GlassCard variant="default" style={{ padding: '16px', marginBottom: 100 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span className="label">Today's meals</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            {meals.length} logged
          </span>
        </div>
        {meals.length === 0 && (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '12px 0' }}>
            No meals logged yet
          </p>
        )}
        {meals.slice(-3).map(m => (
          <div key={m.id} style={{
            display: 'flex', justifyContent: 'space-between',
            padding: '8px 0',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            fontSize: '0.85rem',
          }}>
            <span style={{ color: 'var(--text-primary)' }}>{m.name}</span>
            <span style={{ color: 'var(--text-secondary)' }}>{m.calories} kcal · {m.protein}g</span>
          </div>
        ))}
      </GlassCard>
    </div>
  )
}
```

- [ ] **Step 3: Verify in browser**

```bash
npm run dev
```

Open Today tab. Should see:
- Greeting with today's date
- Orange-glowing calorie ring showing 0 / 1400
- Purple protein bar showing 0 / 90g
- Sleep and weight cards showing "—"

- [ ] **Step 4: Commit**

```bash
git add src/pages/Today.jsx src/pages/Today.css
git commit -m "feat: implement Today dashboard page"
```

---

## Task 8: Meal Form + Quick-Add FAB

**Files:**
- Create: `src/components/MealForm.jsx`
- Create: `src/components/MealForm.css`
- Create: `src/components/QuickAddFab.jsx`
- Create: `src/components/QuickAddFab.css`

- [ ] **Step 1: Create src/components/MealForm.css**

```css
.meal-form-overlay {
  position: fixed;
  inset: 0;
  background: rgba(10, 5, 20, 0.6);
  backdrop-filter: blur(4px);
  z-index: 200;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.meal-form-sheet {
  width: 100%;
  max-width: 430px;
  padding: 24px 20px 32px;
  border-radius: 28px 28px 0 0;
  border-bottom: none;
}

.meal-form-handle {
  width: 40px;
  height: 4px;
  border-radius: 2px;
  background: rgba(255,255,255,0.2);
  margin: 0 auto 20px;
}

.meal-form-title {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 20px;
}

.meal-form-fields {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-bottom: 20px;
}

.meal-form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
```

- [ ] **Step 2: Create src/components/MealForm.jsx**

```jsx
import { useState } from 'react'
import { addMeal } from '../storage.js'
import './MealForm.css'

function now() {
  const d = new Date()
  return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`
}

function todayDate() {
  return new Date().toISOString().slice(0, 10)
}

export default function MealForm({ onClose, date }) {
  const [name, setName] = useState('')
  const [calories, setCalories] = useState('')
  const [protein, setProtein] = useState('')
  const [time, setTime] = useState(now())

  function handleSubmit(e) {
    e.preventDefault()
    if (!name || !calories) return
    addMeal({
      date: date ?? todayDate(),
      name: name.trim(),
      calories: Number(calories),
      protein: Number(protein) || 0,
      time,
    })
    window.dispatchEvent(new Event('storage-updated'))
    onClose()
  }

  return (
    <div className="meal-form-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="meal-form-sheet glass-card">
        <div className="meal-form-handle" />
        <p className="meal-form-title">Add Meal</p>
        <form onSubmit={handleSubmit}>
          <div className="meal-form-fields">
            <div>
              <label className="input-label">Meal name</label>
              <input
                className="glass-input"
                placeholder="e.g. Chicken & rice"
                value={name}
                onChange={e => setName(e.target.value)}
                autoFocus
                required
              />
            </div>
            <div className="meal-form-row">
              <div>
                <label className="input-label">Calories (kcal)</label>
                <input
                  className="glass-input"
                  type="number"
                  placeholder="0"
                  min="0"
                  value={calories}
                  onChange={e => setCalories(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="input-label">Protein (g)</label>
                <input
                  className="glass-input"
                  type="number"
                  placeholder="0"
                  min="0"
                  value={protein}
                  onChange={e => setProtein(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="input-label">Time</label>
              <input
                className="glass-input"
                type="time"
                value={time}
                onChange={e => setTime(e.target.value)}
              />
            </div>
          </div>
          <button type="submit" className="btn-orange" style={{ width: '100%', padding: '14px' }}>
            Add Meal
          </button>
        </form>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Create src/components/QuickAddFab.css**

```css
.fab-container {
  position: fixed;
  bottom: calc(var(--nav-height) + var(--safe-bottom) + 16px);
  right: calc(50% - 199px + 16px);
  z-index: 150;
  display: flex;
  flex-direction: column-reverse;
  align-items: flex-end;
  gap: 10px;
}

@media (max-width: 430px) {
  .fab-container {
    right: 16px;
  }
}

.fab-main {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--orange), var(--orange-dark));
  box-shadow: 0 4px 24px var(--orange-glow);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.4rem;
  color: white;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  border: none;
  cursor: pointer;
}

.fab-main--open {
  transform: rotate(45deg);
  box-shadow: 0 4px 32px var(--orange-glow);
}

.fab-options {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}

.fab-option {
  display: flex;
  align-items: center;
  gap: 10px;
  background: none;
  border: none;
  cursor: pointer;
  animation: fab-in 0.2s ease forwards;
}

.fab-option-label {
  background: rgba(20, 8, 40, 0.85);
  backdrop-filter: blur(12px);
  border: 1px solid var(--glass-border);
  border-radius: 100px;
  padding: 7px 14px;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
}

.fab-option-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  flex-shrink: 0;
}

@keyframes fab-in {
  from { opacity: 0; transform: translateY(8px) scale(0.9); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}
```

- [ ] **Step 4: Create src/components/QuickAddFab.jsx**

```jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './QuickAddFab.css'

export default function QuickAddFab({ onAddMeal }) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  const options = [
    {
      label: 'Add Meal',
      icon: '🍽️',
      color: 'var(--orange)',
      action: () => { setOpen(false); onAddMeal() },
    },
    {
      label: 'Log Weight',
      icon: '⚖️',
      color: 'var(--text-secondary)',
      action: () => { setOpen(false); navigate('/weight') },
    },
    {
      label: 'Log Sleep',
      icon: '🌙',
      color: 'var(--purple)',
      action: () => { setOpen(false); navigate('/sleep') },
    },
  ]

  return (
    <div className="fab-container">
      {open && (
        <div className="fab-options">
          {options.map(opt => (
            <button key={opt.label} className="fab-option" onClick={opt.action}>
              <span className="fab-option-label">{opt.label}</span>
              <span className="fab-option-icon glass-card" style={{ background: 'rgba(255,248,240,0.15)' }}>
                {opt.icon}
              </span>
            </button>
          ))}
        </div>
      )}
      <button
        className={`fab-main${open ? ' fab-main--open' : ''}`}
        onClick={() => setOpen(o => !o)}
        aria-label="Quick add"
      >
        +
      </button>
    </div>
  )
}
```

- [ ] **Step 5: Wire FAB into Today.jsx**

Replace the bottom of `Today.jsx` (the last `</div>` closing the page-scroll) with:

```jsx
// Add these imports at the top of Today.jsx:
import { useState } from 'react'   // already there — add MealForm and QuickAddFab
import MealForm from '../components/MealForm.jsx'
import QuickAddFab from '../components/QuickAddFab.jsx'

// Add state inside the Today component (after existing state):
const [showMealForm, setShowMealForm] = useState(false)

// Add before the closing return tag (after the last GlassCard):
{showMealForm && <MealForm onClose={() => setShowMealForm(false)} />}
<QuickAddFab onAddMeal={() => setShowMealForm(true)} />
```

The complete updated `Today.jsx` is:

```jsx
import { useState, useEffect } from 'react'
import GlassCard from '../components/GlassCard.jsx'
import CalorieRing from '../components/CalorieRing.jsx'
import ProteinBar from '../components/ProteinBar.jsx'
import MealForm from '../components/MealForm.jsx'
import QuickAddFab from '../components/QuickAddFab.jsx'
import { getMealsByDate, getWeights, getSleepByDate, getSettings } from '../storage.js'
import { formatHours } from '../utils/sleep.js'
import './Today.css'

function todayDate() {
  return new Date().toISOString().slice(0, 10)
}

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function formatDate(iso) {
  return new Date(iso + 'T12:00:00').toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  })
}

export default function Today() {
  const [meals, setMeals] = useState([])
  const [sleep, setSleep] = useState(null)
  const [latestWeight, setLatestWeight] = useState(null)
  const [settings, setSettings] = useState(getSettings())
  const [showMealForm, setShowMealForm] = useState(false)
  const today = todayDate()

  useEffect(() => {
    function load() {
      setMeals(getMealsByDate(today))
      setSleep(getSleepByDate(today))
      const weights = getWeights()
      const sorted = [...weights].sort((a, b) => b.date.localeCompare(a.date))
      setLatestWeight(sorted[0] ?? null)
      setSettings(getSettings())
    }
    load()
    window.addEventListener('storage-updated', load)
    return () => window.removeEventListener('storage-updated', load)
  }, [today])

  const totalCalories = meals.reduce((s, m) => s + Number(m.calories), 0)
  const totalProtein = meals.reduce((s, m) => s + Number(m.protein), 0)

  return (
    <div className="page-scroll">
      <div className="today-header">
        <p className="today-greeting">{greeting()}{settings.name ? `, ${settings.name}` : ''}</p>
        <p className="today-date">{formatDate(today)}</p>
      </div>

      <GlassCard variant="orange" className="today-ring-card" style={{ marginBottom: 16 }}>
        <CalorieRing current={totalCalories} goal={settings.calorieGoal} />
        <div style={{ width: '100%', padding: '0 8px' }}>
          <ProteinBar current={totalProtein} goal={settings.proteinGoal} />
        </div>
      </GlassCard>

      <div className="today-stats-row">
        <GlassCard variant="purple" className="stat-card">
          <span className="stat-icon">🌙</span>
          <span className="label">Last night</span>
          <span className="stat-value">{sleep ? formatHours(sleep.hours) : '—'}</span>
          {sleep
            ? <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{sleep.bedtime} → {sleep.waketime}</span>
            : <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Not logged</span>
          }
        </GlassCard>

        <GlassCard variant="default" className="stat-card">
          <span className="stat-icon">⚖️</span>
          <span className="label">Weight</span>
          <span className="stat-value">{latestWeight ? `${latestWeight.value}` : '—'}</span>
          {latestWeight
            ? <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{settings.weightUnit} · {latestWeight.date === today ? 'today' : latestWeight.date}</span>
            : <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Not logged</span>
          }
        </GlassCard>
      </div>

      <GlassCard variant="default" style={{ padding: '16px', marginBottom: 100 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span className="label">Today's meals</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{meals.length} logged</span>
        </div>
        {meals.length === 0 && (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '12px 0' }}>
            No meals logged yet
          </p>
        )}
        {meals.slice(-3).map(m => (
          <div key={m.id} style={{
            display: 'flex', justifyContent: 'space-between',
            padding: '8px 0', borderTop: '1px solid rgba(255,255,255,0.06)', fontSize: '0.85rem',
          }}>
            <span style={{ color: 'var(--text-primary)' }}>{m.name}</span>
            <span style={{ color: 'var(--text-secondary)' }}>{m.calories} kcal · {m.protein}g</span>
          </div>
        ))}
      </GlassCard>

      {showMealForm && <MealForm onClose={() => setShowMealForm(false)} />}
      <QuickAddFab onAddMeal={() => setShowMealForm(true)} />
    </div>
  )
}
```

- [ ] **Step 6: Verify in browser — add a meal**

Start dev server, go to Today tab, tap `+`, choose "Add Meal", fill in a meal. Calorie ring and protein bar should update.

- [ ] **Step 7: Commit**

```bash
git add src/components/MealForm.jsx src/components/MealForm.css src/components/QuickAddFab.jsx src/components/QuickAddFab.css src/pages/Today.jsx
git commit -m "feat: add MealForm bottom sheet, QuickAdd FAB, wire into Today"
```

---

## Task 9: Meals Page

**Files:**
- Modify: `src/pages/Meals.jsx`
- Create: `src/pages/Meals.css`

- [ ] **Step 1: Create src/pages/Meals.css**

```css
.meals-header {
  padding: 52px 0 16px;
}

.meals-title {
  font-size: 1.6rem;
  font-weight: 700;
  margin-bottom: 16px;
}

.day-strip {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  scrollbar-width: none;
  padding: 4px 0 8px;
  margin: 0 -16px;
  padding: 4px 16px 8px;
}

.day-strip::-webkit-scrollbar { display: none; }

.day-pill {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px 14px;
  border-radius: 100px;
  cursor: pointer;
  transition: all 0.15s ease;
  border: 1px solid transparent;
  background: rgba(255,255,255,0.06);
}

.day-pill--active {
  background: linear-gradient(135deg, var(--orange-dark), var(--orange));
  box-shadow: 0 4px 16px var(--orange-glow);
}

.day-pill-weekday {
  font-size: 0.65rem;
  font-weight: 600;
  color: var(--text-muted);
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.day-pill--active .day-pill-weekday {
  color: rgba(255,255,255,0.8);
}

.day-pill-num {
  font-size: 1rem;
  font-weight: 700;
  color: var(--text-secondary);
}

.day-pill--active .day-pill-num {
  color: white;
}

.meals-totals {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.totals-chip {
  padding: 8px 16px;
  border-radius: 100px;
  font-size: 0.8rem;
  font-weight: 600;
}

.meal-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  margin-bottom: 8px;
}

.meal-item-info {
  flex: 1;
}

.meal-item-name {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-primary);
}

.meal-item-meta {
  font-size: 0.75rem;
  color: var(--text-secondary);
  margin-top: 2px;
}

.meal-delete-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(239, 68, 68, 0.15);
  color: var(--red);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.9rem;
  flex-shrink: 0;
  transition: background 0.15s;
}

.meal-delete-btn:hover {
  background: rgba(239, 68, 68, 0.3);
}
```

- [ ] **Step 2: Replace src/pages/Meals.jsx**

```jsx
import { useState, useEffect } from 'react'
import GlassCard from '../components/GlassCard.jsx'
import MealForm from '../components/MealForm.jsx'
import { getMealsByDate, deleteMeal, getSettings } from '../storage.js'
import './Meals.css'

function getLast14Days() {
  const days = []
  for (let i = 13; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    days.push(d.toISOString().slice(0, 10))
  }
  return days
}

function formatDayLabel(iso) {
  const d = new Date(iso + 'T12:00:00')
  return {
    weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
    day: d.getDate(),
  }
}

export default function Meals() {
  const today = new Date().toISOString().slice(0, 10)
  const [selectedDate, setSelectedDate] = useState(today)
  const [meals, setMeals] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [settings, setSettings] = useState(getSettings())
  const days = getLast14Days()

  useEffect(() => {
    function load() {
      setMeals(getMealsByDate(selectedDate))
      setSettings(getSettings())
    }
    load()
    window.addEventListener('storage-updated', load)
    return () => window.removeEventListener('storage-updated', load)
  }, [selectedDate])

  function handleDelete(id) {
    deleteMeal(id)
    window.dispatchEvent(new Event('storage-updated'))
  }

  const totalCal = meals.reduce((s, m) => s + Number(m.calories), 0)
  const totalProt = meals.reduce((s, m) => s + Number(m.protein), 0)
  const calOver = totalCal > settings.calorieGoal

  return (
    <div className="page-scroll">
      <div className="meals-header">
        <p className="meals-title">Meals</p>

        {/* Day strip */}
        <div className="day-strip">
          {days.map(d => {
            const { weekday, day } = formatDayLabel(d)
            return (
              <button
                key={d}
                className={`day-pill${d === selectedDate ? ' day-pill--active' : ''}`}
                onClick={() => setSelectedDate(d)}
              >
                <span className="day-pill-weekday">{weekday}</span>
                <span className="day-pill-num">{day}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Totals chips */}
      <div className="meals-totals">
        <GlassCard className="totals-chip" style={{
          color: calOver ? 'var(--red)' : 'var(--orange)',
          boxShadow: `0 0 12px ${calOver ? 'var(--red-glow)' : 'var(--orange-glow)'}`,
        }}>
          {totalCal} / {settings.calorieGoal} kcal
        </GlassCard>
        <GlassCard className="totals-chip" style={{
          color: totalProt >= settings.proteinGoal ? 'var(--purple)' : 'var(--text-secondary)',
          boxShadow: totalProt >= settings.proteinGoal ? '0 0 12px var(--purple-glow)' : 'none',
        }}>
          {totalProt}g protein
        </GlassCard>
      </div>

      {/* Meal list */}
      {meals.length === 0 && (
        <GlassCard style={{ padding: '24px', textAlign: 'center', marginBottom: 12 }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No meals logged for this day</p>
        </GlassCard>
      )}
      {meals.map(m => (
        <GlassCard key={m.id} className="meal-item">
          <div className="meal-item-info">
            <p className="meal-item-name">{m.name}</p>
            <p className="meal-item-meta">{m.time} · {m.calories} kcal · {m.protein}g protein</p>
          </div>
          <button className="meal-delete-btn" onClick={() => handleDelete(m.id)} aria-label="Delete">
            ×
          </button>
        </GlassCard>
      ))}

      {/* Add meal button */}
      <button
        className="btn-orange"
        style={{ width: '100%', marginTop: 8, marginBottom: 100 }}
        onClick={() => setShowForm(true)}
      >
        + Add Meal
      </button>

      {showForm && <MealForm onClose={() => setShowForm(false)} date={selectedDate} />}
    </div>
  )
}
```

- [ ] **Step 3: Verify — navigate to Meals tab, add meals on different days**

Check that the day strip scrolls, selecting a different day shows its meals, and delete works.

- [ ] **Step 4: Commit**

```bash
git add src/pages/Meals.jsx src/pages/Meals.css
git commit -m "feat: implement Meals page with day strip and meal log"
```

---

## Task 10: Weight Page

**Files:**
- Modify: `src/pages/Weight.jsx`
- Create: `src/pages/Weight.css`

- [ ] **Step 1: Create src/pages/Weight.css**

```css
.weight-header {
  padding: 52px 0 20px;
}

.weight-title {
  font-size: 1.6rem;
  font-weight: 700;
  margin-bottom: 4px;
}

.weight-subtitle {
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.weight-chart-card {
  padding: 20px 16px;
  margin-bottom: 16px;
}

.weight-add-form {
  display: flex;
  gap: 10px;
  margin-bottom: 16px;
  align-items: flex-end;
}

.weight-add-form .glass-input {
  flex: 1;
}

.weight-log-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  margin-bottom: 8px;
}

.weight-log-date {
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.weight-log-value {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--text-primary);
}
```

- [ ] **Step 2: Replace src/pages/Weight.jsx**

```jsx
import { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import GlassCard from '../components/GlassCard.jsx'
import { getWeights, updateTodayWeight, getSettings } from '../storage.js'
import './Weight.css'

function todayDate() {
  return new Date().toISOString().slice(0, 10)
}

function formatChartDate(iso) {
  const d = new Date(iso + 'T12:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'rgba(20,8,40,0.9)', border: '1px solid rgba(255,255,255,0.15)',
      borderRadius: 12, padding: '8px 14px',
    }}>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.7rem' }}>{payload[0]?.payload?.fullDate}</p>
      <p style={{ color: 'var(--purple)', fontWeight: 700 }}>{payload[0]?.value} kg</p>
    </div>
  )
}

export default function Weight() {
  const [weights, setWeights] = useState([])
  const [inputVal, setInputVal] = useState('')
  const [settings, setSettings] = useState(getSettings())
  const today = todayDate()

  useEffect(() => {
    function load() {
      const w = getWeights().sort((a, b) => a.date.localeCompare(b.date))
      setWeights(w)
      setSettings(getSettings())
    }
    load()
    window.addEventListener('storage-updated', load)
    return () => window.removeEventListener('storage-updated', load)
  }, [])

  function handleAdd(e) {
    e.preventDefault()
    if (!inputVal) return
    updateTodayWeight(today, Number(inputVal))
    window.dispatchEvent(new Event('storage-updated'))
    setInputVal('')
  }

  const chartData = weights.slice(-30).map(w => ({
    date: formatChartDate(w.date),
    fullDate: w.date,
    value: w.value,
  }))

  const latest = weights.at(-1)
  const first = weights[0]
  const delta = latest && first && weights.length > 1
    ? (latest.value - first.value).toFixed(1)
    : null

  return (
    <div className="page-scroll">
      <div className="weight-header">
        <p className="weight-title">Weight</p>
        {latest && (
          <p className="weight-subtitle">
            Current: {latest.value} {settings.weightUnit}
            {delta !== null && (
              <span style={{ color: Number(delta) < 0 ? 'var(--purple)' : 'var(--orange)', marginLeft: 8 }}>
                {Number(delta) > 0 ? '+' : ''}{delta} {settings.weightUnit}
              </span>
            )}
          </p>
        )}
      </div>

      {/* Chart */}
      {chartData.length >= 2 ? (
        <GlassCard className="weight-chart-card" style={{ marginBottom: 16 }}>
          <p className="label" style={{ marginBottom: 16 }}>Last 30 days</p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis
                dataKey="date"
                tick={{ fill: 'rgba(253,248,240,0.4)', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fill: 'rgba(253,248,240,0.4)', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                domain={['dataMin - 1', 'dataMax + 1']}
                width={35}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="value"
                stroke="var(--purple)"
                strokeWidth={2.5}
                dot={{ fill: 'var(--purple)', r: 3, strokeWidth: 0 }}
                activeDot={{ r: 5, fill: 'var(--purple)', filter: 'drop-shadow(0 0 6px var(--purple-glow))' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>
      ) : (
        <GlassCard style={{ padding: 24, textAlign: 'center', marginBottom: 16 }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            Log at least 2 entries to see your chart
          </p>
        </GlassCard>
      )}

      {/* Add weight form */}
      <form className="weight-add-form" onSubmit={handleAdd}>
        <div style={{ flex: 1 }}>
          <label className="input-label">Today's weight ({settings.weightUnit})</label>
          <input
            className="glass-input"
            type="number"
            step="0.1"
            min="0"
            placeholder={`e.g. 68.5`}
            value={inputVal}
            onChange={e => setInputVal(e.target.value)}
          />
        </div>
        <button type="submit" className="btn-purple" style={{ padding: '12px 20px', whiteSpace: 'nowrap' }}>
          Log
        </button>
      </form>

      {/* Log list */}
      {[...weights].reverse().slice(0, 20).map(w => (
        <GlassCard key={w.id} className="weight-log-item">
          <span className="weight-log-date">{w.date}</span>
          <span className="weight-log-value">{w.value} <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{settings.weightUnit}</span></span>
        </GlassCard>
      ))}

      <div style={{ height: 100 }} />
    </div>
  )
}
```

- [ ] **Step 3: Verify — log 3+ weight entries, chart appears**

- [ ] **Step 4: Commit**

```bash
git add src/pages/Weight.jsx src/pages/Weight.css
git commit -m "feat: implement Weight page with Recharts line chart"
```

---

## Task 11: Sleep Page

**Files:**
- Modify: `src/pages/Sleep.jsx`
- Create: `src/pages/Sleep.css`

- [ ] **Step 1: Create src/pages/Sleep.css**

```css
.sleep-header {
  padding: 52px 0 20px;
}

.sleep-title {
  font-size: 1.6rem;
  font-weight: 700;
  margin-bottom: 4px;
}

.sleep-subtitle {
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.sleep-chart-card {
  padding: 20px 16px;
  margin-bottom: 16px;
}

.sleep-log-form {
  padding: 20px;
  margin-bottom: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.sleep-time-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.sleep-calc-preview {
  text-align: center;
  padding: 10px;
  background: rgba(167,139,250,0.1);
  border-radius: 12px;
  border: 1px solid rgba(167,139,250,0.2);
}

.sleep-calc-hours {
  font-size: 1.4rem;
  font-weight: 700;
  color: var(--purple);
}

.sleep-log-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  margin-bottom: 8px;
}
```

- [ ] **Step 2: Replace src/pages/Sleep.jsx**

```jsx
import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, Cell } from 'recharts'
import GlassCard from '../components/GlassCard.jsx'
import { getSleep, addSleep } from '../storage.js'
import { calcSleepHours, formatHours } from '../utils/sleep.js'
import './Sleep.css'

function todayDate() {
  return new Date().toISOString().slice(0, 10)
}

function getLast7Dates() {
  const dates = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    dates.push(d.toISOString().slice(0, 10))
  }
  return dates
}

function shortDay(iso) {
  return new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short' })
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'rgba(20,8,40,0.9)', border: '1px solid rgba(255,255,255,0.15)',
      borderRadius: 12, padding: '8px 14px',
    }}>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.7rem' }}>{payload[0]?.payload?.day}</p>
      <p style={{ color: 'var(--purple)', fontWeight: 700 }}>
        {payload[0]?.value ? formatHours(payload[0].value) : 'No data'}
      </p>
    </div>
  )
}

export default function Sleep() {
  const [entries, setEntries] = useState([])
  const [bedtime, setBedtime] = useState('23:00')
  const [waketime, setWaketime] = useState('07:00')
  const today = todayDate()

  useEffect(() => {
    function load() {
      setEntries(getSleep().sort((a, b) => b.date.localeCompare(a.date)))
    }
    load()
    window.addEventListener('storage-updated', load)
    return () => window.removeEventListener('storage-updated', load)
  }, [])

  const preview = bedtime && waketime ? calcSleepHours(bedtime, waketime) : null

  function handleLog(e) {
    e.preventDefault()
    if (!bedtime || !waketime) return
    const hours = calcSleepHours(bedtime, waketime)
    addSleep({ date: today, bedtime, waketime, hours })
    window.dispatchEvent(new Event('storage-updated'))
  }

  const last7 = getLast7Dates()
  const entriesByDate = Object.fromEntries(entries.map(e => [e.date, e]))
  const chartData = last7.map(d => ({
    day: shortDay(d),
    date: d,
    hours: entriesByDate[d]?.hours ?? 0,
  }))

  const avgHours = entries.length
    ? entries.slice(0, 7).reduce((s, e) => s + e.hours, 0) / Math.min(entries.length, 7)
    : 0

  return (
    <div className="page-scroll">
      <div className="sleep-header">
        <p className="sleep-title">Sleep</p>
        {entries.length > 0 && (
          <p className="sleep-subtitle">7-day avg: {formatHours(avgHours)}</p>
        )}
      </div>

      {/* Bar chart */}
      <GlassCard className="sleep-chart-card" style={{ marginBottom: 16 }}>
        <p className="label" style={{ marginBottom: 16 }}>Last 7 nights</p>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={chartData} barSize={28}>
            <XAxis
              dataKey="day"
              tick={{ fill: 'rgba(253,248,240,0.4)', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={[0, 12]}
              tick={{ fill: 'rgba(253,248,240,0.4)', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              width={28}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
            <ReferenceLine y={8} stroke="rgba(251,146,60,0.5)" strokeDasharray="4 4" />
            <Bar dataKey="hours" radius={[6, 6, 0, 0]}>
              {chartData.map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.hours >= 8 ? 'var(--purple)' : entry.hours >= 6 ? 'var(--purple-dark)' : 'rgba(167,139,250,0.3)'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textAlign: 'right', marginTop: 4 }}>
          — 8h target
        </p>
      </GlassCard>

      {/* Log form */}
      <GlassCard className="sleep-log-form" style={{ marginBottom: 16 }}>
        <p style={{ fontWeight: 700, fontSize: '0.95rem' }}>Log last night</p>
        <form onSubmit={handleLog}>
          <div className="sleep-time-row" style={{ marginBottom: 12 }}>
            <div>
              <label className="input-label">Bedtime</label>
              <input
                className="glass-input"
                type="time"
                value={bedtime}
                onChange={e => setBedtime(e.target.value)}
              />
            </div>
            <div>
              <label className="input-label">Wake time</label>
              <input
                className="glass-input"
                type="time"
                value={waketime}
                onChange={e => setWaketime(e.target.value)}
              />
            </div>
          </div>

          {preview !== null && (
            <div className="sleep-calc-preview" style={{ marginBottom: 14 }}>
              <p className="label" style={{ marginBottom: 2 }}>Total sleep</p>
              <p className="sleep-calc-hours">{formatHours(preview)}</p>
            </div>
          )}

          <button type="submit" className="btn-purple" style={{ width: '100%', padding: 14 }}>
            Save Sleep
          </button>
        </form>
      </GlassCard>

      {/* Recent entries */}
      {entries.slice(0, 10).map(e => (
        <GlassCard key={e.id} className="sleep-log-item">
          <div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{e.date}</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{e.bedtime} → {e.waketime}</p>
          </div>
          <span style={{
            fontSize: '1rem', fontWeight: 700,
            color: e.hours >= 7 ? 'var(--purple)' : 'var(--text-secondary)',
          }}>
            {formatHours(e.hours)}
          </span>
        </GlassCard>
      ))}

      <div style={{ height: 100 }} />
    </div>
  )
}
```

- [ ] **Step 3: Verify — log a sleep entry, bar chart updates**

- [ ] **Step 4: Commit**

```bash
git add src/pages/Sleep.jsx src/pages/Sleep.css
git commit -m "feat: implement Sleep page with bar chart and log form"
```

---

## Task 12: History Page

**Files:**
- Modify: `src/pages/History.jsx`
- Create: `src/pages/History.css`

- [ ] **Step 1: Create src/pages/History.css**

```css
.history-header {
  padding: 52px 0 20px;
}

.history-title {
  font-size: 1.6rem;
  font-weight: 700;
}

.history-day {
  margin-bottom: 8px;
  overflow: hidden;
  transition: all 0.2s ease;
}

.history-day-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  cursor: pointer;
  width: 100%;
  text-align: left;
}

.history-day-date {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-primary);
  min-width: 80px;
}

.history-day-stats {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  flex: 1;
  justify-content: flex-end;
}

.history-badge {
  padding: 3px 10px;
  border-radius: 100px;
  font-size: 0.7rem;
  font-weight: 600;
}

.history-meals-list {
  padding: 0 16px 14px;
  border-top: 1px solid rgba(255,255,255,0.06);
  margin-top: 2px;
}

.history-meal-row {
  display: flex;
  justify-content: space-between;
  padding: 6px 0;
  font-size: 0.8rem;
  color: var(--text-secondary);
  border-bottom: 1px solid rgba(255,255,255,0.04);
}
```

- [ ] **Step 2: Replace src/pages/History.jsx**

```jsx
import { useState, useEffect } from 'react'
import GlassCard from '../components/GlassCard.jsx'
import { getMeals, getWeights, getSleep, getSettings } from '../storage.js'
import { formatHours } from '../utils/sleep.js'
import './History.css'

function getLast30Days() {
  const days = []
  for (let i = 0; i < 30; i++) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    days.push(d.toISOString().slice(0, 10))
  }
  return days
}

function formatDayHeader(iso) {
  const d = new Date(iso + 'T12:00:00')
  const today = new Date().toISOString().slice(0, 10)
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
  if (iso === today) return 'Today'
  if (iso === yesterday) return 'Yesterday'
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function History() {
  const [allMeals, setAllMeals] = useState([])
  const [allWeights, setAllWeights] = useState([])
  const [allSleep, setAllSleep] = useState([])
  const [settings, setSettings] = useState(getSettings())
  const [expanded, setExpanded] = useState(null)
  const days = getLast30Days()

  useEffect(() => {
    function load() {
      setAllMeals(getMeals())
      setAllWeights(getWeights())
      setAllSleep(getSleep())
      setSettings(getSettings())
    }
    load()
    window.addEventListener('storage-updated', load)
    return () => window.removeEventListener('storage-updated', load)
  }, [])

  const weightsByDate = Object.fromEntries(allWeights.map(w => [w.date, w]))
  const sleepByDate = Object.fromEntries(allSleep.map(s => [s.date, s]))

  // Only show days that have at least some data
  const activeDays = days.filter(d => {
    const meals = allMeals.filter(m => m.date === d)
    return meals.length > 0 || weightsByDate[d] || sleepByDate[d]
  })

  return (
    <div className="page-scroll">
      <div className="history-header">
        <p className="history-title">History</p>
      </div>

      {activeDays.length === 0 && (
        <GlassCard style={{ padding: 24, textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            No history yet — start logging meals, weight, or sleep
          </p>
        </GlassCard>
      )}

      {activeDays.map(d => {
        const meals = allMeals.filter(m => m.date === d)
        const totalCal = meals.reduce((s, m) => s + Number(m.calories), 0)
        const totalProt = meals.reduce((s, m) => s + Number(m.protein), 0)
        const weight = weightsByDate[d]
        const sleep = sleepByDate[d]
        const calOk = totalCal > 0 && totalCal <= settings.calorieGoal
        const calOver = totalCal > settings.calorieGoal
        const protOk = totalProt >= settings.proteinGoal
        const isOpen = expanded === d

        return (
          <GlassCard key={d} className="history-day">
            <button
              className="history-day-header"
              onClick={() => setExpanded(isOpen ? null : d)}
            >
              <span className="history-day-date">{formatDayHeader(d)}</span>
              <div className="history-day-stats">
                {totalCal > 0 && (
                  <span className="history-badge" style={{
                    background: calOver ? 'rgba(239,68,68,0.2)' : calOk ? 'rgba(251,146,60,0.2)' : 'rgba(255,255,255,0.08)',
                    color: calOver ? 'var(--red)' : 'var(--orange)',
                  }}>
                    {totalCal} kcal
                  </span>
                )}
                {totalProt > 0 && (
                  <span className="history-badge" style={{
                    background: protOk ? 'rgba(167,139,250,0.2)' : 'rgba(255,255,255,0.08)',
                    color: protOk ? 'var(--purple)' : 'var(--text-secondary)',
                  }}>
                    {totalProt}g
                  </span>
                )}
                {sleep && (
                  <span className="history-badge" style={{
                    background: 'rgba(167,139,250,0.12)', color: 'var(--text-secondary)',
                  }}>
                    🌙 {formatHours(sleep.hours)}
                  </span>
                )}
                {weight && (
                  <span className="history-badge" style={{
                    background: 'rgba(255,255,255,0.06)', color: 'var(--text-muted)',
                  }}>
                    {weight.value}{settings.weightUnit}
                  </span>
                )}
              </div>
            </button>

            {isOpen && meals.length > 0 && (
              <div className="history-meals-list">
                {meals.map(m => (
                  <div key={m.id} className="history-meal-row">
                    <span>{m.name}</span>
                    <span>{m.calories} kcal · {m.protein}g</span>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        )
      })}

      <div style={{ height: 100 }} />
    </div>
  )
}
```

- [ ] **Step 3: Verify — log data across multiple days, check history shows correct totals**

Tap a day row — meals should expand below.

- [ ] **Step 4: Commit**

```bash
git add src/pages/History.jsx src/pages/History.css
git commit -m "feat: implement History page with expandable daily rows"
```

---

## Task 13: Polish, Settings, and Vercel Deploy

**Files:**
- Create: `public/favicon.svg`
- Create: `src/pages/Settings.jsx` (minimal settings — name + weight unit)
- Modify: `src/App.jsx` (add settings route)
- Modify: `src/components/BottomNav.jsx` (no change — settings accessed from Today header)

- [ ] **Step 1: Create public/favicon.svg**

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <circle cx="16" cy="16" r="16" fill="#7C3AED"/>
  <text x="16" y="22" text-anchor="middle" font-size="18" fill="white">✦</text>
</svg>
```

- [ ] **Step 2: Create src/pages/Settings.jsx**

```jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import GlassCard from '../components/GlassCard.jsx'
import { getSettings, saveSettings } from '../storage.js'

export default function Settings() {
  const navigate = useNavigate()
  const [form, setForm] = useState(getSettings())

  function handleSave(e) {
    e.preventDefault()
    saveSettings({
      ...form,
      calorieGoal: Number(form.calorieGoal),
      proteinGoal: Number(form.proteinGoal),
    })
    window.dispatchEvent(new Event('storage-updated'))
    navigate(-1)
  }

  return (
    <div className="page-scroll">
      <div style={{ padding: '52px 0 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={() => navigate(-1)} style={{ color: 'var(--text-secondary)', fontSize: '1.2rem' }}>
          ←
        </button>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 700 }}>Settings</h1>
      </div>

      <form onSubmit={handleSave}>
        <GlassCard style={{ padding: 20, marginBottom: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label className="input-label">Your name</label>
            <input
              className="glass-input"
              placeholder="e.g. Karina"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            />
          </div>
          <div>
            <label className="input-label">Daily calorie goal (kcal)</label>
            <input
              className="glass-input"
              type="number"
              min="500"
              value={form.calorieGoal}
              onChange={e => setForm(f => ({ ...f, calorieGoal: e.target.value }))}
            />
          </div>
          <div>
            <label className="input-label">Daily protein goal (g)</label>
            <input
              className="glass-input"
              type="number"
              min="10"
              value={form.proteinGoal}
              onChange={e => setForm(f => ({ ...f, proteinGoal: e.target.value }))}
            />
          </div>
          <div>
            <label className="input-label">Weight unit</label>
            <select
              className="glass-input"
              value={form.weightUnit}
              onChange={e => setForm(f => ({ ...f, weightUnit: e.target.value }))}
            >
              <option value="kg">kg</option>
              <option value="lbs">lbs</option>
            </select>
          </div>
        </GlassCard>

        <button type="submit" className="btn-orange" style={{ width: '100%', padding: 14 }}>
          Save Settings
        </button>
      </form>
      <div style={{ height: 100 }} />
    </div>
  )
}
```

- [ ] **Step 3: Add settings gear icon to Today.jsx header and Settings route to App.jsx**

In `src/App.jsx`, add settings route:

```jsx
import { HashRouter, Routes, Route } from 'react-router-dom'
import BottomNav from './components/BottomNav.jsx'
import Today from './pages/Today.jsx'
import Meals from './pages/Meals.jsx'
import Weight from './pages/Weight.jsx'
import Sleep from './pages/Sleep.jsx'
import History from './pages/History.jsx'
import Settings from './pages/Settings.jsx'

export default function App() {
  return (
    <HashRouter>
      <div className="app-bg" />
      <div className="app-shell">
        <Routes>
          <Route path="/"         element={<Today />} />
          <Route path="/meals"    element={<Meals />} />
          <Route path="/weight"   element={<Weight />} />
          <Route path="/sleep"    element={<Sleep />} />
          <Route path="/history"  element={<History />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
        <BottomNav />
      </div>
    </HashRouter>
  )
}
```

In `src/pages/Today.jsx`, add a settings link in the header. Add this import and modify the header section:

```jsx
// Add to imports:
import { Link } from 'react-router-dom'

// Replace the today-header div:
<div className="today-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
  <div>
    <p className="today-greeting">{greeting()}{settings.name ? `, ${settings.name}` : ''}</p>
    <p className="today-date">{formatDate(today)}</p>
  </div>
  <Link to="/settings" style={{ color: 'var(--text-muted)', marginTop: 56, fontSize: '1.2rem', textDecoration: 'none' }}>
    ⚙️
  </Link>
</div>
```

- [ ] **Step 4: Run full test suite — all pass**

```bash
npm test
```

Expected: All 20 tests pass.

- [ ] **Step 5: Build for production**

```bash
npm run build
```

Expected: `dist/` folder created with no errors. Check output shows `index.html` + JS/CSS chunks.

- [ ] **Step 6: Preview production build locally**

```bash
npm run preview
```

Open `http://localhost:4173` on your phone browser (or resize desktop browser to mobile). Verify all 5 tabs work, data persists on refresh.

- [ ] **Step 7: Deploy to Vercel**

```bash
npx vercel --prod
```

Follow prompts: link to your account, project name `tracking-app`, output directory `dist`. After deploy, open the production URL on your iPhone and choose "Add to Home Screen".

- [ ] **Step 8: Final commit**

```bash
git add public/favicon.svg src/pages/Settings.jsx src/App.jsx src/pages/Today.jsx
git commit -m "feat: add Settings page, favicon, and Vercel deploy"
```

---

## Success Criteria Checklist

- [ ] Can log a meal in under 10 seconds
- [ ] Today screen shows accurate calorie/protein totals
- [ ] Weight chart renders after 2+ entries
- [ ] Sleep hours calculate correctly across midnight (23:30 → 07:15 = 7h 45m)
- [ ] History shows data from 7+ days ago
- [ ] App is usable on 375px wide screen
- [ ] No data loss on page refresh
- [ ] `npm run build` completes with no errors
- [ ] All 20 tests pass with `npm test`
