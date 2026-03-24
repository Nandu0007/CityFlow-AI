import { useState } from 'react'
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { TrendingUp, TrendingDown, Calendar, Download } from 'lucide-react'
import { generateFlowData, generateWeeklyData } from '../data/trafficData.js'
import { DB } from '../utils/storage.js'

const CUSTOM_TOOLTIP = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'rgba(6,11,20,0.95)', border: '1px solid rgba(0,200,255,0.2)', borderRadius: 8, padding: '10px 14px', fontSize: 12 }}>
      <p style={{ color: 'var(--text-muted)', marginBottom: 4 }}>{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.color, fontWeight: 600 }}>
          {p.name}: {typeof p.value === 'number' ? p.value.toLocaleString() : p.value}
        </p>
      ))}
    </div>
  )
}

const ZONE_FLOW = [
  { zone: 'Downtown', vehicles: 18400, pct: 34 },
  { zone: 'Midtown', vehicles: 12700, pct: 24 },
  { zone: 'Harbor', vehicles: 9200, pct: 17 },
  { zone: 'North', vehicles: 7800, pct: 14 },
  { zone: 'East', vehicles: 4900, pct: 9 },
  { zone: 'West', vehicles: 1100, pct: 2 },
]

const ZONE_COLORS = ['#FFFFFF', '#6fcf97', '#c8a96e', '#ce93d8', '#2979ff', '#cf6f6f']

const PREDICTION_DATA = [
  { time: '06:00', actual: 1200, predicted: null },
  { time: '07:00', actual: 2800, predicted: null },
  { time: '08:00', actual: 4500, predicted: null },
  { time: '09:00', actual: 3800, predicted: null },
  { time: '10:00', actual: 3200, predicted: null },
  { time: '11:00', actual: 2900, predicted: null },
  { time: '12:00', actual: 3100, predicted: null },
  { time: 'Now', actual: 2700, predicted: 2700 },
  { time: '14:00', actual: null, predicted: 2400 },
  { time: '15:00', actual: null, predicted: 2600 },
  { time: '16:00', actual: null, predicted: 3600 },
  { time: '17:00', actual: null, predicted: 5100 },
  { time: '18:00', actual: null, predicted: 4800 },
  { time: '19:00', actual: null, predicted: 3200 },
  { time: '20:00', actual: null, predicted: 2000 },
]

const EFFICIENCY_DATA = [
  { month: 'Oct', signalEff: 68, aiSavings: 12, incidentResp: 78 },
  { month: 'Nov', signalEff: 72, aiSavings: 15, incidentResp: 80 },
  { month: 'Dec', signalEff: 69, aiSavings: 14, incidentResp: 76 },
  { month: 'Jan', signalEff: 75, aiSavings: 18, incidentResp: 83 },
  { month: 'Feb', signalEff: 79, aiSavings: 22, incidentResp: 85 },
  { month: 'Mar', signalEff: 84, aiSavings: 28, incidentResp: 89 },
]

export default function Analytics() {
  const [weeklyData] = useState(() => generateWeeklyData())
  const [sessionFlow, setSessionFlow] = useState([])
  const [timeRange, setTimeRange] = useState('24h')

  useEffect(() => {
    const syncData = () => {
       const logs = DB.getAnalyticsHistory()
       const flow = logs.map(l => ({
          time: l.time,
          vehicles: l.throughput,
          baseline: 1000
       }))
       // Fallback to placeholder if not enough data gathered yet
       if (flow.length < 5) {
          setSessionFlow(generateFlowData(24).slice(0, 5))
       } else {
          setSessionFlow(flow)
       }
    }
    syncData()
    const t = setInterval(syncData, 5000)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="animate-in">
      {/* Summary Metrics */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        {[
          { label: 'Total Vehicles Today', value: '54,382', trend: '+8.3%', up: true },
          { label: 'Peak Hour Flow', value: '5,200/hr', trend: '+12.1%', up: true },
          { label: 'Avg Travel Time', value: '18.4 min', trend: '-2.3 min', up: false },
          { label: 'AI Time Savings', value: '28 min/trip', trend: 'Best ever', up: true },
        ].map(m => (
          <div key={m.label} style={{
            flex: '1 1 160px', background: 'var(--gradient-card)', border: '1px solid var(--border-card)',
            borderRadius: 'var(--radius-md)', padding: '14px 16px'
          }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>{m.label}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', margin: '4px 0' }}>{m.value}</div>
            <div style={{ fontSize: 11, color: m.up ? 'var(--accent-green)' : 'var(--accent-red)', display: 'flex', alignItems: 'center', gap: 3 }}>
              {m.up ? <TrendingUp size={11} /> : <TrendingDown size={11} />} {m.trend}
            </div>
          </div>
        ))}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'flex-start', flexShrink: 0, flexWrap: 'wrap' }}>
          {['24h', '7d', '30d'].map(r => (
            <button key={r} onClick={() => setTimeRange(r)} style={{
              padding: '6px 14px', borderRadius: 16, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: '1px solid',
              background: timeRange === r ? 'var(--accent-cyan-dim)' : 'var(--bg-glass)',
              borderColor: timeRange === r ? '#FFFFFF' : 'var(--border-subtle)',
              color: timeRange === r ? '#FFFFFF' : 'var(--text-secondary)',
            }}>{r}</button>
          ))}
          <button className="btn btn-ghost" style={{ gap: 6 }}><Download size={13} /> Export</button>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid-2" style={{ marginBottom: 16 }}>
        {/* 24h Flow */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">📈 System Live Throughput Logger</div>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={sessionFlow} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FFFFFF" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#FFFFFF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="time" stroke="var(--text-muted)" tick={{ fontSize: 10 }} />
                <YAxis stroke="var(--text-muted)" tick={{ fontSize: 10 }} />
                <Tooltip content={<CUSTOM_TOOLTIP />} />
                <Area type="monotone" dataKey="vehicles" name="Vehicles" stroke="#FFFFFF" strokeWidth={2} fill="url(#g1)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly Incidents */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">📊 Weekly Overview</div>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={weeklyData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="day" stroke="var(--text-muted)" tick={{ fontSize: 10 }} />
                <YAxis stroke="var(--text-muted)" tick={{ fontSize: 10 }} />
                <Tooltip content={<CUSTOM_TOOLTIP />} />
                <Bar dataKey="avgFlow" name="Avg Flow" fill="#FFFFFF" opacity={0.8} radius={[4, 4, 0, 0]} />
                <Bar dataKey="incidents" name="Incidents" fill="#cf6f6f" opacity={0.8} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid-main-side" style={{ marginBottom: 16 }}>
        {/* AI Prediction */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">🔮 AI Traffic Prediction — Today</div>
            <span className="badge badge-purple">AI Model v3.1</span>
          </div>
          <div className="card-body">
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
              Solid line = actual data · Dashed line = AI prediction · Confidence: <span style={{ color: '#FFFFFF' }}>91%</span>
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={PREDICTION_DATA} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="time" stroke="var(--text-muted)" tick={{ fontSize: 10 }} />
                <YAxis stroke="var(--text-muted)" tick={{ fontSize: 10 }} />
                <Tooltip content={<CUSTOM_TOOLTIP />} />
                <Line type="monotone" dataKey="actual" name="Actual" stroke="#FFFFFF" strokeWidth={2.5} dot={{ r: 3 }} connectNulls={false} />
                <Line type="monotone" dataKey="predicted" name="AI Predicted" stroke="#ce93d8" strokeWidth={2} strokeDasharray="6 4" dot={{ r: 3 }} connectNulls={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Zone Distribution */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">🗺 Zone Distribution</div>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={ZONE_FLOW} dataKey="pct" nameKey="zone" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3}>
                  {ZONE_FLOW.map((_, i) => <Cell key={i} fill={ZONE_COLORS[i]} />)}
                </Pie>
                <Tooltip formatter={(v, n) => [`${v}%`, n]} contentStyle={{ background: 'rgba(6,11,20,0.95)', border: '1px solid rgba(0,200,255,0.2)', borderRadius: 8, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {ZONE_FLOW.map((z, i) => (
                <div key={z.zone} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: ZONE_COLORS[i], flexShrink: 0 }} />
                  <span style={{ flex: 1, color: 'var(--text-secondary)' }}>{z.zone}</span>
                  <span style={{ color: ZONE_COLORS[i], fontWeight: 600 }}>{z.pct}%</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>{z.vehicles.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Efficiency Trends */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">📉 System Efficiency Trends (6 Months)</div>
          <span className="badge badge-green">Improving</span>
        </div>
        <div className="card-body">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={EFFICIENCY_DATA} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="month" stroke="var(--text-muted)" tick={{ fontSize: 10 }} />
              <YAxis stroke="var(--text-muted)" tick={{ fontSize: 10 }} domain={[0, 100]} />
              <Tooltip content={<CUSTOM_TOOLTIP />} />
              <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text-muted)' }} />
              <Line type="monotone" dataKey="signalEff" name="Signal Efficiency %" stroke="#FFFFFF" strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="incidentResp" name="Incident Response %" stroke="#6fcf97" strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="aiSavings" name="AI Time Savings (min)" stroke="#ce93d8" strokeWidth={2} strokeDasharray="5 3" dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
