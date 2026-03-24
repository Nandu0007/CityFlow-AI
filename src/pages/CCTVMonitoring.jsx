import { useState, useEffect, lazy, Suspense } from 'react'
import { Camera, Wifi, Activity, Layers, Eye, Zap } from 'lucide-react'

const VehicleScene3D = lazy(() => import('../three/VehicleScene3D.jsx'))
const TeslaBEV = lazy(() => import('../three/TeslaBEV.jsx'))

const CAMERA_META = [
  { id: 'CAM-01', name: 'Main St & 5th Ave',     zone: 'Downtown', status: 'active',    alert: false },
  { id: 'CAM-02', name: 'Broadway & Park Row',    zone: 'Downtown', status: 'active',    alert: true  },
  { id: 'CAM-03', name: 'Market St & 3rd Blvd',   zone: 'Midtown',  status: 'active',    alert: false },
  { id: 'CAM-04', name: 'Oak Ave & Riverside Dr', zone: 'Midtown',  status: 'active',    alert: false },
  { id: 'CAM-05', name: 'Harbor Blvd Gate',        zone: 'Harbor',   status: 'active',    alert: true  },
  { id: 'CAM-06', name: 'University Ave North',    zone: 'North',    status: 'offline',   alert: false },
  { id: 'CAM-07', name: 'Airport Rd Terminal',     zone: 'East',     status: 'active',    alert: false },
  { id: 'CAM-08', name: 'Hospital Blvd Civic',     zone: 'West',     status: 'active',    alert: false },
  { id: 'CAM-09', name: 'Industrial Ring Rd',      zone: 'West',     status: 'recording', alert: false },
  { id: 'CAM-10', name: 'Shopping Center',         zone: 'East',     status: 'active',    alert: false },
  { id: 'CAM-11', name: 'Suburb Lane',             zone: 'South',    status: 'active',    alert: false },
  { id: 'CAM-12', name: 'Central Park Gate',       zone: 'North',    status: 'active',    alert: false },
]

function Loader3D() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, background: '#030507' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 28, height: 28, border: '2px solid rgba(80,202,255,0.2)', borderTopColor: '#50caff', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <span style={{ fontSize: 9, fontFamily: 'JetBrains Mono,monospace', color: 'rgba(80,202,255,0.5)', letterSpacing: 1 }}>LOADING 3D ENGINE…</span>
      </div>
    </div>
  )
}

function OfflinePanel() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, background: '#030507', gap: 8, minHeight: 180 }}>
      <Wifi size={26} color="rgba(255,255,255,0.08)" />
      <span style={{ fontSize: 10, fontFamily: 'JetBrains Mono,monospace', color: 'rgba(255,255,255,0.18)', letterSpacing: 2 }}>OFFLINE</span>
    </div>
  )
}

// Single camera card — contains Camera view + Tesla BEV side by side
function CameraCard({ cam, idx, expanded, onSelect, cardWidth }) {
  const isOffline = cam.status === 'offline'
  const feedH = Math.round(cardWidth * 0.56)
  const bevSize = feedH  // BEV is square roughly same height

  return (
    <div
      onClick={() => !isOffline && onSelect(cam.id)}
      className="tesla-card"
      style={{
        cursor: isOffline ? 'default' : 'pointer',
        borderColor: cam.alert ? 'rgba(255,61,87,0.45)' : expanded ? 'rgba(80,202,255,0.5)' : undefined,
        boxShadow: cam.alert ? '0 0 24px rgba(255,61,87,0.2)' : expanded ? '0 0 24px rgba(80,202,255,0.15)' : undefined,
      }}
    >
      {/* Alert blink border */}
      {cam.alert && <div style={{ position: 'absolute', inset: 0, borderRadius: 14, border: '1.5px solid rgba(255,61,87,0.7)', animation: 'blink 1.2s infinite', pointerEvents: 'none', zIndex: 3 }} />}

      {/* High-fidelity Tesla BEV single view to conserve WebGL Contexts (Max 16 per tab) */}
      <div style={{ position: 'relative', height: feedH, background: '#030507', overflow: 'hidden' }}>
        {isOffline ? <OfflinePanel /> : (
          <Suspense fallback={<Loader3D />}>
            <TeslaBEV width={cardWidth} height={feedH} sensorId={idx} camName={cam.name} />
          </Suspense>
        )}
        {/* Label: FSD DASHBOARD */}
        <div style={{ position: 'absolute', top: 5, left: 6, fontFamily: 'JetBrains Mono,monospace', fontSize: 10, color: 'rgba(255,255,255,0.9)', fontWeight: 800, letterSpacing: 1, background: 'rgba(3,5,7,0.6)', padding: '4px 8px', borderRadius: 4, pointerEvents: 'none', zIndex: 10 }}>
          {cam.id} — FSD VISUALIZATION
        </div>
      </div>

      {/* Info bar */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px',
        background: 'rgba(3,5,7,0.9)', borderTop: '1px solid rgba(80,202,255,0.08)'
      }}>
        <Camera size={10} color={isOffline ? 'rgba(255,255,255,0.15)' : cam.alert ? '#cf6f6f' : '#50caff'} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#d0e8ff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{cam.name}</div>
          <div style={{ fontSize: 9, color: 'rgba(80,202,255,0.4)', fontFamily: 'JetBrains Mono,monospace' }}>{cam.id} · {cam.zone}</div>
        </div>
        <span style={{
          fontSize: 8, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.8, fontFamily: 'JetBrains Mono,monospace',
          color: isOffline ? 'rgba(255,255,255,0.18)' : cam.alert ? '#cf6f6f' : cam.status === 'recording' ? '#ce93d8' : '#57e888'
        }}>{cam.status}</span>
        {expanded && !isOffline && <Eye size={10} color="#50caff" />}
      </div>
    </div>
  )
}

// Full-screen expanded view
function ExpandedView({ cam, idx, onClose }) {
  const size = Math.min(window.innerWidth - 560, 620)
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(3,5,7,0.92)', zIndex: 500,
      backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center',
      animation: 'fadeIn 0.3s ease'
    }} onClick={onClose}>
      <div style={{
        display: 'flex', gap: 20, background: 'rgba(8,13,20,0.98)', border: '1px solid rgba(80,202,255,0.3)',
        borderRadius: 20, padding: 20, maxWidth: '90vw',
        boxShadow: '0 0 80px rgba(80,202,255,0.15)',
        animation: 'pageIn 0.35s cubic-bezier(0.22,1,0.36,1) both'
      }} onClick={e => e.stopPropagation()}>
        <div>
          <div style={{ fontSize: 10, fontFamily: 'JetBrains Mono,monospace', color: '#50caff', marginBottom: 8, letterSpacing: 1 }}>3D CAMERA FEED — {cam.name}</div>
          <Suspense fallback={<Loader3D />}>
            <VehicleScene3D width={size} height={Math.round(size * 0.6)} camId={idx} showDetections={true} />
          </Suspense>
        </div>
        <div>
          <div style={{ fontSize: 10, fontFamily: 'JetBrains Mono,monospace', color: '#50caff', marginBottom: 8, letterSpacing: 1 }}>TESLA AUTOPILOT BEV</div>
          <Suspense fallback={<Loader3D />}>
            <TeslaBEV width={size * 0.8} height={Math.round(size * 0.6)} sensorId={idx} camName={cam.name} />
          </Suspense>
        </div>
      </div>
    </div>
  )
}

export default function CCTVMonitoring() {
  const [expanded, setExpanded] = useState(null)
  const [filter, setFilter] = useState('All')
  const [cols, setCols] = useState(2)
  const [cardWidth, setCardWidth] = useState(600)

  const zones = ['All', 'Downtown', 'Midtown', 'Harbor', 'North', 'East', 'West', 'South']
  const filtered = CAMERA_META.filter(c => filter === 'All' || c.zone === filter)
  const onlineCount = CAMERA_META.filter(c => c.status !== 'offline').length
  const alertCount  = CAMERA_META.filter(c => c.alert).length

  useEffect(() => {
    const update = () => {
      const sw = 260, pad = 48, gap = (cols - 1) * 16
      setCardWidth(Math.floor((window.innerWidth - sw - pad - gap) / cols))
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [cols])

  return (
    <div className="animate-in">
      {/* Tesla Stats Bar */}
      <div style={{ display: 'flex', marginBottom: 18, background: 'rgba(8,13,20,0.9)', border: '1px solid rgba(80,202,255,0.15)', borderRadius: 12, overflow: 'hidden' }}>
        {[
          { label: 'ONLINE', value: `${onlineCount}/${CAMERA_META.length}`, color: '#57e888' },
          { label: 'ALERTS', value: alertCount, color: '#cf6f6f' },
          { label: 'BEV ACTIVE', value: onlineCount, color: '#50caff' },
          { label: 'DETECTION MODEL', value: 'TESLA NN v4.1', color: '#ce93d8', wide: true },
        ].map(s => (
          <div key={s.label} className="tesla-stat" style={{ flex: s.wide ? 2 : 1 }}>
            <div className="tesla-stat-value" style={{ color: s.color, fontSize: s.wide ? 13 : 24 }}>{s.value}</div>
            <div className="tesla-stat-label">{s.label}</div>
          </div>
        ))}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, padding: '8px 12px', alignItems: 'center' }}>
          {[1, 2, 3].map(n => (
            <button key={n} onClick={() => setCols(n)} style={{
              width: 30, height: 30, borderRadius: 6, cursor: 'pointer',
              border: '1px solid', fontWeight: 700, fontSize: 10,
              fontFamily: 'JetBrains Mono,monospace',
              background: cols === n ? 'rgba(80,202,255,0.15)' : 'rgba(255,255,255,0.03)',
              borderColor: cols === n ? '#50caff' : 'rgba(80,202,255,0.15)',
              color: cols === n ? '#50caff' : 'rgba(80,202,255,0.35)',
              transition: 'all 0.2s ease',
            }}>{n}×</button>
          ))}
        </div>
      </div>

      {/* Zone filter — Tesla pill style */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: 9, fontFamily: 'JetBrains Mono,monospace', color: 'rgba(80,202,255,0.35)', letterSpacing: 1, marginRight: 4 }}>ZONE</span>
        {zones.map(z => (
          <button key={z} onClick={() => setFilter(z)} style={{
            padding: '5px 13px', borderRadius: 20, fontSize: 10, fontWeight: 700,
            fontFamily: 'JetBrains Mono,monospace', cursor: 'pointer', border: '1px solid',
            letterSpacing: 0.5, transition: 'all 0.2s cubic-bezier(0.22,1,0.36,1)',
            background: filter === z ? 'rgba(80,202,255,0.12)' : 'rgba(255,255,255,0.02)',
            borderColor: filter === z ? '#50caff' : 'rgba(80,202,255,0.12)',
            color: filter === z ? '#50caff' : 'rgba(80,202,255,0.35)',
          }}>{z}</button>
        ))}
        <div style={{ marginLeft: 'auto', fontSize: 9, fontFamily: 'JetBrains Mono,monospace', color: 'rgba(80,202,255,0.3)' }}>
          100% TESLA FSD DASHBOARD REPLICA
        </div>
      </div>

      {/* Vehicle class legend */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        {[
          { label: 'CAR', c: '#50caff' }, { label: 'TRUCK', c: '#ffb347' }, { label: 'BUS', c: '#57e888' },
          { label: 'MOTO', c: '#ce93d8' }, { label: 'PERSON', c: '#ff6e6e' }, { label: 'CYCLIST', c: '#ffd166' },
        ].map(v => (
          <div key={v.label} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <div style={{ width: 6, height: 6, background: v.c, borderRadius: 1 }} />
            <span style={{ fontSize: 8, fontFamily: 'JetBrains Mono,monospace', color: v.c, fontWeight: 700, letterSpacing: 0.5 }}>{v.label}</span>
          </div>
        ))}
        <span style={{ fontSize: 8, color: 'rgba(80,202,255,0.3)', fontFamily: 'JetBrains Mono,monospace', marginLeft: 4 }}>· With velocity vector + trajectory prediction</span>
      </div>

      {/* Camera grid */}
      <div className="stagger" style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 16 }}>
        {filtered.map((cam) => {
          const idx = CAMERA_META.indexOf(cam)
          return (
            <CameraCard
              key={cam.id} cam={cam} idx={idx}
              expanded={expanded === cam.id}
              onSelect={id => setExpanded(id === expanded ? null : id)}
              cardWidth={cardWidth}
            />
          )
        })}
      </div>

      {/* Info note */}
      <div style={{ marginTop: 16, padding: '10px 14px', background: 'rgba(80,202,255,0.04)', border: '1px solid rgba(80,202,255,0.1)', borderRadius: 8 }}>
        <span style={{ fontSize: 10, fontFamily: 'JetBrains Mono,monospace', color: 'rgba(80,202,255,0.35)' }}>
          ◈ FSD ENGINE — Each 3D feed utilizes an isolated localized WebGL rendering engine simulating absolute 1:1 graphical recreation of the Tesla Model 3 chase-camera diagnostic interface.
        </span>
      </div>

      {/* Expanded full-screen modal */}
      {expanded && CAMERA_META.find(c => c.id === expanded)?.status !== 'offline' && (
        <ExpandedView
          cam={CAMERA_META.find(c => c.id === expanded)}
          idx={CAMERA_META.findIndex(c => c.id === expanded)}
          onClose={() => setExpanded(null)}
        />
      )}
    </div>
  )
}
