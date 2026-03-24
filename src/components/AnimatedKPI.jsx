import { useState, useEffect, useRef } from 'react'

// Counts from 0 to target over duration ms with easing
function useCountUp(target, duration = 900, deps = []) {
  const [value, setValue] = useState(0)
  const startTime = useRef(null)
  const frameRef = useRef(null)

  useEffect(() => {
    startTime.current = null
    const animate = (ts) => {
      if (!startTime.current) startTime.current = ts
      const progress = Math.min((ts - startTime.current) / duration, 1)
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(Math.round(eased * target))
      if (progress < 1) frameRef.current = requestAnimationFrame(animate)
    }
    frameRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frameRef.current)
  }, [target, duration, ...deps])

  return value
}

export function AnimatedNumber({ value, duration = 900, suffix = '', prefix = '', className = '' }) {
  const counted = useCountUp(typeof value === 'number' ? value : parseFloat(value) || 0, duration)
  return (
    <span className={className}>
      {prefix}{counted}{suffix}
    </span>
  )
}

export default function AnimatedKPI({ value, label, color, icon, trend, trendLabel, accentClass, delay = 0 }) {
  const [visible, setVisible] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay)
    return () => clearTimeout(t)
  }, [delay])

  const numVal = typeof value === 'number' ? value : parseFloat(String(value).replace(/[^0-9.]/g, '')) || 0
  const suffix = typeof value === 'string' ? String(value).replace(/[0-9.]/g, '') : ''
  const counted = useCountUp(visible ? numVal : 0, 950, [visible])

  return (
    <div
      ref={ref}
      className={`kpi-card ${accentClass || ''}`}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(16px)',
        transition: `opacity 0.5s ease ${delay}ms, transform 0.5s cubic-bezier(0.22,1,0.36,1) ${delay}ms`,
      }}
    >
      <div className={`kpi-icon ${accentClass || ''}`}>{icon}</div>
      <div
        className="kpi-value kpi-number-pop"
        style={{ animationDelay: `${delay + 200}ms` }}
      >
        {counted}{suffix}
      </div>
      <div className="kpi-label" style={{ color }}>{label}</div>
      {trend && (
        <div className={`kpi-trend ${trend > 0 ? 'up' : trend < 0 ? 'down' : 'neutral'}`}>
          {trend > 0 ? '↑' : trend < 0 ? '↓' : '→'} {Math.abs(trend)}%
          {trendLabel && <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}> {trendLabel}</span>}
        </div>
      )}
    </div>
  )
}
