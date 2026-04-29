import { useState, useEffect } from 'react'
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from 'recharts'
import GlassCard from '../components/GlassCard.jsx'
import {
  getWeights, updateTodayWeight,
  getWaist, addWaist,
  getWorkouts, addWorkout, deleteWorkout,
  getSettings,
} from '../storage.js'
import './Progress.css'

const GOAL_START = '2026-04-23'
const GOAL_END   = '2026-07-23'
const GOAL_DAYS  = 91

const MILESTONES = [
  { day: 0,  label: 'Start',       date: '2026-04-23' },
  { day: 28, label: 'Month 1',     date: '2026-05-21' },
  { day: 56, label: 'Month 2',     date: '2026-06-18' },
  { day: 84, label: 'Final week',  date: '2026-07-16' },
  { day: 91, label: 'Goal',        date: '2026-07-23' },
]

function todayDate() {
  return new Date().toISOString().slice(0, 10)
}

function daysFromStart(today) {
  const start = new Date(GOAL_START + 'T12:00:00')
  const t = new Date(today + 'T12:00:00')
  return Math.max(0, Math.floor((t - start) / 86400000))
}

function formatChartDate(iso) {
  return new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function ChartTooltip({ active, payload, unit }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'rgba(255, 255, 255, 0.92)',
      border: '0.5px solid rgba(0,0,0,0.10)',
      boxShadow: '0 4px 20px rgba(0,0,0,0.10)',
      borderRadius: 12,
      padding: '8px 14px',
    }}>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', marginBottom: 2 }}>
        {payload[0]?.payload?.fullDate}
      </p>
      <p style={{ color: 'var(--purple)', fontWeight: 700, fontSize: '0.95rem' }}>
        {payload[0]?.value} {unit}
      </p>
    </div>
  )
}

function TimelineBar({ today }) {
  const elapsed = daysFromStart(today)
  const pct = Math.min(100, Math.max(0, (elapsed / GOAL_DAYS) * 100))
  const started = elapsed >= 0 && today >= GOAL_START
  const complete = elapsed >= GOAL_DAYS

  return (
    <GlassCard className="timeline-card">
      <div className="timeline-header">
        <p className="label">3-Month Journey</p>
        <span className="timeline-pct">
          {complete ? '100% complete' : started ? `${Math.round(pct)}% in` : 'Starts Apr 23'}
        </span>
      </div>

      {/* Bar */}
      <div className="timeline-track">
        <div className="timeline-fill" style={{ width: `${pct}%` }} />
        {MILESTONES.map(m => {
          const pos = (m.day / GOAL_DAYS) * 100
          const passed = elapsed >= m.day
          return (
            <div
              key={m.day}
              className={`timeline-dot ${passed ? 'timeline-dot--passed' : ''}`}
              style={{ left: `${pos}%` }}
            />
          )
        })}
      </div>

      {/* Milestone labels */}
      <div className="timeline-labels">
        {MILESTONES.map(m => {
          const pos = (m.day / GOAL_DAYS) * 100
          const passed = elapsed >= m.day
          return (
            <div
              key={m.day}
              className={`timeline-label ${passed ? 'timeline-label--passed' : ''}`}
              style={{ left: `${pos}%` }}
            >
              {m.label}
            </div>
          )
        })}
      </div>

      {/* Stats row */}
      <div className="timeline-stats">
        <div className="timeline-stat">
          <span className="timeline-stat-val">{elapsed}</span>
          <span className="timeline-stat-key">days in</span>
        </div>
        <div className="timeline-stat">
          <span className="timeline-stat-val">{Math.max(0, GOAL_DAYS - elapsed)}</span>
          <span className="timeline-stat-key">days left</span>
        </div>
        <div className="timeline-stat">
          <span className="timeline-stat-val">{GOAL_DAYS}</span>
          <span className="timeline-stat-key">total</span>
        </div>
      </div>

      {complete && (
        <p className="timeline-complete-msg">You did it. This is who you are now.</p>
      )}

      {!started && (
        <p className="timeline-not-started">Your 3-month journey begins Apr 23, 2026 — tomorrow.</p>
      )}
    </GlassCard>
  )
}

export default function Progress() {
  const today = todayDate()
  const [settings, setSettings] = useState(getSettings())

  // Weight
  const [weights, setWeights] = useState([])
  const [weightInput, setWeightInput] = useState('')

  // Waist
  const [waistEntries, setWaistEntries] = useState([])
  const [waistInput, setWaistInput] = useState('')

  // Workouts
  const [workouts, setWorkouts] = useState([])
  const [workoutType, setWorkoutType] = useState('')
  const [workoutDuration, setWorkoutDuration] = useState('')

  useEffect(() => {
    function load() {
      setSettings(getSettings())
      setWeights(getWeights().sort((a, b) => a.date.localeCompare(b.date)))
      setWaistEntries(getWaist().sort((a, b) => a.date.localeCompare(b.date)))
      setWorkouts(getWorkouts().sort((a, b) => b.date.localeCompare(a.date)))
    }
    load()
    window.addEventListener('storage-updated', load)
    return () => window.removeEventListener('storage-updated', load)
  }, [])

  function handleAddWeight(e) {
    e.preventDefault()
    if (!weightInput) return
    updateTodayWeight(today, Number(weightInput))
    window.dispatchEvent(new Event('storage-updated'))
    setWeightInput('')
  }

  function handleAddWaist(e) {
    e.preventDefault()
    if (!waistInput) return
    addWaist({ date: today, value: Number(waistInput) })
    window.dispatchEvent(new Event('storage-updated'))
    setWaistInput('')
  }

  function handleAddWorkout(e) {
    e.preventDefault()
    if (!workoutType) return
    addWorkout({ date: today, type: workoutType, duration: workoutDuration || null })
    window.dispatchEvent(new Event('storage-updated'))
    setWorkoutType('')
    setWorkoutDuration('')
  }

  function handleDeleteWorkout(id) {
    deleteWorkout(id)
    window.dispatchEvent(new Event('storage-updated'))
  }

  const weightChartData = weights.slice(-30).map(w => ({
    date: formatChartDate(w.date),
    fullDate: w.date,
    value: w.value,
  }))

  const waistChartData = waistEntries.slice(-12).map(w => ({
    date: formatChartDate(w.date),
    fullDate: w.date,
    value: w.value,
  }))

  const latestWeight = weights.at(-1)
  const firstWeight = weights[0]
  const weightDelta = latestWeight && firstWeight && weights.length > 1
    ? Number((latestWeight.value - firstWeight.value).toFixed(1))
    : null

  const latestWaist = waistEntries.at(-1)
  const firstWaist = waistEntries[0]
  const waistDelta = latestWaist && firstWaist && waistEntries.length > 1
    ? Number((latestWaist.value - firstWaist.value).toFixed(1))
    : null

  return (
    <div className="page-scroll">
      <p className="progress-title">Progress</p>

      {/* 3-month timeline */}
      <TimelineBar today={today} />

      {/* Weight */}
      <div className="progress-section-header">
        <p className="progress-section-title">Weight</p>
        {latestWeight && (
          <div className="progress-latest">
            <span className="progress-latest-val">{latestWeight.value}</span>
            <span className="progress-latest-unit">{settings.weightUnit}</span>
            {weightDelta !== null && (
              <span className={`progress-delta ${weightDelta < 0 ? 'progress-delta--good' : weightDelta > 0 ? 'progress-delta--up' : ''}`}>
                {weightDelta > 0 ? `+${weightDelta}` : weightDelta} since start
              </span>
            )}
          </div>
        )}
      </div>

      {weightChartData.length >= 2 ? (
        <GlassCard className="progress-chart-card">
          <p className="label" style={{ marginBottom: 14 }}>Last 30 days</p>
          <ResponsiveContainer width="100%" height={170}>
            <LineChart data={weightChartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" />
              <XAxis dataKey="date" tick={{ fill: 'rgba(60,60,67,0.45)', fontSize: 10 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
              <YAxis tick={{ fill: 'rgba(60,60,67,0.45)', fontSize: 10 }} axisLine={false} tickLine={false} domain={['dataMin - 1', 'dataMax + 1']} width={36} />
              <Tooltip content={<ChartTooltip unit={settings.weightUnit} />} />
              <Line type="monotone" dataKey="value" stroke="var(--purple)" strokeWidth={2.5}
                dot={{ fill: 'var(--purple)', r: 3, strokeWidth: 0 }}
                activeDot={{ r: 5, fill: 'var(--purple)', filter: 'drop-shadow(0 0 6px var(--purple))' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>
      ) : (
        <GlassCard style={{ padding: 18, textAlign: 'center', marginBottom: 12 }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Log 2+ entries to see your chart</p>
        </GlassCard>
      )}

      <form className="progress-add-form" onSubmit={handleAddWeight}>
        <div style={{ flex: 1 }}>
          <label className="input-label">Today's weight ({settings.weightUnit})</label>
          <input className="glass-input" type="number" inputMode="decimal" step="0.1" min="0"
            placeholder="e.g. 68.5" value={weightInput} onChange={e => setWeightInput(e.target.value)} />
        </div>
        <button type="submit" className="btn-purple" style={{ padding: '12px 20px', whiteSpace: 'nowrap' }}>Log</button>
      </form>

      {/* Waist circumference */}
      <div className="progress-section-header" style={{ marginTop: 8 }}>
        <p className="progress-section-title">Waist circumference</p>
        {latestWaist && (
          <div className="progress-latest">
            <span className="progress-latest-val">{latestWaist.value}</span>
            <span className="progress-latest-unit">cm</span>
            {waistDelta !== null && (
              <span className={`progress-delta ${waistDelta < 0 ? 'progress-delta--good' : waistDelta > 0 ? 'progress-delta--up' : ''}`}>
                {waistDelta > 0 ? `+${waistDelta}` : waistDelta} since start
              </span>
            )}
          </div>
        )}
      </div>

      <GlassCard className="progress-research-note">
        <p>Waist circumference is a stronger predictor of cardiovascular risk than body weight (INTERHEART study, The Lancet, 2005). Measure weekly, same time, same spot.</p>
      </GlassCard>

      {waistChartData.length >= 2 ? (
        <GlassCard className="progress-chart-card">
          <p className="label" style={{ marginBottom: 14 }}>Weekly measurements</p>
          <ResponsiveContainer width="100%" height={170}>
            <LineChart data={waistChartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" />
              <XAxis dataKey="date" tick={{ fill: 'rgba(60,60,67,0.45)', fontSize: 10 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
              <YAxis tick={{ fill: 'rgba(60,60,67,0.45)', fontSize: 10 }} axisLine={false} tickLine={false} domain={['dataMin - 2', 'dataMax + 2']} width={36} />
              <Tooltip content={<ChartTooltip unit="cm" />} />
              <Line type="monotone" dataKey="value" stroke="var(--orange)" strokeWidth={2.5}
                dot={{ fill: 'var(--orange)', r: 3, strokeWidth: 0 }}
                activeDot={{ r: 5, fill: 'var(--orange)', filter: 'drop-shadow(0 0 6px var(--orange))' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>
      ) : (
        <GlassCard style={{ padding: 18, textAlign: 'center', marginBottom: 12 }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
            {waistEntries.length === 1 ? 'Log next week to see your trend' : 'Log your first measurement below'}
          </p>
        </GlassCard>
      )}

      <form className="progress-add-form" onSubmit={handleAddWaist}>
        <div style={{ flex: 1 }}>
          <label className="input-label">Waist measurement (cm)</label>
          <input className="glass-input" type="number" inputMode="decimal" step="0.1" min="40" max="200"
            placeholder="e.g. 76.5" value={waistInput} onChange={e => setWaistInput(e.target.value)} />
        </div>
        <button type="submit" className="btn-orange" style={{ padding: '12px 20px', whiteSpace: 'nowrap' }}>Log</button>
      </form>

      {/* Workout log */}
      <div className="progress-section-header" style={{ marginTop: 8 }}>
        <p className="progress-section-title">Workout log</p>
      </div>

      <form className="progress-workout-form" onSubmit={handleAddWorkout}>
        <div style={{ flex: 2 }}>
          <label className="input-label">Type</label>
          <input className="glass-input" placeholder="e.g. Walk, Pilates, Gym"
            value={workoutType} onChange={e => setWorkoutType(e.target.value)} />
        </div>
        <div style={{ flex: 1 }}>
          <label className="input-label">Duration</label>
          <input className="glass-input" placeholder="45 min"
            value={workoutDuration} onChange={e => setWorkoutDuration(e.target.value)} />
        </div>
        <button type="submit" className="btn-purple" style={{ padding: '12px 18px', whiteSpace: 'nowrap', alignSelf: 'flex-end' }}>Done</button>
      </form>

      {workouts.slice(0, 10).map(w => (
        <GlassCard key={w.id} className="workout-log-item">
          <div>
            <span className="workout-type">{w.type}</span>
            {w.duration && <span className="workout-duration"> · {w.duration}</span>}
            <span className="workout-date"> · {w.date === today ? 'today' : w.date}</span>
          </div>
          <button className="workout-delete" onClick={() => handleDeleteWorkout(w.id)} aria-label="Delete">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </GlassCard>
      ))}

      {workouts.length === 0 && (
        <GlassCard style={{ padding: 18, textAlign: 'center', marginBottom: 12 }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Exercise ties everything together — log your first session above.</p>
        </GlassCard>
      )}

      <div style={{ height: 80 }} />
    </div>
  )
}
