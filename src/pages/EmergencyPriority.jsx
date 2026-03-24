import { useState, useEffect } from 'react'
import { Siren, MapPin, Clock, ChevronRight, CheckCircle, Radio, Zap } from 'lucide-react'
import { EMERGENCY_VEHICLES, INTERSECTIONS } from '../data/trafficData.js'

const HOSPITALS = ['City General Hospital', "St. Mary's Medical", 'North Side Clinic', 'Harbor Emergency Center']
const FIRE_STATIONS = ['Fire Station 3', 'Fire Station 7', 'Fire Station 12']
const POLICE = ['Precinct 4', 'Precinct 8', 'Traffic Division HQ']

function VehicleTracker({ vehicle, intersections }) {
  const [progress, setProgress] = useState(30)
  useEffect(() => {
    const t = setInterval(() => setProgress(p => Math.min(p + 2, 100)), 800)
    return () => clearInterval(t)
  }, [])

  const isAmb = vehicle.type === 'Ambulance'
  const color = isAmb ? 'var(--accent-red)' : '#ff8c00'
  const icon = isAmb ? '🚑' : vehicle.type === 'Fire Truck' ? '🚒' : '🚓'

  return (
    <div style={{
      background: 'rgba(255,61,87,0.05)', border: '1px solid rgba(255,61,87,0.25)',
      borderRadius: 'var(--radius-md)', padding: 16, marginBottom: 12
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
        <div className="emergency-lights">
          <div className="emergency-flash red" />
          <div className="emergency-flash blue" />
          <div className="emergency-flash red" />
        </div>
        <div style={{ fontSize: 28 }}>{icon}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            {vehicle.id} — {vehicle.type}
            <span style={{ background: 'rgba(255,61,87,0.2)', color: color, fontSize: 10, fontWeight: 700, padding: '1px 8px', borderRadius: 10 }}>
              ACTIVE
            </span>
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
            {vehicle.from} → {vehicle.to} · ETA: <strong style={{ color }}>{vehicle.eta}</strong>
          </div>
        </div>
      </div>

      {/* Route progress */}
      <div style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 6 }}>
          <span style={{ color: 'var(--text-muted)' }}>Route Progress</span>
          <span style={{ color, fontWeight: 700 }}>{progress}%</span>
        </div>
        <div className="progress-bar" style={{ height: 8 }}>
          <div className="progress-fill" style={{ width: progress + '%', background: `linear-gradient(90deg, ${color}, ${color}aa)` }} />
        </div>
      </div>

      {/* Corridor */}
      <div style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, fontWeight: 600 }}>
          ⚡ AI Pre-Empted Corridor
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          {vehicle.corridor.map((intId, i) => {
            const int = INTERSECTIONS.find(x => x.id === intId)
            return (
              <div key={intId} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{
                  background: 'rgba(0,230,118,0.15)', border: '1px solid rgba(0,230,118,0.4)',
                  borderRadius: 6, padding: '4px 10px', fontSize: 11, color: 'var(--accent-green)',
                  fontWeight: 600
                }}>
                  ✓ {intId}
                </div>
                {i < vehicle.corridor.length - 1 && <ChevronRight size={12} color="var(--text-muted)" />}
              </div>
            )
          })}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn btn-ghost" style={{ fontSize: 11, flex: 1 }}>📍 Track on Map</button>
        <button className="btn btn-ghost" style={{ fontSize: 11, flex: 1 }}>📻 Radio Contact</button>
        <button className="btn btn-primary" style={{ fontSize: 11, flex: 1 }}>⚡ Extend Corridor</button>
      </div>
    </div>
  )
}

export default function EmergencyPriority() {
  const [newVehicle, setNewVehicle] = useState({ type: 'Ambulance', from: '', to: '' })
  const [deployed, setDeployed] = useState([...EMERGENCY_VEHICLES])
  const [preemptLog] = useState([
    { time: '09:52', int: 'INT-010', action: 'Green extended to 120s for AMB-01', status: 'active' },
    { time: '09:53', int: 'INT-003', action: 'All phases red-cleared for AMB-01 approach', status: 'active' },
    { time: '09:54', int: 'INT-009', action: 'Green extended to 90s for FIRE-02', status: 'queued' },
    { time: '09:50', int: 'INT-006', action: 'FIRE-02 corridor pre-configured', status: 'queued' },
    { time: '09:40', int: 'INT-002', action: 'POL-05 corridor cleared — mission complete', status: 'done' },
  ])

  return (
    <div className="animate-in">
      {/* Alert Banner */}
      <div style={{
        background: 'rgba(255,61,87,0.07)', border: '1px solid rgba(255,61,87,0.3)',
        borderRadius: 'var(--radius-md)', padding: '12px 16px', marginBottom: 20,
        display: 'flex', alignItems: 'center', gap: 12
      }}>
        <Siren size={18} color="var(--accent-red)" style={{ animation: 'blink 1s infinite' }} />
        <div style={{ flex: 1 }}>
          <strong style={{ color: 'var(--accent-red)' }}>2 Active Emergency Corridors</strong>
          <span style={{ color: 'var(--text-secondary)', fontSize: 12, marginLeft: 8 }}>
            AI has pre-empted 4 intersections — estimated time savings: 6.8 minutes
          </span>
        </div>
        <span className="badge badge-red">PRIORITY MODE</span>
      </div>

      <div className="grid-main-side">
        <div>
          {/* Active vehicles */}
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="card-header">
              <div className="card-title"><Siren size={15} color="var(--accent-red)" /> Active Emergency Vehicles</div>
              <span className="badge badge-red">{deployed.length} Active</span>
            </div>
            <div className="card-body">
              {deployed.map(v => (
                <VehicleTracker key={v.id} vehicle={v} intersections={INTERSECTIONS} />
              ))}
            </div>
          </div>

          {/* Dispatch new */}
          <div className="card">
            <div className="card-header">
              <div className="card-title"><Zap size={15} color="#FFFFFF" /> Dispatch Emergency Vehicle</div>
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                <div>
                  <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Vehicle Type</label>
                  <select
                    value={newVehicle.type}
                    onChange={e => setNewVehicle(x => ({ ...x, type: e.target.value }))}
                    style={{
                      width: '100%', background: 'var(--bg-glass)', border: '1px solid var(--border-card)',
                      borderRadius: 8, padding: '8px 10px', color: 'var(--text-primary)', fontSize: 12,
                      outline: 'none', cursor: 'pointer'
                    }}
                  >
                    <option>Ambulance</option>
                    <option>Fire Truck</option>
                    <option>Police</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>From</label>
                  <select
                    value={newVehicle.from}
                    onChange={e => setNewVehicle(x => ({ ...x, from: e.target.value }))}
                    style={{
                      width: '100%', background: 'var(--bg-glass)', border: '1px solid var(--border-card)',
                      borderRadius: 8, padding: '8px 10px', color: 'var(--text-primary)', fontSize: 12,
                      outline: 'none', cursor: 'pointer'
                    }}
                  >
                    <option value="">Select origin...</option>
                    {[...HOSPITALS, ...FIRE_STATIONS, ...POLICE].map(h => <option key={h}>{h}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Destination</label>
                  <select
                    value={newVehicle.to}
                    onChange={e => setNewVehicle(x => ({ ...x, to: e.target.value }))}
                    style={{
                      width: '100%', background: 'var(--bg-glass)', border: '1px solid var(--border-card)',
                      borderRadius: 8, padding: '8px 10px', color: 'var(--text-primary)', fontSize: 12,
                      outline: 'none', cursor: 'pointer'
                    }}
                  >
                    <option value="">Select destination...</option>
                    {INTERSECTIONS.map(i => <option key={i.id}>{i.name}</option>)}
                  </select>
                </div>
              </div>
              <button className="btn btn-primary" style={{ alignSelf: 'flex-start', gap: 8 }}
                onClick={() => {
                  const id = `${newVehicle.type.slice(0, 3).toUpperCase()}-0${deployed.length + 3}`
                  setDeployed(prev => [...prev, {
                    id, type: newVehicle.type,
                    from: newVehicle.from || 'City HQ',
                    to: newVehicle.to || 'INT-001',
                    eta: `${Math.round(3 + Math.random() * 8)} min`,
                    corridor: ['INT-001', 'INT-003'],
                  }])
                }}
              >
                <Siren size={14} /> Dispatch & Pre-Empt Corridor
              </button>
            </div>
          </div>
        </div>

        {/* Right panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Pre-emption log */}
          <div className="card">
            <div className="card-header">
              <div className="card-title"><Clock size={14} color="#FFFFFF" /> Pre-emption Log</div>
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {preemptLog.map((entry, i) => (
                <div key={i} style={{
                  display: 'flex', gap: 10, padding: '9px 0',
                  borderBottom: i < preemptLog.length - 1 ? '1px solid var(--border-subtle)' : 'none'
                }}>
                  <span style={{ fontSize: 10, fontFamily: 'JetBrains Mono', color: 'var(--text-muted)', minWidth: 42 }}>{entry.time}</span>
                  <span style={{
                    fontSize: 10, fontWeight: 700, fontFamily: 'JetBrains Mono',
                    color: entry.status === 'active' ? 'var(--accent-red)' : entry.status === 'queued' ? 'var(--accent-amber)' : 'var(--accent-green)',
                    minWidth: 50
                  }}>{entry.int}</span>
                  <span style={{ fontSize: 11, color: 'var(--text-secondary)', flex: 1 }}>{entry.action}</span>
                  <span style={{
                    fontSize: 9, fontWeight: 700, textTransform: 'uppercase',
                    color: entry.status === 'active' ? 'var(--accent-red)' : entry.status === 'queued' ? 'var(--accent-amber)' : 'var(--accent-green)',
                  }}>{entry.status}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="card">
            <div className="card-header"><div className="card-title">Today's Stats</div></div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: 'Emergency Trips', value: 24, color: 'var(--accent-red)' },
                { label: 'Avg Time Saved', value: '4.2 min', color: 'var(--accent-green)', isText: true },
                { label: 'Intersections Pre-empted', value: 68, color: '#FFFFFF' },
                { label: 'Lives Impacted', value: '31+', color: '#ce93d8', isText: true },
              ].map(s => (
                <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{s.label}</span>
                  <span style={{ fontSize: 18, fontWeight: 800, color: s.color }}>{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
