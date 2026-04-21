import { useState, useEffect } from 'react'
import GlassCard from '../components/GlassCard.jsx'
import { getMeals, getWeights, getSleep, getSettings } from '../storage.js'
import { formatHours } from '../utils/sleep.js'
import { MoonIcon } from '../components/Icons.jsx'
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

function formatDayLabel(iso) {
  const today = new Date().toISOString().slice(0, 10)
  const yesterday = (() => {
    const d = new Date(); d.setDate(d.getDate() - 1); return d.toISOString().slice(0, 10)
  })()
  if (iso === today) return 'Today'
  if (iso === yesterday) return 'Yesterday'
  return new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function History() {
  const [allMeals, setAllMeals]   = useState([])
  const [allWeights, setAllWeights] = useState([])
  const [allSleep, setAllSleep]   = useState([])
  const [settings, setSettings]   = useState(getSettings())
  const [expanded, setExpanded]   = useState(null)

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
  const sleepByDate   = Object.fromEntries(allSleep.map(s => [s.date, s]))

  const activeDays = getLast30Days().filter(d => {
    const meals = allMeals.filter(m => m.date === d)
    return meals.length > 0 || weightsByDate[d] || sleepByDate[d]
  })

  return (
    <div className="page-scroll">
      <div className="history-header">
        <p className="history-title">History</p>
        <p className="history-subtitle">Last 30 days</p>
      </div>

      {activeDays.length === 0 && (
        <GlassCard style={{ padding: 24, textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
            No history yet — start logging meals, weight, or sleep
          </p>
        </GlassCard>
      )}

      {activeDays.map(d => {
        const meals    = allMeals.filter(m => m.date === d)
        const totalCal = meals.reduce((s, m) => s + Number(m.calories), 0)
        const totalProt = meals.reduce((s, m) => s + Number(m.protein), 0)
        const weight   = weightsByDate[d]
        const sleep    = sleepByDate[d]
        const calOk    = totalCal > 0 && totalCal <= settings.calorieGoal
        const calOver  = totalCal > settings.calorieGoal
        const protOk   = totalProt >= settings.proteinGoal
        const isOpen   = expanded === d

        return (
          <GlassCard key={d} className="history-day">
            <button
              className="history-day-header"
              onClick={() => setExpanded(isOpen ? null : d)}
            >
              <span className="history-day-label">{formatDayLabel(d)}</span>
              <div className="history-badges">
                {totalCal > 0 && (
                  <span className="history-badge" style={{
                    background: calOver ? 'rgba(239,68,68,0.18)' : 'rgba(251,146,60,0.15)',
                    color: calOver ? 'var(--red)' : 'var(--orange)',
                  }}>
                    {totalCal} kcal
                  </span>
                )}
                {totalProt > 0 && (
                  <span className="history-badge" style={{
                    background: protOk ? 'rgba(167,139,250,0.18)' : 'rgba(255,255,255,0.06)',
                    color: protOk ? 'var(--purple)' : 'var(--text-secondary)',
                  }}>
                    {totalProt}g
                  </span>
                )}
                {sleep && (
                  <span className="history-badge" style={{
                    background: 'rgba(167,139,250,0.1)',
                    color: 'var(--text-secondary)',
                    display: 'inline-flex', alignItems: 'center', gap: 4,
                  }}>
                    <MoonIcon size={11} color="var(--purple)" /> {formatHours(sleep.hours)}
                  </span>
                )}
                {weight && (
                  <span className="history-badge" style={{
                    background: 'rgba(255,255,255,0.06)',
                    color: 'var(--text-muted)',
                  }}>
                    {weight.value}{settings.weightUnit}
                  </span>
                )}
              </div>
              <span className="history-chevron" style={{
                transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)',
              }}>›</span>
            </button>

            {isOpen && meals.length > 0 && (
              <div className="history-meals">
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

      <div style={{ height: 80 }} />
    </div>
  )
}
