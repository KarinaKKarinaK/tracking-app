import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MoonIcon, ScaleIcon, ForkKnifeIcon, PlusIcon } from './Icons.jsx'
import './QuickAddFab.css'

export default function QuickAddFab({ onAddMeal }) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  const options = [
    {
      label: 'Add Meal',
      Icon: ForkKnifeIcon,
      action: () => { setOpen(false); onAddMeal() },
    },
    {
      label: 'Log Weight',
      Icon: ScaleIcon,
      action: () => { setOpen(false); navigate('/weight') },
    },
    {
      label: 'Log Sleep',
      Icon: MoonIcon,
      action: () => { setOpen(false); navigate('/sleep') },
    },
  ]

  return (
    <>
      {open && <div className="fab-backdrop" onClick={() => setOpen(false)} />}
      <div className="fab-container">
        {open && (
          <div className="fab-options">
            {options.map((opt, i) => (
              <button
                key={opt.label}
                className="fab-option"
                style={{ animationDelay: `${i * 0.05}s` }}
                onClick={opt.action}
              >
                <span className="fab-option-label">{opt.label}</span>
                <span className="fab-option-icon"><opt.Icon size={18} color="var(--text-secondary)" /></span>
              </button>
            ))}
          </div>
        )}
        <button
          className={`fab-main${open ? ' fab-main--open' : ''}`}
          onClick={() => setOpen(o => !o)}
          aria-label="Quick add"
        >
          <PlusIcon size={22} color="white" />
        </button>
      </div>
    </>
  )
}
