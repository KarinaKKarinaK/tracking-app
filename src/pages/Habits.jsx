import { useState, useEffect } from 'react'
import GlassCard from '../components/GlassCard.jsx'
import {
  getHabitsByDate, saveHabitsForDate, calculateStreak,
  getSettings, saveSettings, getHabits,
} from '../storage.js'
import './Habits.css'

function todayDate() {
  return new Date().toISOString().slice(0, 10)
}

const HABIT_DEFS = [
  {
    key: 'vacuums',
    label: 'Stomach vacuums',
    emoji: '🫁',
    research: 'Trains the transverse abdominis — your deep core "corset" muscle. Daily practice reduces resting waist circumference over 8 weeks (Lee et al., 2016).',
    intentionLabel: 'When do you do your vacuums?',
    defaultWhen: '7:00 AM · in bed',
  },
  {
    key: 'hipFlexors',
    label: 'Hip flexor stretch',
    emoji: '🦵',
    research: 'Tight hip flexors tilt your pelvis forward and compress the lower back. Daily stretching improves posture and reduces lumbar discomfort (Nourbakhsh & Arab, 2002).',
    intentionLabel: 'When do you stretch your hip flexors?',
    defaultWhen: 'After waking · on the floor',
  },
  {
    key: 'water',
    label: 'Hit 3L water',
    emoji: '💧',
    research: 'Active women benefit from ~3L/day (National Academies recommendation: 2.7L minimum). Hydration supports metabolism, energy, and creatine uptake.',
    intentionLabel: 'When do you drink your first glass?',
    defaultWhen: 'Right after waking',
  },
  {
    key: 'creatine',
    label: 'Creatine',
    emoji: '💊',
    research: "Women have ~70–80% lower natural creatine stores than men, making supplementation more impactful. Supports muscle retention, strength, and cognitive function (Smith-Ryan et al., 2021, Nutrients).",
    intentionLabel: 'When do you take your creatine?',
    defaultWhen: 'With breakfast',
  },
  {
    key: 'noEatingLate',
    label: 'No eating after 7PM',
    emoji: '🌙',
    research: 'Time-restricted eating aligns with your circadian rhythm. Stopping at 7PM gives your body 12+ hours to fast, improving insulin sensitivity and metabolic markers (Sutton et al., 2018, Cell Metabolism).',
    intentionLabel: 'What do you do instead of eating at night?',
    defaultWhen: 'Herbal tea · 7:00 PM',
  },
]

const WEEKLY_INSIGHTS = [
  { title: 'Waist vs weight', body: 'Waist circumference is a stronger predictor of cardiovascular disease risk than body weight — even at the same weight, a smaller waist means better metabolic health.' },
  { title: 'The deep core corset', body: 'Your transverse abdominis wraps around your torso like a corset. The more you train it through vacuums, the tighter your resting waist measurement becomes — independent of fat loss.' },
  { title: 'Creatine advantage for women', body: 'Women have naturally lower creatine stores than men, so supplementation has a relatively larger effect on muscle retention and cognitive performance — especially during calorie restriction.' },
  { title: 'Sleep and waist circumference', body: 'Poor sleep elevates cortisol, which promotes fat storage around the abdomen. Protecting your sleep directly supports your waist goal — they\'re linked.' },
  { title: 'Protein is the real lever', body: 'Hitting your protein target while in a calorie deficit is what separates fat loss from muscle loss. Every day you hit it, you\'re preserving the lean tissue that makes the difference.' },
  { title: 'Identity beats motivation', body: 'People who frame habits as identity ("I am someone who...") maintain consistency far longer than those chasing outcomes. Motivation fades; identity is durable.' },
  { title: 'Consistency paradox', body: 'Seven days of moderate habits outperforms one perfect day followed by six days off. Your body adapts to what you do reliably — not to what you do maximally once.' },
]

function getWeekDates(today) {
  const dates = []
  const d = new Date(today + 'T12:00:00')
  for (let i = 6; i >= 0; i--) {
    const day = new Date(d)
    day.setDate(d.getDate() - i)
    dates.push(day.toISOString().slice(0, 10))
  }
  return dates
}

function getWeekCompliance(today) {
  const habitLog = getHabits()
  const weekDates = getWeekDates(today)
  let total = 0
  let done = 0
  weekDates.forEach(date => {
    const entry = habitLog.find(h => h.date === date)
    HABIT_DEFS.forEach(h => {
      total++
      if (entry?.[h.key]) done++
    })
  })
  return total === 0 ? 0 : Math.round((done / total) * 100)
}

function getFullWeekStreak(today) {
  // How many consecutive days had all 5 habits done
  const habitLog = getHabits()
  let streak = 0
  const d = new Date(today + 'T12:00:00')
  for (let i = 0; i < 365; i++) {
    const dateStr = d.toISOString().slice(0, 10)
    const entry = habitLog.find(h => h.date === dateStr)
    const allDone = HABIT_DEFS.every(h => entry?.[h.key])
    if (allDone) {
      streak++
    } else if (streak > 0) {
      break
    } else {
      break
    }
    d.setDate(d.getDate() - 1)
  }
  return streak
}

function StreakBadge({ streak }) {
  if (streak === 0) {
    return <span className="habit-badge habit-badge--start">Day 1 of your journey</span>
  }
  if (streak >= 28) {
    return <span className="habit-badge habit-badge--gold">{streak}d · Month unlocked</span>
  }
  return <span className="habit-badge habit-badge--streak">{streak}d streak</span>
}

function IntentionRow({ habitKey, settings, onUpdate }) {
  const [editing, setEditing] = useState(false)
  const [val, setVal] = useState(settings.intentions?.[habitKey] || '')
  const def = HABIT_DEFS.find(h => h.key === habitKey)

  function save() {
    const updated = {
      ...settings,
      intentions: { ...(settings.intentions ?? {}), [habitKey]: val },
    }
    saveSettings(updated)
    onUpdate()
    setEditing(false)
  }

  const saved = settings.intentions?.[habitKey]

  return (
    <div className="habit-intention">
      {editing ? (
        <div className="habit-intention-edit">
          <input
            className="glass-input glass-input--sm"
            placeholder={def.defaultWhen}
            value={val}
            onChange={e => setVal(e.target.value)}
            autoFocus
          />
          <button className="btn-purple btn--xs" onClick={save}>Save</button>
          <button className="btn-ghost btn--xs" onClick={() => setEditing(false)}>Cancel</button>
        </div>
      ) : (
        <button className="habit-intention-trigger" onClick={() => setEditing(true)}>
          {saved
            ? <><span className="intention-clock">⏰</span> {saved}</>
            : <span className="intention-prompt">+ When &amp; where will you do this?</span>
          }
        </button>
      )}
    </div>
  )
}

export default function Habits() {
  const today = todayDate()
  const [habits, setHabits] = useState(getHabitsByDate(today))
  const [settings, setSettings] = useState(getSettings())
  const [streaks, setStreaks] = useState({})
  const [expandedResearch, setExpandedResearch] = useState(null)

  useEffect(() => {
    function load() {
      setHabits(getHabitsByDate(today))
      setSettings(getSettings())
      const s = {}
      HABIT_DEFS.forEach(h => { s[h.key] = calculateStreak(h.key, today) })
      setStreaks(s)
    }
    load()
    window.addEventListener('storage-updated', load)
    return () => window.removeEventListener('storage-updated', load)
  }, [today])

  function toggle(key) {
    const next = { ...habits, [key]: !habits[key] }
    setHabits(next)
    saveHabitsForDate(today, next)
    window.dispatchEvent(new Event('storage-updated'))
  }

  function reloadSettings() {
    setSettings(getSettings())
  }

  const doneCount = HABIT_DEFS.filter(h => habits[h.key]).length
  const weekCompliance = getWeekCompliance(today)
  const fullWeekStreak = getFullWeekStreak(today)
  const unlockedInsight = fullWeekStreak >= 7
    ? WEEKLY_INSIGHTS[(Math.floor(fullWeekStreak / 7) - 1) % WEEKLY_INSIGHTS.length]
    : null
  const isSunday = new Date(today + 'T12:00:00').getDay() === 0

  return (
    <div className="page-scroll">
      {/* Identity statement */}
      <div className="habits-identity">
        <span className="habits-identity-text">"{settings.identity}"</span>
      </div>

      {/* Today's habits */}
      <p className="habits-section-label">Today's habits</p>
      <GlassCard className="habits-card">
        {HABIT_DEFS.map((def, i) => (
          <div key={def.key} className={`habit-row${i < HABIT_DEFS.length - 1 ? ' habit-row--bordered' : ''}`}>
            <div className="habit-main">
              <button
                className={`habit-checkbox${habits[def.key] ? ' habit-checkbox--done' : ''}`}
                onClick={() => toggle(def.key)}
                aria-label={`Toggle ${def.label}`}
              >
                {habits[def.key] && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                )}
              </button>
              <div className="habit-info">
                <div className="habit-name-row">
                  <span className={`habit-name${habits[def.key] ? ' habit-name--done' : ''}`}>
                    {def.label}
                  </span>
                  <StreakBadge streak={streaks[def.key] ?? 0} />
                </div>
                <IntentionRow
                  habitKey={def.key}
                  settings={settings}
                  onUpdate={reloadSettings}
                />
              </div>
              <button
                className="habit-info-btn"
                onClick={() => setExpandedResearch(expandedResearch === def.key ? null : def.key)}
                aria-label="Research info"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
              </button>
            </div>
            {expandedResearch === def.key && (
              <div className="habit-research">{def.research}</div>
            )}
          </div>
        ))}
      </GlassCard>

      {/* Today's score */}
      <GlassCard variant="purple" className="habits-score-card">
        <div className="habits-score-row">
          <div>
            <span className="habits-score-num">{doneCount}/{HABIT_DEFS.length}</span>
            <span className="habits-score-label"> habits today</span>
          </div>
          <div className="habits-score-dots">
            {HABIT_DEFS.map(h => (
              <span key={h.key} className={`score-dot${habits[h.key] ? ' score-dot--on' : ''}`} />
            ))}
          </div>
        </div>
        <div className="habits-score-message">
          {doneCount === 5 && <span className="habits-msg habits-msg--great">You showed up for yourself today.</span>}
          {doneCount >= 3 && doneCount < 5 && <span className="habits-msg habits-msg--ok">Solid progress. Finish strong.</span>}
          {doneCount < 3 && doneCount > 0 && <span className="habits-msg habits-msg--gentle">Every check protects your progress.</span>}
          {doneCount === 0 && <span className="habits-msg habits-msg--gentle">Start with one. That's enough.</span>}
        </div>
      </GlassCard>

      {/* This week */}
      <GlassCard className="habits-week-card">
        <p className="label" style={{ marginBottom: 10 }}>This week</p>
        <div className="habits-week-bar-track">
          <div className="habits-week-bar-fill" style={{ width: `${weekCompliance}%` }} />
        </div>
        <p className="habits-week-pct">{weekCompliance}% habit compliance</p>
        {weekCompliance >= 80 && (
          <p className="habits-week-note">You're protecting your consistency. This is how change happens.</p>
        )}
        {weekCompliance >= 50 && weekCompliance < 80 && (
          <p className="habits-week-note">Good week in progress. What's one habit you'll lock in tomorrow?</p>
        )}
        {weekCompliance < 50 && weekCompliance > 0 && (
          <p className="habits-week-note">This week is data, not identity. One habit tomorrow changes the trajectory.</p>
        )}
      </GlassCard>

      {/* Weekly unlock */}
      {unlockedInsight && (
        <GlassCard variant="orange" className="habits-unlock-card">
          <p className="habits-unlock-title">Week {Math.floor(fullWeekStreak / 7)} unlocked</p>
          <p className="habits-unlock-insight-title">{unlockedInsight.title}</p>
          <p className="habits-unlock-body">{unlockedInsight.body}</p>
        </GlassCard>
      )}

      {/* Week 4 teaser (if not yet unlocked) */}
      {fullWeekStreak < 28 && !unlockedInsight && (
        <GlassCard className="habits-teaser-card">
          <span className="habits-teaser-lock">🔒</span>
          <div>
            <p className="habits-teaser-title">Week 4 milestone</p>
            <p className="habits-teaser-sub">Keep going — something unlocks at 28 days.</p>
          </div>
        </GlassCard>
      )}

      {/* Sunday ritual prompt */}
      {isSunday && (
        <GlassCard className="habits-sunday-card">
          <p className="habits-sunday-title">Weekly ritual</p>
          <p className="habits-sunday-sub">Head to the Weekly tab to set your intention for the week ahead.</p>
        </GlassCard>
      )}

      <div style={{ height: 80 }} />
    </div>
  )
}
