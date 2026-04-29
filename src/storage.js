const KEYS = {
  MEALS: 'meals',
  WEIGHTS: 'weights',
  SLEEP: 'sleep',
  SETTINGS: 'settings',
  WAIST: 'waist',
  HABITS: 'habits',
  STEPS: 'steps',
  WORKOUTS: 'workouts',
  WATER: 'water',
  WEEKLY_COMMITS: 'weekly_commits',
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
  return {
    calorieGoal: 1400,
    proteinGoal: 90,
    weightUnit: 'kg',
    name: '',
    identity: 'I am someone who takes care of her body',
    intentions: {},
    ...(read(KEYS.SETTINGS) ?? {}),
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

// Get most frequently logged meals (for quick-add suggestions)
export function getFrequentMeals(limit = 5) {
  const meals = getMeals()
  const counts = {}
  meals.forEach(m => {
    const key = m.name.toLowerCase().trim()
    if (!counts[key]) counts[key] = { ...m, count: 0 }
    counts[key].count++
  })
  return Object.values(counts)
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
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
  const idx = sleep.findIndex(s => s.date === entry.date)
  if (idx >= 0) {
    sleep[idx] = { ...entry, id: sleep[idx].id }
  } else {
    sleep.push({ ...entry, id: uid() })
  }
  write(KEYS.SLEEP, sleep)
}

// Waist circumference
export function getWaist() {
  return read(KEYS.WAIST) ?? []
}

export function addWaist(entry) {
  const waist = getWaist()
  const idx = waist.findIndex(w => w.date === entry.date)
  if (idx >= 0) {
    waist[idx].value = entry.value
  } else {
    waist.push({ ...entry, id: uid() })
  }
  write(KEYS.WAIST, waist)
}

// Habits — one record per day
// Shape: { date, vacuums, hipFlexors, water, creatine, noEatingLate }
export function getHabits() {
  return read(KEYS.HABITS) ?? []
}

export function getHabitsByDate(date) {
  return getHabits().find(h => h.date === date) ?? {
    date,
    vacuums: false,
    hipFlexors: false,
    water: false,
    creatine: false,
    noEatingLate: false,
  }
}

export function saveHabitsForDate(date, habits) {
  const all = getHabits()
  const idx = all.findIndex(h => h.date === date)
  if (idx >= 0) {
    all[idx] = { ...all[idx], ...habits, date }
  } else {
    all.push({ ...habits, date })
  }
  write(KEYS.HABITS, all)
}

// Streak: "never miss twice" rule — one grace day allowed, two consecutive misses breaks it
export function calculateStreak(habitKey, today) {
  const habitLog = getHabits()
  let streak = 0
  let consecMisses = 0
  const d = new Date(today + 'T12:00:00')

  for (let i = 0; i < 365; i++) {
    const dateStr = d.toISOString().slice(0, 10)
    const entry = habitLog.find(h => h.date === dateStr)
    const done = entry?.[habitKey] ?? false

    if (done) {
      streak++
      consecMisses = 0
    } else {
      consecMisses++
      if (consecMisses >= 2) break
    }

    d.setDate(d.getDate() - 1)
  }

  return streak
}

// Steps — one value per day
export function getSteps() {
  return read(KEYS.STEPS) ?? []
}

export function getStepsByDate(date) {
  return getSteps().find(s => s.date === date)?.value ?? 0
}

export function saveStepsForDate(date, value) {
  const all = getSteps()
  const idx = all.findIndex(s => s.date === date)
  if (idx >= 0) {
    all[idx].value = value
  } else {
    all.push({ date, value })
  }
  write(KEYS.STEPS, all)
}

// Workouts
export function getWorkouts() {
  return read(KEYS.WORKOUTS) ?? []
}

export function addWorkout(entry) {
  const workouts = getWorkouts()
  workouts.push({ ...entry, id: uid() })
  write(KEYS.WORKOUTS, workouts)
}

export function deleteWorkout(id) {
  write(KEYS.WORKOUTS, getWorkouts().filter(w => w.id !== id))
}

// Water — ml per day, target 3000ml
export function getWater() {
  return read(KEYS.WATER) ?? []
}

export function getWaterByDate(date) {
  return getWater().find(w => w.date === date)?.ml ?? 0
}

export function saveWaterForDate(date, ml) {
  const all = getWater()
  const idx = all.findIndex(w => w.date === date)
  if (idx >= 0) {
    all[idx].ml = Math.max(0, ml)
  } else {
    all.push({ date, ml: Math.max(0, ml) })
  }
  write(KEYS.WATER, all)
}

// Weekly intention commits
export function getWeeklyCommits() {
  return read(KEYS.WEEKLY_COMMITS) ?? []
}

export function getWeeklyCommitByStart(weekStart) {
  return getWeeklyCommits().find(c => c.weekStart === weekStart) ?? null
}

export function saveWeeklyCommit(entry) {
  const all = getWeeklyCommits()
  const idx = all.findIndex(c => c.weekStart === entry.weekStart)
  if (idx >= 0) {
    all[idx] = { ...all[idx], ...entry }
  } else {
    all.push(entry)
  }
  write(KEYS.WEEKLY_COMMITS, all)
}

// Week helpers
export function getWeekStart(date) {
  // Returns Monday of the week containing date
  const d = new Date(date + 'T12:00:00')
  const day = d.getDay() // 0=Sun, 1=Mon...
  const diff = (day === 0 ? -6 : 1 - day)
  d.setDate(d.getDate() + diff)
  return d.toISOString().slice(0, 10)
}

export function getWeekDates(weekStart) {
  const dates = []
  const d = new Date(weekStart + 'T12:00:00')
  for (let i = 0; i < 7; i++) {
    dates.push(d.toISOString().slice(0, 10))
    d.setDate(d.getDate() + 1)
  }
  return dates
}
