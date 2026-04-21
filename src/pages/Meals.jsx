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

function shortDay(iso) {
  return new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short' })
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

  const totalCal  = meals.reduce((s, m) => s + Number(m.calories), 0)
  const totalProt = meals.reduce((s, m) => s + Number(m.protein), 0)
  const calOver   = totalCal > settings.calorieGoal
  const protOk    = totalProt >= settings.proteinGoal

  return (
    <div className="page-scroll">
      <div className="meals-header">
        <p className="meals-title">Meals</p>

        {/* Day strip */}
        <div className="day-strip">
          {days.map(d => {
            const active = d === selectedDate
            return (
              <button
                key={d}
                className={`day-pill${active ? ' day-pill--active' : ''}`}
                onClick={() => setSelectedDate(d)}
              >
                <span className="day-pill-weekday">{shortDay(d)}</span>
                <span className="day-pill-num">{new Date(d + 'T12:00:00').getDate()}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Totals */}
      <div className="meals-totals">
        <div className="totals-chip glass-card" style={{
          color: calOver ? 'var(--red)' : 'var(--orange)',
          boxShadow: `0 0 14px ${calOver ? 'var(--red-glow)' : 'var(--orange-glow)'}`,
        }}>
          {totalCal} / {settings.calorieGoal} kcal
        </div>
        <div className="totals-chip glass-card" style={{
          color: protOk ? 'var(--purple)' : 'var(--text-secondary)',
          boxShadow: protOk ? '0 0 14px var(--purple-glow)' : 'none',
        }}>
          {totalProt}g protein
        </div>
      </div>

      {/* Meal list */}
      {meals.length === 0 ? (
        <GlassCard style={{ padding: '22px', textAlign: 'center', marginBottom: 12 }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
            No meals logged for this day
          </p>
        </GlassCard>
      ) : (
        meals.map(m => (
          <GlassCard key={m.id} className="meal-item">
            <div className="meal-item-info">
              <p className="meal-item-name">{m.name}</p>
              <p className="meal-item-meta">{m.time} · {m.calories} kcal · {m.protein}g protein</p>
            </div>
            <button className="meal-delete-btn" onClick={() => handleDelete(m.id)} aria-label="Delete">
              ×
            </button>
          </GlassCard>
        ))
      )}

      <button
        className="btn-orange"
        style={{ width: '100%', marginTop: 8 }}
        onClick={() => setShowForm(true)}
      >
        + Add Meal
      </button>

      {showForm && <MealForm onClose={() => setShowForm(false)} date={selectedDate} />}
    </div>
  )
}
