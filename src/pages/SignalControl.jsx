import { useState, useEffect } from 'react'
import { Settings, RefreshCw, Zap, Clock, ArrowUpDown, Brain } from 'lucide-react'
import { generateIntersectionVehicles, INTERSECTIONS } from '../data/trafficData.js'

function TrafficLight({ phase }) {
  return (
    <div className="traffic-light">
      <div className={`light-bulb red ${phase === 'red' ? 'on' : 'off'}`} />
      <div className={`light-bulb amber ${phase === 'amber' ? 'on' : 'off'}`} />
      <div className={`light-bulb green ${phase === 'green' ? 'on' : 'off'}`} />
    </div>
  )
}

function CycleBar({ cycleTime }) {
  const pct = Math.min((cycleTime / 150) * 100, 100)
  const color = cycleTime > 100 ? 'var(--accent-amber)' : cycleTime > 70 ? '#FFFFFF' : 'var(--accent-green)'
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}>
        <span style={{ color: 'var(--text-muted)' }}>Cycle Time</span>
        <span style={{ color, fontWeight: 600 }}>{cycleTime}s</span>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: pct + '%', background: color }} />
      </div>
    </div>
  )
}

function CongestionBar({ value }) {
  const pct = Math.round(value * 100)
  const color = value > 0.7 ? 'var(--accent-red)' : value > 0.4 ? 'var(--accent-amber)' : 'var(--accent-green)'
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}>
        <span style={{ color: 'var(--text-muted)' }}>Congestion</span>
        <span style={{ color, fontWeight: 600 }}>{pct}%</span>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: pct + '%', background: color }} />
      </div>
    </div>
  )
}

function AIBadge({ on }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, fontWeight: 700,
      letterSpacing: 0.5, textTransform: 'uppercase',
      color: on ? '#FFFFFF' : 'var(--text-muted)',
      background: on ? 'rgba(0,200,255,0.1)' : 'rgba(255,255,255,0.05)',
      border: `1px solid ${on ? 'rgba(0,200,255,0.3)' : 'rgba(255,255,255,0.08)'}`,
      borderRadius: 4, padding: '2px 8px'
    }}>
      <Brain size={10} /> {on ? 'AI Active' : 'Manual'}
    </div>
  )
}

import { TrafficContext } from '../context/TrafficContext.jsx'
import { useContext } from 'react'

export default function SignalControl() {
  const { intersections, setIntersections, autoRefresh, setAutoRefresh } = useContext(TrafficContext)
  const [selected, setSelected] = useState(null)
  const [filterZone, setFilterZone] = useState('All')

  const zones = ['All', ...new Set(INTERSECTIONS.map(i => i.zone))]
  const filtered = intersections.filter(i => filterZone === 'All' || i.zone === filterZone)

  const aiCount = intersections.filter(i => i.aiOptimized).length
  const redCount = intersections.filter(i => i.congestion > 0.7).length
  const avgCycle = Math.round(intersections.reduce((s, i) => s + i.cycleTime, 0) / intersections.length)

  return (
    <div className="animate-in">
      {/* Summary Strip */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        {[
          { label: 'AI Optimized', value: aiCount + '/' + intersections.length, color: '#FFFFFF' },
          { label: 'Congested', value: redCount, color: 'var(--accent-red)' },
          { label: 'Avg Cycle Time', value: avgCycle + 's', color: 'var(--accent-amber)' },
          { label: 'Auto-Refresh', value: autoRefresh ? 'ON' : 'OFF', color: autoRefresh ? 'var(--accent-green)' : 'var(--text-muted)' },
        ].map(s => (
          <div key={s.label} style={{
            background: 'var(--gradient-card)', border: '1px solid var(--border-card)',
            borderRadius: 'var(--radius-sm)', padding: '10px 16px',
            display: 'flex', flexDirection: 'column', gap: 2, minWidth: 120
          }}>
            <span style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>{s.label}</span>
            <span style={{ fontSize: 18, fontWeight: 800, color: s.color }}>{s.value}</span>
          </div>
        ))}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
          <div className="toggle-wrap" onClick={() => setAutoRefresh(x => !x)}>
            <div className={`toggle ${autoRefresh ? 'on' : ''}`} />
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Live Update</span>
          </div>
          <button className="btn btn-ghost" onClick={() => setIntersections(generateIntersectionVehicles())} style={{ gap: 6 }}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button className="btn btn-primary" style={{ gap: 6 }}>
            <Zap size={14} /> Optimize All
          </button>
        </div>
      </div>

      {/* Zone Filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {zones.map(z => (
          <button
            key={z}
            onClick={() => setFilterZone(z)}
            style={{
              padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer',
              border: '1px solid', transition: 'all 0.2s',
              background: filterZone === z ? 'var(--accent-cyan-dim)' : 'var(--bg-glass)',
              borderColor: filterZone === z ? '#FFFFFF' : 'var(--border-subtle)',
              color: filterZone === z ? '#FFFFFF' : 'var(--text-secondary)',
            }}
          >{z}</button>
        ))}
      </div>

      {/* Intersection Grid */}
      <div className="intersection-grid">
        {filtered.map(int => (
          <div
            key={int.id}
            className="intersection-card"
            onClick={() => setSelected(selected?.id === int.id ? null : int)}
            style={selected?.id === int.id ? { borderColor: '#FFFFFF', boxShadow: 'var(--shadow-glow)' } : {}}
          >
            <div className="intersection-header">
              <div>
                <div className="intersection-name">{int.name}</div>
                <div className="intersection-id">{int.id} · {int.zone}</div>
              </div>
              <TrafficLight phase={int.phase} />
            </div>

            <div className="vehicle-count">
              <span style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)' }}>{int.vehicles}</span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>vehicles</span>
              <div className="vehicle-bar" style={{ marginLeft: 4 }}>
                <div className="vehicle-fill" style={{
                  width: Math.min((int.vehicles / 500) * 100, 100) + '%',
                  background: int.congestion > 0.7 ? 'var(--accent-red)' : int.congestion > 0.4 ? 'var(--accent-amber)' : 'var(--accent-green)'
                }} />
              </div>
            </div>

            <CycleBar cycleTime={int.cycleTime} />
            <CongestionBar value={int.congestion} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <AIBadge on={int.aiOptimized} />
              <span className={`badge ${int.priority === 'high' ? 'badge-red' : int.priority === 'medium' ? 'badge-amber' : 'badge-cyan'}`}>
                {int.priority}
              </span>
            </div>

            {/* Expanded Panel */}
            {selected?.id === int.id && (
              <div style={{
                marginTop: 8, paddingTop: 12, borderTop: '1px solid var(--border-subtle)',
                display: 'flex', flexDirection: 'column', gap: 8
              }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Controls</div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {['green', 'amber', 'red'].map(ph => (
                    <button key={ph} className="btn btn-ghost" style={{ fontSize: 11, padding: '4px 10px', flex: 1 }}
                      onClick={e => { e.stopPropagation(); setIntersections(prev => prev.map(i => i.id === int.id ? { ...i, phase: ph, overridden: true } : i)) }}>
                      {ph.charAt(0).toUpperCase() + ph.slice(1)}
                    </button>
                  ))}
                </div>
                <button className="btn btn-primary" style={{ fontSize: 11, width: '100%' }}
                  onClick={e => { e.stopPropagation(); setIntersections(prev => prev.map(i => i.id === int.id ? { ...i, aiOptimized: true, congestion: Math.max(i.congestion - 0.2, 0.05) } : i)) }}>
                  <Brain size={12} /> Apply AI Optimization
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
