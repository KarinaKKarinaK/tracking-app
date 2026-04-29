import { useState, useEffect } from 'react'
import GlassCard from '../components/GlassCard.jsx'
import {
  getMeals, getSleep, getSteps, getWeights, getWaist,
  getHabits, getWeeklyCommitByStart, saveWeeklyCommit,
  getWeekStart, getWeekDates, getSettings,
} from '../storage.js'
import './Weekly.css'

function todayDate() {
  return new Date().toISOString().slice(0, 10)
}

function formatDateRange(weekStart) {
  const start = new Date(weekStart + 'T12:00:00')
  const end = new Date(weekStart + 'T12:00:00')
  end.setDate(end.getDate() + 6)
  const opts = { month: 'short', day: 'numeric' }
  return `${start.toLocaleDateString('en-US', opts)} – ${end.toLocaleDateString('en-US', opts)}`
}

const HABIT_KEYS = ['vacuums', 'hipFlexors', 'water', 'creatine', 'noEatingLate']
const HABIT_LABELS = {
  vacuums: 'Vacuums',
  hipFlexors: 'Hip flexors',
  water: 'Water',
  creatine: 'Creatine',
  noEatingLate: 'No late eating',
}

function avg(arr) {
  if (!arr.length) return null
  return arr.reduce((s, v) => s + v, 0) / arr.length
}

function computeWeekStats(weekDates) {
  const meals = getMeals()
  const sleep = getSleep()
  const steps = getSteps()
  const weights = getWeights()
  const habits = getHabits()
  const waist = getWaist()

  const dailyCalories = []
  const dailyProtein  = []
  const dailySleep    = []
  const dailySteps    = []
  const weekWeights   = []
  const weekWaist     = []
  let habitTotal = 0, habitDone = 0

  weekDates.forEach(date => {
    const dayMeals = meals.filter(m => m.date === date)
    if (dayMeals.length > 0) {
      dailyCalories.push(dayMeals.reduce((s, m) => s + Number(m.calories), 0))
      dailyProtein.push(dayMeals.reduce((s, m) => s + Number(m.protein), 0))
    }
    const daySleep = sleep.find(s => s.date === date)
    if (daySleep) dailySleep.push(Number(daySleep.hours))
    const daySteps = steps.find(s => s.date === date)
    if (daySteps) dailySteps.push(daySteps.value)
    const w = weights.find(w => w.date === date)
    if (w) weekWeights.push(w)
    const wa = waist.find(w => w.date === date)
    if (wa) weekWaist.push(wa)
    const h = habits.find(h => h.date === date)
    HABIT_KEYS.forEach(key => {
      habitTotal++
      if (h?.[key]) habitDone++
    })
  })

  return {
    avgCalories: avg(dailyCalories),
    avgProtein:  avg(dailyProtein),
    avgSleep:    avg(dailySleep),
    avgSteps:    avg(dailySteps),
    startWeight: weekWeights[0]?.value ?? null,
    endWeight:   weekWeights.at(-1)?.value ?? null,
    latestWaist: weekWaist.at(-1)?.value ?? null,
    habitPct:    habitTotal > 0 ? Math.round((habitDone / habitTotal) * 100) : 0,
    habitDone,
    habitTotal,
    logsCount:   dailyCalories.length,
  }
}

function StatCell({ label, value, unit, highlight }) {
  return (
    <div className="weekly-stat-cell">
      <span className={`weekly-stat-val ${highlight ? 'weekly-stat-val--highlight' : ''}`}>
        {value !== null && value !== undefined ? Math.round(value) : '—'}
        {value !== null && value !== undefined && unit && (
          <span className="weekly-stat-unit">{unit}</span>
        )}
      </span>
      <span className="weekly-stat-label">{label}</span>
    </div>
  )
}

function AccountabilityMessage({ pct, logsCount }) {
  if (logsCount === 0) {
    return (
      <p className="weekly-accountability">
        No data logged this week yet. Every day you log is a day you learn about yourself.
      </p>
    )
  }
  if (pct >= 80) {
    return (
      <p className="weekly-accountability weekly-accountability--great">
        You showed up for yourself this week. That consistency is compounding in ways you can't see yet.
      </p>
    )
  }
  if (pct >= 50) {
    return (
      <p className="weekly-accountability weekly-accountability--ok">
        You protected your habits more than half the week. What's one you'll lock in next week?
      </p>
    )
  }
  return (
    <p className="weekly-accountability weekly-accountability--gentle">
      A tough week is data, not identity. Your best recent consistency wasn't an accident — it's who you're becoming.
    </p>
  )
}

function HabitBreakdown({ weekDates }) {
  const habits = getHabits()
  return (
    <div className="habit-breakdown">
      {HABIT_KEYS.map(key => {
        const done = weekDates.filter(date => {
          const h = habits.find(h => h.date === date)
          return h?.[key]
        }).length
        const pct = Math.round((done / weekDates.length) * 100)
        return (
          <div key={key} className="habit-breakdown-row">
            <span className="habit-breakdown-name">{HABIT_LABELS[key]}</span>
            <div className="habit-breakdown-bar-track">
              <div className="habit-breakdown-bar-fill" style={{ width: `${pct}%` }} />
            </div>
            <span className="habit-breakdown-val">{done}/7</span>
          </div>
        )
      })}
    </div>
  )
}

function WeeklyRitual({ weekStart, prevWeekStart, settings }) {
  const [commit, setCommit] = useState(getWeeklyCommitByStart(weekStart))
  const [input, setInput] = useState('')
  const prevCommit = prevWeekStart ? getWeeklyCommitByStart(prevWeekStart) : null

  function handleLock() {
    if (!input.trim()) return
    const entry = { weekStart, intention: input.trim() }
    saveWeeklyCommit(entry)
    setCommit(entry)
    setInput('')
    window.dispatchEvent(new Event('storage-updated'))
  }

  return (
    <GlassCard className="ritual-card">
      <p className="ritual-title">Weekly ritual</p>

      {prevCommit?.intention && (
        <div className="ritual-prev">
          <p className="ritual-prev-label">Last week you committed to:</p>
          <p className="ritual-prev-intention">"{prevCommit.intention}"</p>
        </div>
      )}

      <p className="ritual-question">What's the one thing you'll protect this week?</p>

      {commit?.intention ? (
        <div className="ritual-locked">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
          <span>"{commit.intention}"</span>
        </div>
      ) : (
        <div className="ritual-input-row">
          <input
            className="glass-input"
            placeholder="e.g. Hit protein every day"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLock()}
          />
          <button className="btn-purple ritual-lock-btn" onClick={handleLock}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
            Lock in
          </button>
        </div>
      )}
    </GlassCard>
  )
}

export default function Weekly() {
  const today = todayDate()
  const weekStart = getWeekStart(today)
  const weekDates = getWeekDates(weekStart)
  const prevWeekStart = (() => {
    const d = new Date(weekStart + 'T12:00:00')
    d.setDate(d.getDate() - 7)
    return d.toISOString().slice(0, 10)
  })()
  const settings = getSettings()
  const isSunday = new Date(today + 'T12:00:00').getDay() === 0

  const [stats, setStats] = useState(() => computeWeekStats(weekDates))

  useEffect(() => {
    function load() { setStats(computeWeekStats(weekDates)) }
    load()
    window.addEventListener('storage-updated', load)
    return () => window.removeEventListener('storage-updated', load)
  }, [weekStart])

  const weightDelta = stats.startWeight && stats.endWeight
    ? Number((stats.endWeight - stats.startWeight).toFixed(1))
    : null

  return (
    <div className="page-scroll">
      <div className="weekly-header">
        <p className="weekly-title">Weekly Review</p>
        <p className="weekly-range">{formatDateRange(weekStart)}</p>
      </div>

      {/* Stats grid */}
      <GlassCard className="weekly-stats-grid">
        <StatCell label="Avg calories" value={stats.avgCalories} unit=" kcal" />
        <StatCell label="Avg protein" value={stats.avgProtein} unit="g" highlight />
        <StatCell label="Avg sleep" value={stats.avgSleep} unit="h" />
        <StatCell label="Avg steps" value={stats.avgSteps} />
      </GlassCard>

      {/* Habits compliance */}
      <GlassCard className="weekly-habits-card">
        <div className="weekly-habits-header">
          <p className="label">Habit compliance</p>
          <span className={`weekly-habits-pct ${stats.habitPct >= 70 ? 'weekly-habits-pct--great' : ''}`}>
            {stats.habitPct}%
          </span>
        </div>
        <div className="weekly-bar-track">
          <div className="weekly-bar-fill" style={{ width: `${stats.habitPct}%` }} />
        </div>
        <HabitBreakdown weekDates={weekDates} />
      </GlassCard>

      {/* Weight & waist */}
      {(stats.startWeight || stats.latestWaist) && (
        <GlassCard className="weekly-body-card">
          {stats.startWeight && (
            <div className="weekly-body-row">
              <span className="weekly-body-label">Weight this week</span>
              <span className="weekly-body-val">
                {stats.startWeight}
                {stats.endWeight && stats.endWeight !== stats.startWeight && (
                  <> → {stats.endWeight} {settings.weightUnit}
                    {weightDelta !== null && (
                      <span className={`progress-delta ${weightDelta < 0 ? 'progress-delta--good' : weightDelta > 0 ? 'progress-delta--up' : ''}`}>
                        {' '}({weightDelta > 0 ? `+${weightDelta}` : weightDelta})
                      </span>
                    )}
                  </>
                )}
                {!(stats.endWeight && stats.endWeight !== stats.startWeight) && ` ${settings.weightUnit}`}
              </span>
            </div>
          )}
          {stats.latestWaist && (
            <div className="weekly-body-row">
              <span className="weekly-body-label">Waist measurement</span>
              <span className="weekly-body-val">{stats.latestWaist} cm</span>
            </div>
          )}
        </GlassCard>
      )}

      {/* Accountability message */}
      <GlassCard className="weekly-accountability-card">
        <AccountabilityMessage pct={stats.habitPct} logsCount={stats.logsCount} />
      </GlassCard>

      {/* What you protected this week */}
      {stats.habitDone > 0 && (
        <GlassCard variant="purple" className="weekly-protected-card">
          <p className="weekly-protected-title">What you protected</p>
          <p className="weekly-protected-body">
            You logged {stats.habitDone} out of {stats.habitTotal} possible habit check-ins this week.
            That's {stats.habitTotal - stats.habitDone} you'd like back — and {stats.habitDone} you already have.
          </p>
        </GlassCard>
      )}

      {/* Weekly ritual — visible every day, highlighted on Sunday */}
      <div className={isSunday ? 'ritual-sunday-highlight' : ''}>
        {isSunday && <p className="ritual-sunday-badge">Sunday Ritual</p>}
        <WeeklyRitual weekStart={weekStart} prevWeekStart={prevWeekStart} settings={settings} />
      </div>

      <div style={{ height: 80 }} />
    </div>
  )
}
