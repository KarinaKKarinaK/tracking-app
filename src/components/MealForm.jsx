import { useState } from 'react'
import { addMeal } from '../storage.js'
import './MealForm.css'

function now() {
  const d = new Date()
  return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`
}

export default function MealForm({ onClose, date }) {
  const [name, setName] = useState('')
  const [calories, setCalories] = useState('')
  const [protein, setProtein] = useState('')
  const [time, setTime] = useState(now())

  function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim() || !calories) return
    addMeal({
      date,
      name: name.trim(),
      calories: Number(calories),
      protein: Number(protein) || 0,
      time,
    })
    window.dispatchEvent(new Event('storage-updated'))
    onClose()
  }

  return (
    <div className="meal-form-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="meal-form-sheet glass-card">
        <div className="meal-form-handle" />
        <p className="meal-form-title">Add Meal</p>
        <form onSubmit={handleSubmit}>
          <div className="meal-form-fields">
            <div>
              <label className="input-label">Meal name</label>
              <input
                className="glass-input"
                placeholder="e.g. Chicken & rice"
                value={name}
                onChange={e => setName(e.target.value)}
                autoFocus
                required
              />
            </div>
            <div className="meal-form-row">
              <div>
                <label className="input-label">Calories (kcal)</label>
                <input
                  className="glass-input"
                  type="number"
                  inputMode="numeric"
                  placeholder="0"
                  min="0"
                  value={calories}
                  onChange={e => setCalories(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="input-label">Protein (g)</label>
                <input
                  className="glass-input"
                  type="number"
                  inputMode="numeric"
                  placeholder="0"
                  min="0"
                  value={protein}
                  onChange={e => setProtein(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="input-label">Time</label>
              <input
                className="glass-input"
                type="time"
                value={time}
                onChange={e => setTime(e.target.value)}
              />
            </div>
          </div>
          <button type="submit" className="btn-orange" style={{ width: '100%', padding: '14px' }}>
            Add Meal
          </button>
        </form>
      </div>
    </div>
  )
}
