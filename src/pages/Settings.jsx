import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import GlassCard from '../components/GlassCard.jsx'
import { getSettings, saveSettings } from '../storage.js'
import './Settings.css'

const HABIT_INTENTIONS = [
  { key: 'vacuums',      label: 'Stomach vacuums',    placeholder: '7:00 AM · in bed' },
  { key: 'hipFlexors',   label: 'Hip flexor stretch', placeholder: 'After waking · on the floor' },
  { key: 'water',        label: 'First glass of water', placeholder: 'Right after waking' },
  { key: 'creatine',     label: 'Creatine',            placeholder: 'With breakfast' },
  { key: 'noEatingLate', label: 'Stop eating',         placeholder: '7:00 PM · herbal tea after' },
]

export default function Settings() {
  const navigate = useNavigate()
  const [form, setForm] = useState(getSettings())

  function handleSave(e) {
    e.preventDefault()
    saveSettings({
      ...form,
      calorieGoal: Number(form.calorieGoal),
      proteinGoal: Number(form.proteinGoal),
    })
    window.dispatchEvent(new Event('storage-updated'))
    navigate(-1)
  }

  function setIntention(key, val) {
    setForm(f => ({
      ...f,
      intentions: { ...(f.intentions ?? {}), [key]: val },
    }))
  }

  return (
    <div className="page-scroll">
      <div className="settings-header">
        <button className="settings-back" onClick={() => navigate(-1)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <h1 className="settings-title">Settings</h1>
      </div>

      <form onSubmit={handleSave}>
        <GlassCard style={{ padding: 20, marginBottom: 14 }}>
          <p className="settings-section-label">Profile</p>
          <div className="settings-field">
            <label className="input-label">Your name</label>
            <input
              className="glass-input"
              placeholder="e.g. Karina"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            />
          </div>
        </GlassCard>

        <GlassCard style={{ padding: 20, marginBottom: 14 }}>
          <p className="settings-section-label">Identity statement</p>
          <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.5 }}>
            Shown daily as a reminder of who you're becoming. Research shows identity-based framing drives longer-term consistency than outcome goals.
          </p>
          <div className="settings-field">
            <label className="input-label">Your identity</label>
            <input
              className="glass-input"
              placeholder="I am someone who takes care of her body"
              value={form.identity ?? ''}
              onChange={e => setForm(f => ({ ...f, identity: e.target.value }))}
            />
          </div>
        </GlassCard>

        <GlassCard style={{ padding: 20, marginBottom: 14 }}>
          <p className="settings-section-label">Implementation intentions</p>
          <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.5 }}>
            "I will do X at TIME in PLACE." Studies show specific when/where plans increase habit completion by up to 2× (Gollwitzer & Sheeran, 2006).
          </p>
          {HABIT_INTENTIONS.map(h => (
            <div key={h.key} className="settings-field">
              <label className="input-label">{h.label} — when &amp; where</label>
              <input
                className="glass-input"
                placeholder={h.placeholder}
                value={form.intentions?.[h.key] ?? ''}
                onChange={e => setIntention(h.key, e.target.value)}
              />
            </div>
          ))}
        </GlassCard>

        <GlassCard style={{ padding: 20, marginBottom: 14 }}>
          <p className="settings-section-label">Daily Goals</p>
          <div className="settings-field">
            <label className="input-label">Calorie goal (kcal)</label>
            <input
              className="glass-input"
              type="number"
              inputMode="numeric"
              min="500"
              max="5000"
              value={form.calorieGoal}
              onChange={e => setForm(f => ({ ...f, calorieGoal: e.target.value }))}
            />
          </div>
          <div className="settings-field">
            <label className="input-label">Protein goal (g)</label>
            <input
              className="glass-input"
              type="number"
              inputMode="numeric"
              min="10"
              max="400"
              value={form.proteinGoal}
              onChange={e => setForm(f => ({ ...f, proteinGoal: e.target.value }))}
            />
          </div>
        </GlassCard>

        <GlassCard style={{ padding: 20, marginBottom: 20 }}>
          <p className="settings-section-label">Preferences</p>
          <div className="settings-field">
            <label className="input-label">Weight unit</label>
            <select
              className="glass-input"
              value={form.weightUnit}
              onChange={e => setForm(f => ({ ...f, weightUnit: e.target.value }))}
            >
              <option value="kg">kg</option>
              <option value="lbs">lbs</option>
            </select>
          </div>
        </GlassCard>

        <button type="submit" className="btn-orange" style={{ width: '100%', padding: 14 }}>
          Save Settings
        </button>
      </form>

      <div style={{ height: 80 }} />
    </div>
  )
}
