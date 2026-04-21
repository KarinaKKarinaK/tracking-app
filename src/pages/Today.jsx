import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import GlassCard from '../components/GlassCard.jsx'
import CalorieRing from '../components/CalorieRing.jsx'
import ProteinBar from '../components/ProteinBar.jsx'
import MealForm from '../components/MealForm.jsx'
import QuickAddFab from '../components/QuickAddFab.jsx'
import { getMealsByDate, getWeights, getSleepByDate, getSettings } from '../storage.js'
import { formatHours } from '../utils/sleep.js'
import { MoonIcon, ScaleIcon } from '../components/Icons.jsx'
import './Today.css'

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
      const weights = getWeights().sort((a, b) => b.date.localeCompare(a.date))
      setLatestWeight(weights[0] ?? null)
      setSettings(getSettings())
    }
    load()
    window.addEventListener('storage-updated', load)
    return () => window.removeEventListener('storage-updated', load)
  }, [today])

  const totalCalories = meals.reduce((s, m) => s + Number(m.calories), 0)
  const totalProtein  = meals.reduce((s, m) => s + Number(m.protein), 0)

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

      {/* Calorie ring + protein bar */}
      <GlassCard variant="orange" className="today-ring-card">
        <CalorieRing current={totalCalories} goal={settings.calorieGoal} />
        <div style={{ width: '100%', padding: '0 4px' }}>
          <ProteinBar current={totalProtein} goal={settings.proteinGoal} />
        </div>
      </GlassCard>

      {/* Sleep + Weight stat cards */}
      <div className="today-stats-row">
        <GlassCard variant="purple" className="stat-card">
          <span className="stat-icon"><MoonIcon size={18} color="var(--purple)" /></span>
          <span className="label">Last night</span>
          <span className="stat-value">
            {sleep ? formatHours(sleep.hours) : '—'}
          </span>
          <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
            {sleep ? `${sleep.bedtime} → ${sleep.waketime}` : 'Not logged'}
          </span>
        </GlassCard>

        <GlassCard variant="default" className="stat-card">
          <span className="stat-icon"><ScaleIcon size={18} color="var(--text-secondary)" /></span>
          <span className="label">Weight</span>
          <span className="stat-value">
            {latestWeight ? latestWeight.value : '—'}
          </span>
          <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
            {latestWeight
              ? `${settings.weightUnit} · ${latestWeight.date === today ? 'today' : latestWeight.date}`
              : 'Not logged'
            }
          </span>
        </GlassCard>
      </div>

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
              borderTop: '1px solid rgba(255,255,255,0.06)',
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
