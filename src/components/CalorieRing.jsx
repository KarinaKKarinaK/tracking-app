const RADIUS = 80
const STROKE = 13
const SIZE = 200
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export default function CalorieRing({ current, goal }) {
  const progress = Math.min(current / goal, 1)
  const offset = CIRCUMFERENCE * (1 - progress)
  const isOver = current > goal
  const strokeColor = isOver ? 'var(--red)' : 'var(--orange)'
  const glowColor = isOver ? 'rgba(239,68,68,0.5)' : 'rgba(251,146,60,0.5)'
  const remaining = goal - current

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        style={{ filter: `drop-shadow(0 0 18px ${glowColor})` }}
      >
        {/* Track */}
        <circle
          cx={SIZE / 2} cy={SIZE / 2} r={RADIUS}
          fill="none"
          stroke="rgba(255,255,255,0.07)"
          strokeWidth={STROKE}
        />
        {/* Progress */}
        <circle
          cx={SIZE / 2} cy={SIZE / 2} r={RADIUS}
          fill="none"
          stroke={strokeColor}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={current === 0 ? CIRCUMFERENCE : offset}
          transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
          style={{ transition: 'stroke-dashoffset 0.7s cubic-bezier(0.4,0,0.2,1)' }}
        />
        {/* Current calories */}
        <text
          x={SIZE / 2} y={SIZE / 2 - 12}
          textAnchor="middle"
          fill="var(--text-primary)"
          fontSize="40"
          fontWeight="700"
          fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
        >
          {current}
        </text>
        {/* Goal label */}
        <text
          x={SIZE / 2} y={SIZE / 2 + 14}
          textAnchor="middle"
          fill="var(--text-secondary)"
          fontSize="13"
          fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
        >
          / {goal} kcal
        </text>
        {/* Remaining / over */}
        <text
          x={SIZE / 2} y={SIZE / 2 + 34}
          textAnchor="middle"
          fill={isOver ? 'var(--red)' : 'var(--text-muted)'}
          fontSize="11"
          fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
        >
          {isOver ? `${current - goal} over goal` : `${remaining} remaining`}
        </text>
      </svg>
    </div>
  )
}
