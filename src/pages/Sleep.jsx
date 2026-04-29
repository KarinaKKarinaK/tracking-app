import { useState, useEffect } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, ReferenceLine, Cell,
} from 'recharts'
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
      background: 'rgba(255, 255, 255, 0.92)',
      border: '0.5px solid rgba(0,0,0,0.10)',
      boxShadow: '0 4px 20px rgba(0,0,0,0.10)',
      borderRadius: 12,
      padding: '8px 14px',
    }}>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', marginBottom: 2 }}>
        {payload[0]?.payload?.day}
      </p>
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

  const entriesByDate = Object.fromEntries(entries.map(e => [e.date, e]))
  const chartData = getLast7Dates().map(d => ({
    day: shortDay(d),
    date: d,
    hours: entriesByDate[d]?.hours ?? 0,
  }))

  const recentEntries = entries.slice(0, 7)
  const avgHours = recentEntries.length
    ? recentEntries.reduce((s, e) => s + e.hours, 0) / recentEntries.length
    : 0

  return (
    <div className="page-scroll">
      <div className="sleep-header">
        <p className="sleep-title">Sleep</p>
        {entries.length > 0 && (
          <p className="sleep-subtitle">7-day avg · {formatHours(avgHours)}</p>
        )}
      </div>

      {/* Bar chart */}
      <GlassCard className="sleep-chart-card">
        <p className="label" style={{ marginBottom: 14 }}>Last 7 nights</p>
        <ResponsiveContainer width="100%" height={175}>
          <BarChart data={chartData} barSize={30}>
            <XAxis
              dataKey="day"
              tick={{ fill: 'rgba(60,60,67,0.45)', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={[0, 12]}
              tick={{ fill: 'rgba(60,60,67,0.45)', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              width={28}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
            <ReferenceLine y={8} stroke="rgba(251,146,60,0.45)" strokeDasharray="4 4" />
            <Bar dataKey="hours" radius={[6, 6, 2, 2]}>
              {chartData.map((entry, i) => (
                <Cell
                  key={i}
                  fill={
                    entry.hours === 0 ? 'rgba(0,0,0,0.07)' :
                    entry.hours >= 7.5 ? 'var(--ios-indigo)' :
                    entry.hours >= 5.5 ? 'var(--ios-indigo)' :
                    'rgba(88,86,214,0.35)'
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <p style={{ fontSize: '0.64rem', color: 'var(--text-muted)', textAlign: 'right', marginTop: 4 }}>
          — 8h target
        </p>
      </GlassCard>

      {/* Log form */}
      <GlassCard className="sleep-log-form">
        <p style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 14 }}>Log last night</p>
        <form onSubmit={handleLog}>
          <div className="sleep-time-row">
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
            <div className="sleep-preview">
              <p className="label" style={{ marginBottom: 2 }}>Total sleep</p>
              <p className="sleep-preview-hours">{formatHours(preview)}</p>
            </div>
          )}

          <button type="submit" className="btn-purple" style={{ width: '100%', padding: 14, marginTop: 14 }}>
            Save Sleep
          </button>
        </form>
      </GlassCard>

      {/* Recent entries */}
      {entries.slice(0, 10).map(e => (
        <GlassCard key={e.id} className="sleep-log-item">
          <div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-primary)', fontWeight: 600 }}>{e.date}</p>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>
              {e.bedtime} → {e.waketime}
            </p>
          </div>
          <span style={{
            fontSize: '1rem',
            fontWeight: 700,
            color: e.hours >= 7 ? 'var(--purple)' : e.hours >= 5 ? 'var(--text-secondary)' : 'var(--red)',
          }}>
            {formatHours(e.hours)}
          </span>
        </GlassCard>
      ))}

      <div style={{ height: 80 }} />
    </div>
  )
}
