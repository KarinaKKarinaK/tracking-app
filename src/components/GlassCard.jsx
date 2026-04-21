export default function GlassCard({ children, className = '', variant = 'default', style, onClick }) {
  return (
    <div
      className={`glass-card glass-card-${variant} ${className}`}
      style={style}
      onClick={onClick}
    >
      {children}
    </div>
  )
}
