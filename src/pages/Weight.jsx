import { useState, useEffect } from 'react'
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, ReferenceLine,
} from 'recharts'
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
        {payload[0]?.value} {payload[0]?.payload?.unit}
      </p>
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
      setWeights(getWeights().sort((a, b) => a.date.localeCompare(b.date)))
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
    unit: settings.weightUnit,
  }))

  const latest = weights.at(-1)
  const oldest = weights[0]
  const delta = latest && oldest && weights.length > 1
    ? Number((latest.value - oldest.value).toFixed(1))
    : null

  return (
    <div className="page-scroll">
      <div className="weight-header">
        <p className="weight-title">Weight</p>
        {latest && (
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <span className="weight-current">{latest.value}</span>
            <span className="weight-unit">{settings.weightUnit}</span>
            {delta !== null && (
              <span style={{
                fontSize: '0.78rem',
                fontWeight: 600,
                color: delta < 0 ? 'var(--purple)' : delta > 0 ? 'var(--orange)' : 'var(--text-muted)',
              }}>
                {delta > 0 ? `+${delta}` : delta} since start
              </span>
            )}
          </div>
        )}
      </div>

      {/* Chart */}
      {chartData.length >= 2 ? (
        <GlassCard className="weight-chart-card">
          <p className="label" style={{ marginBottom: 14 }}>Last 30 days</p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" />
              <XAxis
                dataKey="date"
                tick={{ fill: 'rgba(60,60,67,0.45)', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fill: 'rgba(60,60,67,0.45)', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                domain={['dataMin - 1', 'dataMax + 1']}
                width={36}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="value"
                stroke="var(--purple)"
                strokeWidth={2.5}
                dot={{ fill: 'var(--purple)', r: 3, strokeWidth: 0 }}
                activeDot={{ r: 5, fill: 'var(--purple)', filter: 'drop-shadow(0 0 6px var(--purple))' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>
      ) : (
        <GlassCard style={{ padding: 22, textAlign: 'center', marginBottom: 14 }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
            Log 2+ entries to see your chart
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
            inputMode="decimal"
            step="0.1"
            min="0"
            placeholder="e.g. 68.5"
            value={inputVal}
            onChange={e => setInputVal(e.target.value)}
          />
        </div>
        <button type="submit" className="btn-purple" style={{ padding: '12px 20px', whiteSpace: 'nowrap' }}>
          Log
        </button>
      </form>

      {/* Recent entries */}
      {[...weights].reverse().slice(0, 20).map(w => (
        <GlassCard key={w.id} className="weight-log-item">
          <span className="weight-log-date">{w.date}{w.date === today ? ' · today' : ''}</span>
          <span className="weight-log-value">
            {w.value}
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginLeft: 4 }}>
              {settings.weightUnit}
            </span>
          </span>
        </GlassCard>
      ))}

      <div style={{ height: 80 }} />
    </div>
  )
}
