export default function ProteinBar({ current, goal }) {
  const pct = Math.min((current / goal) * 100, 100)
  const isReached = current >= goal

  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span className="label">Protein</span>
        <span style={{
          fontSize: '0.82rem',
          fontWeight: 600,
          color: isReached ? 'var(--purple)' : 'var(--text-secondary)',
          transition: 'color 0.3s',
        }}>
          {current}g <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>/ {goal}g</span>
        </span>
      </div>
      <div style={{
        height: 10,
        borderRadius: 100,
        background: 'rgba(255,255,255,0.07)',
        overflow: 'hidden',
      }}>
        <div style={{
          height: '100%',
          width: `${pct}%`,
          borderRadius: 100,
          background: 'linear-gradient(90deg, var(--purple-dark), var(--purple))',
          boxShadow: isReached ? '0 0 16px var(--purple-glow)' : 'none',
          transition: 'width 0.7s cubic-bezier(0.4,0,0.2,1)',
        }} />
      </div>
      {isReached && (
        <p style={{ fontSize: '0.68rem', color: 'var(--purple)', marginTop: 5, textAlign: 'right' }}>
          ✓ Goal reached
        </p>
      )}
    </div>
  )
}
