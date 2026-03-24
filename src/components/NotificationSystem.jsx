import { useState, useEffect, createContext, useContext, useCallback } from 'react'
import { X, CheckCircle, AlertTriangle, Info, Zap } from 'lucide-react'

const NotificationContext = createContext(null)

export function useNotifications() {
  return useContext(NotificationContext)
}

const ICONS = {
  success: <CheckCircle size={16} color="#00e676" />,
  danger: <AlertTriangle size={16} color="#ff3d57" />,
  info: <Info size={16} color="#00c8ff" />,
  warning: <AlertTriangle size={16} color="#ffc107" />,
  ai: <Zap size={16} color="#ce93d8" />,
}

const COLORS = {
  success: { border: 'rgba(0,230,118,0.3)', glow: 'rgba(0,230,118,0.1)' },
  danger: { border: 'rgba(255,61,87,0.4)', glow: 'rgba(255,61,87,0.1)' },
  info: { border: 'rgba(0,200,255,0.3)', glow: 'rgba(0,200,255,0.1)' },
  warning: { border: 'rgba(255,193,7,0.35)', glow: 'rgba(255,193,7,0.08)' },
  ai: { border: 'rgba(206,147,216,0.3)', glow: 'rgba(206,147,216,0.08)' },
}

function Toast({ id, type, title, message, onDismiss }) {
  const [visible, setVisible] = useState(false)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true))
    const t = setTimeout(() => dismiss(), 5500)
    return () => clearTimeout(t)
  }, [])

  const dismiss = useCallback(() => {
    setLeaving(true)
    setTimeout(() => onDismiss(id), 350)
  }, [id, onDismiss])

  const c = COLORS[type] || COLORS.info

  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 10,
      background: `rgba(8,15,30,0.96)`,
      border: `1px solid ${c.border}`,
      borderRadius: 12,
      padding: '12px 14px',
      minWidth: 300, maxWidth: 360,
      boxShadow: `0 8px 30px rgba(0,0,0,0.5), 0 0 20px ${c.glow}`,
      backdropFilter: 'blur(20px)',
      opacity: visible && !leaving ? 1 : 0,
      transform: visible && !leaving ? 'translateX(0)' : 'translateX(30px)',
      transition: 'all 0.35s cubic-bezier(0.34,1.56,0.64,1)',
      cursor: 'default',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Progress bar */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 2,
        background: `linear-gradient(90deg, ${c.border.replace('0.', '0.7').replace('0.1', '0.5')}, transparent)`,
        animation: 'toastProgress 5.5s linear forwards',
      }} />
      <div style={{ flex: 0 }}>{ICONS[type]}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 2 }}>{title}</div>
        {message && <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.4 }}>{message}</div>}
      </div>
      <button onClick={dismiss} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 2, flexShrink: 0 }}>
        <X size={13} />
      </button>
    </div>
  )
}

// Inject keyframes for toast progress
const style = document.createElement('style')
style.textContent = `
@keyframes toastProgress {
  from { transform: scaleX(1); transform-origin: left; }
  to { transform: scaleX(0); transform-origin: left; }
}
`
document.head.appendChild(style)

let _notify = null
export function notify(type, title, message) {
  if (_notify) _notify(type, title, message)
}

export function NotificationProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const push = useCallback((type, title, message) => {
    const id = Date.now() + Math.random()
    setToasts(prev => [...prev.slice(-4), { id, type, title, message }])
  }, [])

  const dismiss = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  useEffect(() => { _notify = push }, [push])

  // Simulate real-time alerts
  useEffect(() => {
    const events = [
      { delay: 6000, type: 'danger', title: 'New Incident Detected', message: 'Vehicle breakdown on Airport Rd km 7.2 — AI rerouting active' },
      { delay: 14000, type: 'ai', title: 'AI Optimization Applied', message: 'INT-005 cycle time reduced by 18s — congestion down 31%' },
      { delay: 22000, type: 'success', title: 'Network Optimization', message: 'Routing paths optimized. Node 7 latency reduced to 20ms.' },
      { delay: 32000, type: 'success', title: 'INC-2403 Resolved', message: 'Vehicle breakdown cleared. Lane fully reopened.' },
      { delay: 42000, type: 'info', title: 'Peak Hour Approaching', message: 'AI predicts surge at 17:30. Signal pre-configuration started.' },
      { delay: 55000, type: 'danger', title: 'Emergency Corridor Active', message: 'AMB-04 dispatched. 3 intersections cleared on Civic Ave.' },
    ]
    const timers = events.map(({ delay, type, title, message }) =>
      setTimeout(() => push(type, title, message), delay)
    )
    return () => timers.forEach(clearTimeout)
  }, [push])

  return (
    <NotificationContext.Provider value={push}>
      {children}
      <div style={{
        position: 'fixed', top: 76, right: 20, zIndex: 2000,
        display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-end',
        pointerEvents: 'none',
      }}>
        {toasts.map(t => (
          <div key={t.id} style={{ pointerEvents: 'all' }}>
            <Toast {...t} onDismiss={dismiss} />
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  )
}
