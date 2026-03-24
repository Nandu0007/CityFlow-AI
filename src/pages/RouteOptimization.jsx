import { useState, useEffect } from 'react'
import {
  MapPin, Clock, TrendingUp, ChevronRight, RotateCcw, Navigation,
  AlertTriangle, Zap, Car, Truck, Bus, Bike
} from 'lucide-react'
import { INTERSECTIONS, ROUTES } from '../data/trafficData.js'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area
} from 'recharts'

const VEHICLE_TYPES = [
  { id: 'car', label: 'Car', icon: Car, speed: 50 },
  { id: 'truck', label: 'Truck', icon: Truck, speed: 40 },
  { id: 'bus', label: 'Bus', icon: Bus, speed: 35 },
  { id: 'bike', label: 'Motorcycle', icon: Bike, speed: 60 },
]

const PRIORITY_TYPES = [
  { id: 'fastest', label: '⚡ Fastest', color: '#FFFFFF' },
  { id: 'eco', label: '🌿 Eco-Friendly', color: 'var(--accent-green)' },
  { id: 'balanced', label: '⚖ Balanced', color: 'var(--accent-amber)' },
]

function generateRoute(from, to, priority, veh) {
  const mid = INTERSECTIONS[Math.floor(Math.random() * INTERSECTIONS.length)]
  const base = 10 + Math.random() * 15
  const delay = priority === 'fastest' ? 0 : priority === 'eco' ? 3 : 1
  const speed = VEHICLE_TYPES.find(v => v.id === veh)?.speed || 50
  const dist = 5 + Math.random() * 12
  const time = Math.round((dist / speed) * 60 + delay + Math.random() * 5)
  const congestScore = Math.random()
  const steps = [
    { int: from, action: 'Depart', time: '0 min', light: 'green' },
    { int: mid.name, action: `Turn right onto ${mid.name.split(' ')[0]} Blvd`, time: `${Math.round(time * 0.35)} min`, light: Math.random() > 0.5 ? 'green' : 'amber' },
    { int: to, action: 'Arrive at destination', time: `${time} min`, light: 'green' },
  ]
  const hourly = Array.from({ length: 10 }, (_, i) => ({
    time: `+${i * 5}m`,
    congestion: Math.round(20 + Math.random() * 60),
  }))
  return { dist: dist.toFixed(1), time, congestScore, steps, hourly, savedTime: Math.round(3 + Math.random() * 8), co2: Math.round(dist * 0.12 * 100) / 100 }
}

const CUSTOM_TOOLTIP = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'rgba(6,11,20,0.95)', border: '1px solid rgba(0,200,255,0.2)', borderRadius: 8, padding: '8px 12px', fontSize: 12 }}>
      <p style={{ color: 'var(--text-muted)', marginBottom: 2 }}>{label}</p>
      {payload.map(p => <p key={p.dataKey} style={{ color: p.color, fontWeight: 600 }}>{p.value}%</p>)}
    </div>
  )
}

export default function RouteOptimization() {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [priority, setPriority] = useState('fastest')
  const [vehicle, setVehicle] = useState('car')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [alternatives, setAlternatives] = useState([])

  const places = [
    'Central Station', 'City Airport', 'General Hospital', 'City Hall',
    'Harbor Terminal', 'University Campus', 'Shopping Mall', 'Industrial Zone',
    'Civic Plaza', 'North Park Gate', 'Stadium', 'Tech Business Park',
    ...INTERSECTIONS.map(i => i.name)
  ]

  const calculate = () => {
    if (!from || !to || from === to) return
    setLoading(true)
    setTimeout(() => {
      const main = generateRoute(from, to, priority, vehicle)
      const alts = [
        { label: 'Via Ring Rd', ...generateRoute(from, to, 'balanced', vehicle) },
        { label: 'Via Harbor Blvd', ...generateRoute(from, to, 'eco', vehicle) },
      ]
      setResult(main)
      setAlternatives(alts)
      setLoading(false)
    }, 900)
  }

  return (
    <div className="animate-in">
      {/* Input Panel */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">
          <div className="card-title"><Navigation size={15} color="#FFFFFF" /> AI Route Planner</div>
          <span className="badge badge-purple">AI-Powered</span>
        </div>
        <div className="card-body">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
            <div>
              <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>🟢 Origin</label>
              <select value={from} onChange={e => setFrom(e.target.value)}
                style={{ width: '100%', background: 'var(--bg-glass)', border: '1px solid var(--border-card)', borderRadius: 10, padding: '9px 12px', color: from ? 'var(--text-primary)' : 'var(--text-muted)', fontSize: 13, outline: 'none', cursor: 'pointer' }}>
                <option value="">Select origin…</option>
                {places.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>🔴 Destination</label>
              <select value={to} onChange={e => setTo(e.target.value)}
                style={{ width: '100%', background: 'var(--bg-glass)', border: '1px solid var(--border-card)', borderRadius: 10, padding: '9px 12px', color: to ? 'var(--text-primary)' : 'var(--text-muted)', fontSize: 13, outline: 'none', cursor: 'pointer' }}>
                <option value="">Select destination…</option>
                {places.filter(p => p !== from).map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
          </div>

          {/* Vehicle type */}
          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 8 }}>Vehicle Type</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {VEHICLE_TYPES.map(v => (
                <button key={v.id} onClick={() => setVehicle(v.id)} style={{
                  flex: 1, padding: '8px 4px', borderRadius: 10, cursor: 'pointer', border: '1px solid',
                  background: vehicle === v.id ? 'var(--accent-cyan-dim)' : 'var(--bg-glass)',
                  borderColor: vehicle === v.id ? '#FFFFFF' : 'var(--border-subtle)',
                  color: vehicle === v.id ? '#FFFFFF' : 'var(--text-muted)',
                  fontSize: 11, fontWeight: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                  transition: 'all 0.2s'
                }}>
                  <v.icon size={16} />
                  {v.label}
                </button>
              ))}
            </div>
          </div>

          {/* Priority */}
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 8 }}>Route Priority</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {PRIORITY_TYPES.map(p => (
                <button key={p.id} onClick={() => setPriority(p.id)} style={{
                  flex: 1, padding: '8px 6px', borderRadius: 10, cursor: 'pointer', border: '1px solid',
                  background: priority === p.id ? 'rgba(255,255,255,0.05)' : 'var(--bg-glass)',
                  borderColor: priority === p.id ? p.color : 'var(--border-subtle)',
                  color: priority === p.id ? p.color : 'var(--text-muted)',
                  fontSize: 12, fontWeight: 600, transition: 'all 0.2s'
                }}>{p.label}</button>
              ))}
            </div>
          </div>

          <button className="btn btn-primary" onClick={calculate}
            disabled={!from || !to || from === to || loading}
            style={{ width: '100%', justifyContent: 'center', gap: 8, opacity: (!from || !to || from === to) ? 0.5 : 1 }}>
            {loading ? <><RotateCcw size={14} style={{ animation: 'spin 1s linear infinite' }} /> Calculating optimal route…</> : <><Zap size={14} /> Calculate AI-Optimized Route</>}
          </button>
        </div>
      </div>

      {result && (
        <div className="grid-main-side" style={{ marginBottom: 16 }}>
          {/* Main Route Result */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Route summary */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(0,200,255,0.08), rgba(41,121,255,0.08))',
              border: '1px solid rgba(0,200,255,0.25)', borderRadius: 'var(--radius-md)', padding: 16
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#FFFFFF' }}>
                  🔵 Recommended Route
                </div>
                <span className="badge badge-green">AI Optimal</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
                {[
                  { label: 'Distance', value: result.dist + ' km', color: '#FFFFFF' },
                  { label: 'Est. Time', value: result.time + ' min', color: 'var(--accent-green)' },
                  { label: 'AI Saved', value: '-' + result.savedTime + ' min', color: 'var(--accent-purple)' },
                  { label: 'CO₂ Saved', value: result.co2 + ' kg', color: '#81c995' },
                ].map(s => (
                  <div key={s.label} style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 18, fontWeight: 800, color: s.color }}>{s.value}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Turn-by-turn */}
            <div className="card">
              <div className="card-header"><div className="card-title">🗺 Turn-by-Turn Directions</div></div>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {result.steps.map((step, i) => (
                  <div key={i} style={{
                    display: 'flex', gap: 12, padding: '12px 0',
                    borderBottom: i < result.steps.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                    alignItems: 'flex-start'
                  }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                      background: step.light === 'green' ? 'var(--accent-green-dim)' : 'var(--accent-amber-dim)',
                      border: `2px solid ${step.light === 'green' ? 'var(--accent-green)' : 'var(--accent-amber)'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 12, fontWeight: 800, color: step.light === 'green' ? 'var(--accent-green)' : 'var(--accent-amber)'
                    }}>{i + 1}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{step.action}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>via {step.int}</div>
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', flexShrink: 0 }}>{step.time}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Congestion forecast along route */}
            <div className="card">
              <div className="card-header">
                <div className="card-title">📉 Congestion Forecast Along Route</div>
                <span className="badge badge-cyan">Next 45 min</span>
              </div>
              <div className="card-body">
                <ResponsiveContainer width="100%" height={160}>
                  <AreaChart data={result.hourly} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#FFFFFF" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#FFFFFF" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="time" stroke="var(--text-muted)" tick={{ fontSize: 10 }} />
                    <YAxis domain={[0, 100]} stroke="var(--text-muted)" tick={{ fontSize: 10 }} unit="%" />
                    <Tooltip content={<CUSTOM_TOOLTIP />} />
                    <Area type="monotone" dataKey="congestion" name="Congestion" stroke="#FFFFFF" strokeWidth={2} fill="url(#cg)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Alternative routes + live routes table */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card">
              <div className="card-header"><div className="card-title">Alternatives</div></div>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {alternatives.map((alt, i) => (
                  <div key={i} style={{ background: 'var(--bg-glass)', border: '1px solid var(--border-subtle)', borderRadius: 10, padding: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <span style={{ fontSize: 13, fontWeight: 700 }}>{alt.label}</span>
                      <span style={{ fontSize: 12, color: 'var(--accent-amber)', fontWeight: 600 }}>{alt.time} min</span>
                    </div>
                    <div style={{ display: 'flex', gap: 12, fontSize: 11, color: 'var(--text-muted)' }}>
                      <span>📍 {alt.dist} km</span>
                      <span>🌿 -{alt.co2} kg CO₂</span>
                    </div>
                    <div style={{ marginTop: 8 }}>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: Math.round(alt.congestScore * 100) + '%', background: alt.congestScore > 0.6 ? 'var(--accent-red)' : 'var(--accent-amber)' }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Route Status */}
            <div className="card">
              <div className="card-header"><div className="card-title">📡 Live Network Routes</div></div>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {ROUTES.map(r => (
                  <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                    <div style={{
                      width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
                      background: r.status === 'clear' ? 'var(--accent-green)' : r.status === 'congested' ? 'var(--accent-red)' : 'var(--accent-amber)'
                    }} />
                    <div style={{ flex: 1, min: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.name}</div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{r.from} → {r.to}</div>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: r.status === 'clear' ? 'var(--accent-green)' : r.status === 'congested' ? 'var(--accent-red)' : 'var(--accent-amber)', flexShrink: 0 }}>
                      {r.avgTime}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Default routes table when no calculation */}
      {!result && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">📡 Current Network Status</div>
            <span className="badge badge-green">Live</span>
          </div>
          <div className="card-body">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Route</th>
                  <th>From → To</th>
                  <th>Distance</th>
                  <th>Avg Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {ROUTES.map(r => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{r.name}</td>
                    <td>{r.from} → {r.to}</td>
                    <td>{r.distance}</td>
                    <td style={{ fontFamily: 'JetBrains Mono, monospace', color: '#FFFFFF' }}>{r.avgTime}</td>
                    <td>
                      <span className={`badge badge-${r.status === 'clear' ? 'green' : r.status === 'congested' ? 'red' : 'amber'}`}>
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
