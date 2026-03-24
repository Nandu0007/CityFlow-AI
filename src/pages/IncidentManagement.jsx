import { useState } from 'react'
import { AlertTriangle, CheckCircle, Clock, MapPin, Users, Phone, ChevronDown, ChevronUp, Filter, Plus } from 'lucide-react'
import { generateIncidents, INCIDENT_TYPES } from '../data/trafficData.js'

const SEVERITY_CONFIG = {
  high: { color: 'var(--accent-red)', bg: 'var(--accent-red-dim)', label: 'High' },
  medium: { color: 'var(--accent-amber)', bg: 'var(--accent-amber-dim)', label: 'Medium' },
  low: { color: 'var(--accent-green)', bg: 'var(--accent-green-dim)', label: 'Low' },
}
const STATUS_CONFIG = {
  active: { color: 'var(--accent-red)', bg: 'var(--accent-red-dim)', label: 'Active' },
  resolving: { color: 'var(--accent-amber)', bg: 'var(--accent-amber-dim)', label: 'Resolving' },
  planned: { color: '#FFFFFF', bg: 'var(--accent-cyan-dim)', label: 'Planned' },
  resolved: { color: 'var(--accent-green)', bg: 'var(--accent-green-dim)', label: 'Resolved' },
}

const RESPONSE_LOG = [
  { time: '09:52', msg: 'INC-2406 reported via sensor array at Broadway & Park Row.', type: 'alert' },
  { time: '09:53', msg: 'AI rerouting activated — Midtown traffic diverted via Market St.', type: 'ai' },
  { time: '09:54', msg: 'Unit PD-14 dispatched to INC-2406 location.', type: 'dispatch' },
  { time: '09:56', msg: 'Signal pre-emption applied at INT-002 for emergency corridor.', type: 'ai' },
  { time: '09:59', msg: 'INC-2401 responders on scene, partial lane cleared.', type: 'update' },
  { time: '10:05', msg: 'INC-2403 marked as Resolving — tow truck en route.', type: 'update' },
  { time: '10:12', msg: 'Flooding sensor alert on Riverside Dr S — severity elevated to High.', type: 'alert' },
]

export default function IncidentManagement() {
  const [incidents, setIncidents] = useState(() => generateIncidents())
  const [expanded, setExpanded] = useState('INC-2401')
  const [filterSev, setFilterSev] = useState('All')
  const [filterStatus, setFilterStatus] = useState('All')

  const filtered = incidents.filter(i =>
    (filterSev === 'All' || i.severity === filterSev) &&
    (filterStatus === 'All' || i.status === filterStatus)
  )

  const resolve = (id) => setIncidents(prev => prev.map(i => i.id === id ? { ...i, status: 'resolved' } : i))
  const escalate = (id) => setIncidents(prev => prev.map(i => i.id === id ? { ...i, severity: 'high', status: 'active' } : i))

  return (
    <div className="animate-in">
      {/* Stats */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        {[
          { label: 'Active', value: incidents.filter(i => i.status === 'active').length, color: 'var(--accent-red)' },
          { label: 'Resolving', value: incidents.filter(i => i.status === 'resolving').length, color: 'var(--accent-amber)' },
          { label: 'Planned', value: incidents.filter(i => i.status === 'planned').length, color: '#FFFFFF' },
          { label: 'High Severity', value: incidents.filter(i => i.severity === 'high').length, color: '#ce93d8' },
        ].map(s => (
          <div key={s.label} style={{
            background: 'var(--gradient-card)', border: '1px solid var(--border-card)',
            borderRadius: 'var(--radius-sm)', padding: '10px 18px', minWidth: 110
          }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>{s.label}</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: s.color }}>{s.value}</div>
          </div>
        ))}
        <button className="btn btn-primary" style={{ marginLeft: 'auto' }}>
          <Plus size={14} /> Report Incident
        </button>
      </div>

      <div className="grid-main-side">
        {/* Incident List */}
        <div>
          {/* Filters */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <Filter size={13} color="var(--text-muted)" />
              {['All', 'high', 'medium', 'low'].map(s => (
                <button key={s} onClick={() => setFilterSev(s)} style={{
                  padding: '4px 12px', borderRadius: 16, fontSize: 11, fontWeight: 600, cursor: 'pointer', border: '1px solid',
                  background: filterSev === s ? 'var(--accent-amber-dim)' : 'var(--bg-glass)',
                  borderColor: filterSev === s ? 'var(--accent-amber)' : 'var(--border-subtle)',
                  color: filterSev === s ? 'var(--accent-amber)' : 'var(--text-muted)',
                }}>{s === 'All' ? 'All Severity' : s.charAt(0).toUpperCase() + s.slice(1)}</button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginLeft: 8 }}>
              {['All', 'active', 'resolving', 'planned'].map(s => (
                <button key={s} onClick={() => setFilterStatus(s)} style={{
                  padding: '4px 12px', borderRadius: 16, fontSize: 11, fontWeight: 600, cursor: 'pointer', border: '1px solid',
                  background: filterStatus === s ? 'var(--accent-cyan-dim)' : 'var(--bg-glass)',
                  borderColor: filterStatus === s ? '#FFFFFF' : 'var(--border-subtle)',
                  color: filterStatus === s ? '#FFFFFF' : 'var(--text-muted)',
                }}>{s === 'All' ? 'All Status' : s.charAt(0).toUpperCase() + s.slice(1)}</button>
              ))}
            </div>
          </div>

          <div className="incident-list">
            {filtered.map(inc => {
              const meta = INCIDENT_TYPES.find(t => t.type === inc.type)
              const sev = SEVERITY_CONFIG[inc.severity]
              const st = STATUS_CONFIG[inc.status]
              const isExp = expanded === inc.id

              return (
                <div key={inc.id} style={{
                  background: 'var(--gradient-card)', border: `1px solid ${isExp ? 'var(--border-accent)' : 'var(--border-card)'}`,
                  borderRadius: 'var(--radius-md)', overflow: 'hidden',
                  transition: 'all 0.3s ease',
                  boxShadow: isExp ? 'var(--shadow-glow)' : 'none'
                }}>
                  <div
                    className="incident-row"
                    style={{ cursor: 'pointer', borderRadius: 0 }}
                    onClick={() => setExpanded(isExp ? null : inc.id)}
                  >
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: `${sev.bg}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>
                      {meta?.icon}
                    </div>
                    <div className="incident-body">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                        <span style={{ fontSize: 13, fontWeight: 700 }}>{meta?.label}</span>
                        <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: 'var(--text-muted)' }}>{inc.id}</span>
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                        <span>📍 {inc.location}</span>
                        <span>🕐 {inc.time}</span>
                        <span>👥 {inc.responders} responders</span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-end', flexShrink: 0 }}>
                      <span style={{ background: sev.bg, color: sev.color, fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 10, textTransform: 'uppercase' }}>{sev.label}</span>
                      <span style={{ background: st.bg, color: st.color, fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 10 }}>{st.label}</span>
                    </div>
                    {isExp ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
                  </div>

                  {isExp && (
                    <div style={{ padding: '0 16px 16px', borderTop: '1px solid var(--border-subtle)', paddingTop: 12 }}>
                      <div className="grid-2" style={{ marginBottom: 12 }}>
                        <div style={{ padding: 12, background: 'var(--bg-glass)', borderRadius: 8 }}>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>AI Impact Analysis</div>
                          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                            Estimated delay added: <strong style={{ color: 'var(--accent-amber)' }}>+{Math.round(5 + Math.random() * 20)} min</strong>
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                            Vehicles affected: <strong style={{ color: 'var(--accent-red)' }}>{Math.round(200 + Math.random() * 800)}</strong>
                          </div>
                        </div>
                        <div style={{ padding: 12, background: 'var(--bg-glass)', borderRadius: 8 }}>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>AI Recommendation</div>
                          <div style={{ fontSize: 12, color: '#FFFFFF' }}>
                            Reroute via Northern Ring Rd. Signal pre-emption applied at 3 intersections.
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-ghost" onClick={() => escalate(inc.id)} style={{ fontSize: 12, flex: 1 }}>⬆ Escalate</button>
                        <button className="btn btn-ghost" style={{ fontSize: 12, flex: 1 }}>📋 View Report</button>
                        <button className="btn btn-primary" onClick={() => resolve(inc.id)} style={{ fontSize: 12, flex: 1 }}>✓ Mark Resolved</button>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Response Log */}
        <div>
          <div className="card">
            <div className="card-header">
              <div className="card-title"><Clock size={15} color="#FFFFFF" /> Response Log</div>
              <span className="badge badge-green">Live</span>
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {RESPONSE_LOG.map((entry, i) => (
                <div key={i} style={{
                  display: 'flex', gap: 10, padding: '10px 0',
                  borderBottom: i < RESPONSE_LOG.length - 1 ? '1px solid var(--border-subtle)' : 'none'
                }}>
                  <div style={{ textAlign: 'right', minWidth: 42, flexShrink: 0 }}>
                    <span style={{ fontSize: 10, fontFamily: 'JetBrains Mono, monospace', color: 'var(--text-muted)' }}>{entry.time}</span>
                  </div>
                  <div style={{
                    width: 8, height: 8, borderRadius: '50%', marginTop: 4, flexShrink: 0,
                    background: entry.type === 'alert' ? 'var(--accent-red)' : entry.type === 'ai' ? '#FFFFFF' : entry.type === 'dispatch' ? 'var(--accent-purple)' : 'var(--accent-amber)',
                    boxShadow: `0 0 6px ${entry.type === 'alert' ? 'var(--accent-red)' : entry.type === 'ai' ? '#FFFFFF' : 'var(--accent-purple)'}`
                  }} />
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', flex: 1, lineHeight: 1.5 }}>{entry.msg}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="card" style={{ marginTop: 16 }}>
            <div className="card-header">
              <div className="card-title">Response Metrics</div>
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: 'Avg Response Time', value: '4.2 min', pct: 72, color: '#FFFFFF' },
                { label: 'Incidents Resolved Today', value: '14/17', pct: 82, color: 'var(--accent-green)' },
                { label: 'AI Auto-Resolutions', value: '5', pct: 45, color: 'var(--accent-purple)' },
                { label: 'Citizen Reports', value: '8', pct: 30, color: 'var(--accent-amber)' },
              ].map(m => (
                <div key={m.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                    <span style={{ color: 'var(--text-muted)' }}>{m.label}</span>
                    <span style={{ color: m.color, fontWeight: 700 }}>{m.value}</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: m.pct + '%', background: m.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
