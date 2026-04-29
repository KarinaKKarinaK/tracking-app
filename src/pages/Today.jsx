import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import GlassCard from '../components/GlassCard.jsx'
import CalorieRing from '../components/CalorieRing.jsx'
import ProteinBar from '../components/ProteinBar.jsx'
import MealForm from '../components/MealForm.jsx'
import QuickAddFab from '../components/QuickAddFab.jsx'
import {
  getMealsByDate, getWeights, getSleepByDate, getSettings,
  getHabitsByDate, saveHabitsForDate,
  getStepsByDate, saveStepsForDate,
  getWaterByDate, saveWaterForDate,
} from '../storage.js'
import { formatHours } from '../utils/sleep.js'
import { MoonIcon, ScaleIcon } from '../components/Icons.jsx'
import './Today.css'

const HABITS = [
  { key: 'vacuums',     label: 'Vacuums' },
  { key: 'hipFlexors',  label: 'Hip flexors' },
  { key: 'water',       label: '3L water' },
  { key: 'creatine',    label: 'Creatine' },
  { key: 'noEatingLate', label: 'Stop at 7PM' },
]

const WATER_TARGET_ML = 3000

function todayDate() {
  return new Date().toISOString().slice(0, 10)
}

function greeting() {
  const h = new Date().getHours()
  if (h < 5)  return 'Still up?'
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function formatDate(iso) {
  return new Date(iso + 'T12:00:00').toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  })
}

function WaterWidget({ date, waterMl, onUpdate }) {
  const pct = Math.min(100, (waterMl / WATER_TARGET_ML) * 100)
  const glasses = Math.floor(waterMl / 250)

  function add(ml) {
    const next = Math.min(waterMl + ml, WATER_TARGET_ML + 500)
    saveWaterForDate(date, next)
    window.dispatchEvent(new Event('storage-updated'))
    onUpdate(next)
  }

  function reset() {
    saveWaterForDate(date, 0)
    window.dispatchEvent(new Event('storage-updated'))
    onUpdate(0)
  }

  return (
    <GlassCard className="water-card">
      <div className="water-header">
        <div>
          <span className="water-amount">{waterMl}</span>
          <span className="water-divider"> / </span>
          <span className="water-target">3,000 ml</span>
        </div>
        <span className="water-glasses">{glasses} glasses</span>
      </div>

      {/* Fill bar */}
      <div className="water-bar-track">
        <div
          className={`water-bar-fill ${pct >= 100 ? 'water-bar-fill--done' : ''}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Buttons */}
      <div className="water-btns">
        <button className="water-btn" onClick={() => add(250)}>+ 250 ml</button>
        <button className="water-btn water-btn--lg" onClick={() => add(500)}>+ 500 ml</button>
        {waterMl > 0 && (
          <button className="water-btn water-btn--ghost" onClick={reset}>Reset</button>
        )}
      </div>

      {pct >= 100 && (
        <p className="water-done-msg">Hydration goal hit. Your metabolism thanks you.</p>
      )}
    </GlassCard>
  )
}

function MorningRoutine({ date, habits, onToggle }) {
  const doneCount = HABITS.filter(h => habits[h.key]).length

  return (
    <GlassCard className="routine-card">
      <div className="routine-header">
        <span className="routine-title">Morning routine</span>
        <span className="routine-count">{doneCount}/{HABITS.length}</span>
      </div>
      <div className="routine-habits">
        {HABITS.map(h => (
          <button
            key={h.key}
            className={`routine-chip ${habits[h.key] ? 'routine-chip--done' : ''}`}
            onClick={() => onToggle(h.key)}
          >
            {habits[h.key] && (
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            )}
            {h.label}
          </button>
        ))}
      </div>
    </GlassCard>
  )
}

function StepsIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 5c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2z"/>
      <path d="M9 19c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2z"/>
      <path d="M14.7 8.4L12 11l-2 6"/>
      <path d="M9.3 15.6L12 13l2-6"/>
    </svg>
  )
}

export default function Today() {
  const [meals, setMeals] = useState([])
  const [sleep, setSleep] = useState(null)
  const [latestWeight, setLatestWeight] = useState(null)
  const [settings, setSettings] = useState(getSettings())
  const [showMealForm, setShowMealForm] = useState(false)
  const [habits, setHabits] = useState({})
  const [steps, setSteps] = useState(0)
  const [stepsInput, setStepsInput] = useState('')
  const [editingSteps, setEditingSteps] = useState(false)
  const [waterMl, setWaterMl] = useState(0)
  const today = todayDate()

  useEffect(() => {
    function load() {
      setMeals(getMealsByDate(today))
      setSleep(getSleepByDate(today))
      const weights = getWeights().sort((a, b) => b.date.localeCompare(a.date))
      setLatestWeight(weights[0] ?? null)
      setSettings(getSettings())
      setHabits(getHabitsByDate(today))
      setSteps(getStepsByDate(today))
      setWaterMl(getWaterByDate(today))
    }
    load()
    window.addEventListener('storage-updated', load)
    return () => window.removeEventListener('storage-updated', load)
  }, [today])

  function toggleHabit(key) {
    const next = { ...habits, [key]: !habits[key] }
    // If water habit is toggled on manually, sync water to target
    if (key === 'water' && next.water && waterMl < WATER_TARGET_ML) {
      saveWaterForDate(today, WATER_TARGET_ML)
      setWaterMl(WATER_TARGET_ML)
    }
    setHabits(next)
    saveHabitsForDate(today, next)
    window.dispatchEvent(new Event('storage-updated'))
  }

  function handleWaterUpdate(ml) {
    setWaterMl(ml)
    // Auto-check water habit when target is hit
    if (ml >= WATER_TARGET_ML && !habits.water) {
      const next = { ...habits, water: true }
      setHabits(next)
      saveHabitsForDate(today, next)
      window.dispatchEvent(new Event('storage-updated'))
    }
  }

  function handleStepsSave() {
    const val = parseInt(stepsInput, 10)
    if (!isNaN(val) && val >= 0) {
      saveStepsForDate(today, val)
      setSteps(val)
      window.dispatchEvent(new Event('storage-updated'))
    }
    setEditingSteps(false)
    setStepsInput('')
  }

  const totalCalories = meals.reduce((s, m) => s + Number(m.calories), 0)
  const totalProtein  = meals.reduce((s, m) => s + Number(m.protein), 0)

  // Bad day recovery: show if it's past 5pm and <3 habits done
  const hour = new Date().getHours()
  const doneHabits = HABITS.filter(h => habits[h.key]).length
  const showRecovery = hour >= 17 && doneHabits < 3

  return (
    <div className="page-scroll">
      {/* Header */}
      <div className="today-header">
        <div>
          <p className="today-greeting">
            {greeting()}{settings.name ? `, ${settings.name}` : ''}
          </p>
          <p className="today-date">{formatDate(today)}</p>
        </div>
        <Link to="/settings" className="today-settings-btn" aria-label="Settings">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
          </svg>
        </Link>
      </div>

      {/* Identity statement */}
      <div className="identity-banner">
        <span className="identity-text">"{settings.identity}"</span>
      </div>

      {/* Morning routine widget */}
      <MorningRoutine date={today} habits={habits} onToggle={toggleHabit} />

      {/* Calorie ring + protein bar */}
      <GlassCard variant="orange" className="today-ring-card">
        <CalorieRing current={totalCalories} goal={settings.calorieGoal} />
        <div style={{ width: '100%', padding: '0 4px' }}>
          <ProteinBar current={totalProtein} goal={settings.proteinGoal} />
        </div>
      </GlassCard>

      {/* Water tracker */}
      <WaterWidget date={today} waterMl={waterMl} onUpdate={handleWaterUpdate} />

      {/* Stat cards: Sleep, Steps, Weight */}
      <div className="today-stats-row today-stats-row--3">
        <GlassCard variant="purple" className="stat-card">
          <span className="stat-icon"><MoonIcon size={18} color="var(--purple)" /></span>
          <span className="label">Sleep</span>
          <span className="stat-value">
            {sleep ? formatHours(sleep.hours) : '—'}
          </span>
          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
            {sleep ? `${sleep.bedtime}→${sleep.waketime}` : 'Not logged'}
          </span>
        </GlassCard>

        <GlassCard className="stat-card">
          <span className="stat-icon"><StepsIcon /></span>
          <span className="label">Steps</span>
          {editingSteps ? (
            <div className="steps-edit">
              <input
                className="glass-input steps-input"
                type="number"
                inputMode="numeric"
                placeholder="0"
                value={stepsInput}
                onChange={e => setStepsInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleStepsSave()}
                autoFocus
              />
              <button className="btn-purple btn--xs" onClick={handleStepsSave}>Save</button>
            </div>
          ) : (
            <>
              <span className="stat-value" style={{ cursor: 'pointer' }} onClick={() => { setStepsInput(steps || ''); setEditingSteps(true) }}>
                {steps ? steps.toLocaleString() : '—'}
              </span>
              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', cursor: 'pointer' }} onClick={() => { setStepsInput(steps || ''); setEditingSteps(true) }}>
                {steps ? 'tap to edit' : 'Tap to log'}
              </span>
            </>
          )}
        </GlassCard>

        <GlassCard variant="default" className="stat-card">
          <span className="stat-icon"><ScaleIcon size={18} color="var(--text-secondary)" /></span>
          <span className="label">Weight</span>
          <span className="stat-value">
            {latestWeight ? latestWeight.value : '—'}
          </span>
          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
            {latestWeight
              ? `${settings.weightUnit} · ${latestWeight.date === today ? 'today' : latestWeight.date}`
              : 'Not logged'
            }
          </span>
        </GlassCard>
      </div>

      {/* Bad day recovery mode */}
      {showRecovery && (
        <GlassCard className="recovery-card">
          <p className="recovery-title">Recovery mode</p>
          <p className="recovery-body">
            Today's been tough — that's data, not a verdict. Your best streak didn't start on a perfect day.
            Pick one habit to finish the evening strong.
          </p>
        </GlassCard>
      )}

      {/* Today's meals preview */}
      <GlassCard variant="default" style={{ padding: '16px 16px 12px', marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span className="label">Today's meals</span>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
            {meals.length} logged
          </span>
        </div>
        {meals.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', textAlign: 'center', padding: '10px 0' }}>
            Tap + to log your first meal
          </p>
        ) : (
          meals.slice(-4).map(m => (
            <div key={m.id} style={{
              display: 'flex', justifyContent: 'space-between',
              padding: '9px 0',
              borderTop: '0.5px solid rgba(0,0,0,0.07)',
              fontSize: '0.84rem',
            }}>
              <span style={{ color: 'var(--text-primary)' }}>{m.name}</span>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>
                {m.calories} kcal · {m.protein}g
              </span>
            </div>
          ))
        )}
      </GlassCard>

      {showMealForm && <MealForm onClose={() => setShowMealForm(false)} date={today} />}
      <QuickAddFab onAddMeal={() => setShowMealForm(true)} />
    </div>
  )
}

