import { useState, useEffect, useRef } from 'react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import {
  Car, AlertTriangle, Zap, Wind, TrendingUp,
  Map, Activity, Brain
} from 'lucide-react'
import {
  generateFlowData, generateIntersectionVehicles,
  AI_RECOMMENDATIONS, generateIncidents, INCIDENT_TYPES
} from '../data/trafficData.js'
import AnimatedKPI from '../components/AnimatedKPI.jsx'

const CUSTOM_TOOLTIP = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'rgba(6,11,20,0.95)', border: '1px solid rgba(0,200,255,0.2)', borderRadius: 8, padding: '10px 14px', fontSize: 12 }}>
      <p style={{ color: 'var(--text-muted)', marginBottom: 4 }}>{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.color, fontWeight: 600 }}>
          {p.name}: {p.value?.toLocaleString()}
        </p>
      ))}
    </div>
  )
}

function TrafficMap({ intersections }) {
  // Simplified SVG city map representation
  const zones = [
    { label: 'Downtown', x: 260, y: 200, w: 160, h: 100, color: 'rgba(0,200,255,0.08)' },
    { label: 'Midtown', x: 160, y: 130, w: 130, h: 90, color: 'rgba(0,230,118,0.06)' },
    { label: 'Harbor', x: 360, y: 270, w: 120, h: 80, color: 'rgba(41,121,255,0.06)' },
    { label: 'North', x: 130, y: 50, w: 140, h: 90, color: 'rgba(156,39,176,0.06)' },
  ]
  const roads = [
    { x1: 100, y1: 200, x2: 550, y2: 200 }, // Main horizontal
    { x1: 100, y1: 280, x2: 550, y2: 280 }, // 2nd horizontal
    { x1: 200, y1: 50, x2: 200, y2: 380 },  // Main vertical
    { x1: 340, y1: 50, x2: 340, y2: 380 },  // 2nd vertical
    { x1: 430, y1: 100, x2: 430, y2: 380 }, // 3rd vertical
    { x1: 100, y1: 130, x2: 550, y2: 130 }, // 3rd horizontal
  ]
  return (
    <div className="map-container" style={{ height: 340 }}>
      <div className="map-overlay" />
      <svg width="100%" height="100%" viewBox="0 0 580 370" style={{ position: 'absolute', inset: 0 }}>
        {/* Zone fills */}
        {zones.map(z => (
          <g key={z.label}>
            <rect x={z.x} y={z.y} width={z.w} height={z.h} rx={8} fill={z.color} stroke="rgba(255,255,255,0.05)" />
            <text x={z.x + z.w / 2} y={z.y + 14} textAnchor="middle" fill="rgba(255,255,255,0.2)" fontSize={10} fontFamily="Inter">{z.label}</text>
          </g>
        ))}
        {/* Roads */}
        {roads.map((r, i) => (
          <line key={i} x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} stroke="rgba(255,255,255,0.08)" strokeWidth={8} strokeLinecap="round" />
        ))}
        {roads.map((r, i) => (
          <line key={'lane' + i} x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} stroke="rgba(255,200,0,0.15)" strokeWidth={1} strokeDasharray="6 8" />
        ))}
        {/* Intersections */}
        {intersections.slice(0, 8).map((int, i) => {
          const positions = [
            [200, 200], [340, 200], [200, 130], [340, 130],
            [430, 280], [200, 80], [340, 80], [430, 200],
          ]
          const [cx, cy] = positions[i] || [200, 200]
          const glowColor = int.congestion > 0.7 ? '#cf6f6f' : int.congestion > 0.4 ? '#c8a96e' : '#6fcf97'
          return (
            <g key={int.id}>
              <circle cx={cx} cy={cy} r={14} fill="rgba(6,11,20,0.9)" stroke={glowColor} strokeWidth={2} />
              <circle cx={cx} cy={cy} r={8} fill={glowColor} opacity={0.9} />
              <circle cx={cx} cy={cy} r={20} fill={glowColor} opacity={0.1} />
            </g>
          )
        })}
        {/* Emergency vehicle */}
        <g>
          <circle cx={280} cy={200} r={10} fill="#cf6f6f" opacity={0.9} />
          <text x={280} y={204} textAnchor="middle" fontSize={10}>🚑</text>
          <circle cx={280} cy={200} r={22} fill="#cf6f6f" opacity={0.1} />
        </g>
        {/* Legend */}
        <g transform="translate(20, 330)">
          {[['#6fcf97', 'Clear'], ['#c8a96e', 'Moderate'], ['#cf6f6f', 'Congested']].map(([c, l], i) => (
            <g key={l} transform={`translate(${i * 100}, 0)`}>
              <circle cx={6} cy={6} r={5} fill={c} />
              <text x={16} y={10} fill="rgba(255,255,255,0.4)" fontSize={10} fontFamily="Inter">{l}</text>
            </g>
          ))}
        </g>
      </svg>
      <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ background: 'rgba(0,200,255,0.1)', border: '1px solid rgba(0,200,255,0.2)', borderRadius: 6, padding: '4px 10px', fontSize: 11, color: '#FFFFFF' }}>
          🛰 Live Feed
        </div>
        <div style={{ background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, padding: '4px 10px', fontSize: 10, color: 'var(--text-muted)' }}>
          AI Overlay ON
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [flowData, setFlowData] = useState(() => generateFlowData(12))
  const [intersections, setIntersections] = useState(() => generateIntersectionVehicles())
  const [incidents] = useState(() => generateIncidents())
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const t = setInterval(() => {
      setTick(x => x + 1)
      setIntersections(generateIntersectionVehicles())
    }, 600)
    return () => clearInterval(t)
  }, [])

  const totalVehicles = intersections.reduce((s, i) => s + i.vehicles, 0)
  const congested = intersections.filter(i => i.congestion > 0.7).length
  const activeIncidents = incidents.filter(i => i.status === 'active').length
  const aiOptimized = intersections.filter(i => i.aiOptimized).length

  return (
    <div className="animate-in">
      {/* Tesla HUD Status Strip */}
      <div style={{
        display: 'flex', gap: 0, marginBottom: 18,
        background: 'rgba(8,13,20,0.95)', border: '1px solid rgba(80,202,255,0.15)',
        borderRadius: 12, overflow: 'hidden', position: 'relative'
      }}>
        <div className="scan-line" style={{ top: 0 }} />
        {[
          { label: 'NETWORK LOAD', value: `${Math.round(totalVehicles / 180)}%`, color: '#50caff' },
          { label: 'AI SIGNALS', value: `${aiOptimized}/12`, color: '#57e888' },
          { label: 'INCIDENTS', value: activeIncidents, color: '#cf6f6f' },
          { label: 'CONGESTED', value: congested, color: '#ffb347' },
          { label: 'PREDICT ACC', value: '94.2%', color: '#ce93d8' },
          { label: 'THROUGHPUT', value: `${1020 + Math.floor(Math.random() * 85)} REQ/S`, color: '#50caff' },
          { label: 'SYSTEM', value: 'NOMINAL', color: '#57e888' },
        ].map((s, i) => (
          <div key={s.label} className="tesla-stat" style={{ flex: i === 5 ? 1.5 : 1 }}>
            <div className="tesla-stat-value" style={{ color: s.color, fontSize: typeof s.value === 'string' && s.value.length > 4 ? 16 : 22 }}>{s.value}</div>
            <div className="tesla-stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* KPI Cards — animated count-up with stagger */}
      <div className="kpi-grid stagger">
        <AnimatedKPI value={totalVehicles} label="Vehicles in Network" accentClass="cyan" color="#FFFFFF" icon={<Car size={22} color="#FFFFFF" />} trend={8.3} trendLabel="from yesterday" delay={0} />
        <AnimatedKPI value={activeIncidents} label="Active Incidents" accentClass="red" color="var(--accent-red)" icon={<AlertTriangle size={22} color="var(--accent-red)" />} trend={-2} trendLabel="resolved this hour" delay={60} />
        <AnimatedKPI value={aiOptimized} label="AI-Optimized Signals" accentClass="green" color="var(--accent-green)" icon={<Zap size={22} color="var(--accent-green)" />} trend={0} trendLabel="all AI active" delay={120} />
        <AnimatedKPI value={congested} label="Congested Zones" accentClass="amber" color="var(--accent-amber)" icon={<Wind size={22} color="var(--accent-amber)" />} trend={0} trendLabel="updated 4s" delay={180} />
        <AnimatedKPI value={94} suffix="%" label="AI Prediction Accuracy" accentClass="purple" color="#ce93d8" icon={<Brain size={22} color="#ce93d8" />} trend={1.2} trendLabel="this week" delay={240} />
      </div>

      {/* Map + Incidents */}
      <div className="grid-main-side" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-header">
            <div className="card-title"><Map size={16} color="#FFFFFF" /> Live City Traffic Map</div>
            <span className="badge badge-green">● LIVE</span>
          </div>
          <div className="card-body" style={{ padding: '12px' }}>
            <TrafficMap intersections={intersections} />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* AI Recommendations */}
          <div className="card">
            <div className="card-header">
              <div className="card-title"><Brain size={16} color="#FFFFFF" /> AI Recommendations</div>
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {AI_RECOMMENDATIONS.map(rec => (
                <div key={rec.id} className="ai-rec" style={rec.priority === 'high' ? { borderColor: 'rgba(255,61,87,0.3)', background: 'rgba(255,61,87,0.05)' } : {}}>
                  <div className="ai-rec-icon">{rec.priority === 'high' ? '🔴' : rec.priority === 'medium' ? '🟡' : '🟢'}</div>
                  <div className="ai-rec-text">
                    <h4 style={{ color: rec.priority === 'high' ? 'var(--accent-red)' : rec.priority === 'medium' ? 'var(--accent-amber)' : 'var(--accent-green)' }}>
                      {rec.title}
                    </h4>
                    <p>{rec.detail}</p>
                    <p style={{ marginTop: 4, color: 'var(--text-muted)', fontSize: 11 }}>Confidence: {rec.confidence}%</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Incidents */}
          <div className="card">
            <div className="card-header">
              <div className="card-title"><AlertTriangle size={16} color="var(--accent-red)" /> Recent Incidents</div>
              <span className="badge badge-red">{activeIncidents} Active</span>
            </div>
            <div className="card-body incident-list">
              {incidents.slice(0, 4).map(inc => {
                const meta = INCIDENT_TYPES.find(t => t.type === inc.type) || INCIDENT_TYPES[0]
                return (
                  <div key={inc.id} className="incident-row">
                    <div className={`incident-icon-wrap`} style={{ background: `var(--accent-${meta.color}-dim)` }}>
                      {meta.icon}
                    </div>
                    <div className="incident-body">
                      <div className="incident-title">{meta.label}</div>
                      <div className="incident-meta">{inc.location} · {inc.time}</div>
                    </div>
                    <span className={`badge badge-${inc.status === 'active' ? 'red' : inc.status === 'resolving' ? 'amber' : 'cyan'}`}>
                      {inc.status}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Traffic Flow Chart */}
      <div className="card">
        <div className="card-header">
          <div className="card-title"><Activity size={16} color="#FFFFFF" /> Traffic Flow — Last 12 Hours</div>
          <span className="badge badge-cyan">Live</span>
        </div>
        <div className="card-body">
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={flowData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="flowGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FFFFFF" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#FFFFFF" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="baseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#888888" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#888888" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="time" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
              <YAxis stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
              <Tooltip content={<CUSTOM_TOOLTIP />} />
              <Area type="monotone" dataKey="baseline" name="Baseline" stroke="#888888" strokeWidth={1.5} fill="url(#baseGrad)" strokeDasharray="5 5" />
              <Area type="monotone" dataKey="vehicles" name="Actual Flow" stroke="#FFFFFF" strokeWidth={2} fill="url(#flowGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
