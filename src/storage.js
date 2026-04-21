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
  const idx = sleep.findIndex(s => s.date === entry.date)
  if (idx >= 0) {
    sleep[idx] = { ...entry, id: sleep[idx].id }
  } else {
    sleep.push({ ...entry, id: uid() })
  }
  write(KEYS.SLEEP, sleep)
}
