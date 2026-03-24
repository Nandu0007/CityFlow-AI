import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, TrafficCone, AlertTriangle, BarChart3,
  Siren, Settings, Navigation, Camera, ShieldAlert
} from 'lucide-react'
import Dashboard from './pages/Dashboard.jsx'
import SignalControl from './pages/SignalControl.jsx'
import IncidentManagement from './pages/IncidentManagement.jsx'
import Analytics from './pages/Analytics.jsx'
import EmergencyPriority from './pages/EmergencyPriority.jsx'
import CitySettings from './pages/CitySettings.jsx'
import RouteOptimization from './pages/RouteOptimization.jsx'
import CCTVMonitoring from './pages/CCTVMonitoring.jsx'
import TrafficViolations from './pages/TrafficViolations.jsx'
import AIAssistant from './components/AIAssistant.jsx'
import { NotificationProvider } from './components/NotificationSystem.jsx'

const NAV = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', section: 'Operations' },
  { to: '/signals', icon: TrafficCone, label: 'Signal Control', section: 'Operations' },
  { to: '/incidents', icon: AlertTriangle, label: 'Incidents', badge: 3, section: 'Operations' },
  { to: '/routes', icon: Navigation, label: 'Route Optimizer', section: 'Operations' },
  { to: '/cctv', icon: Camera, label: 'CCTV Monitor', section: 'Operations' },
  { to: '/violations', icon: ShieldAlert, label: 'Violation Detector', section: 'Operations' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics', section: 'Insights' },
  { to: '/emergency', icon: Siren, label: 'Emergency Priority', section: 'Insights' },
  { to: '/settings', icon: Settings, label: 'City Settings', section: 'System' },
]

function Clock() {
  const [time, setTime] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return (
    <span className="topbar-time">
      {time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
      &nbsp;&nbsp;•&nbsp;&nbsp;
      {time.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
    </span>
  )
}

const PAGE_INFO = {
  '/': { title: 'City Overview', desc: 'Live operational dashboard — all zones' },
  '/signals': { title: 'Signal Control Center', desc: 'AI-optimized traffic signal management' },
  '/incidents': { title: 'Incident Management', desc: 'Active incidents & response coordination' },
  '/analytics': { title: 'Traffic Analytics', desc: 'Historical data, trends & AI predictions' },
  '/emergency': { title: 'Emergency Vehicle Priority', desc: 'Corridor pre-emption & route clearance' },
  '/settings': { title: 'City Configuration', desc: 'System parameters, zones & integrations' },
  '/routes': { title: 'Route Optimization', desc: 'AI-powered route planning & network status' },
  '/cctv': { title: 'CCTV Monitoring', desc: 'Live camera feeds with AI vehicle detection' },
  '/violations': { title: 'AI Violation Detector', desc: 'Upload photo/video — AI detects violations & issues e-challans' },
}

function Topbar() {
  const loc = useLocation()
  const info = PAGE_INFO[loc.pathname] || { title: 'CityFlow AI', desc: '' }
  return (
    <header className="topbar">
      <div className="topbar-title">
        <h2>{info.title}</h2>
        <p>{info.desc}</p>
      </div>
      <div className="topbar-actions">
        <div className="status-row" style={{ gap: 6, fontSize: 12 }}>
          <span className="status-dot green" />
          <span style={{ color: 'var(--accent-green)', fontWeight: 600, fontSize: 11 }}>All Systems Online</span>
        </div>
        <Clock />
      </div>
    </header>
  )
}

function Sidebar() {
  const sections = [...new Set(NAV.map(n => n.section))]
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon" style={{ background: '#FFFFFF', color: '#000000', fontSize: 20 }}>🗺</div>
        <div className="logo-text">
          <h1>CityFlow AI</h1>
          <span>MAPS · AI TRAFFIC</span>
        </div>
      </div>
      <nav className="sidebar-nav">
        {sections.map(sec => (
          <div key={sec} className="sidebar-section">
            <div className="sidebar-section-label">{sec}</div>
            {NAV.filter(n => n.section === sec).map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              >
                <item.icon className="nav-icon" size={18} />
                <span className="nav-label">{item.label}</span>
                {item.badge && <span className="nav-badge">{item.badge}</span>}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="system-status">
          <div className="status-row"><span className="status-dot green" />AI Engine Active</div>
          <div className="status-row"><span className="status-dot green" />12/12 Sensors Online</div>
          <div className="status-row"><span className="status-dot green" />1.2k+ Req/Sec Processed</div>
          <div className="status-row"><span className="status-dot green" />Node 7 — 20ms Latency</div>
          <div className="status-row" style={{ fontSize: 9, color: '#333', marginTop: 4 }}>
            v2.4.1 · Sync 2s ago
          </div>
        </div>
      </div>
    </aside>
  )
}

import { TrafficProvider } from './context/TrafficContext.jsx'

export default function App() {
  return (
    <TrafficProvider>
      <NotificationProvider>
        <BrowserRouter>
          <div className="app-shell">
            <Sidebar />
            <div className="main-content">
              <Topbar />
              <main className="page-content">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/signals" element={<SignalControl />} />
                  <Route path="/incidents" element={<IncidentManagement />} />
                  <Route path="/analytics" element={<Analytics />} />
                  <Route path="/emergency" element={<EmergencyPriority />} />
                  <Route path="/settings" element={<CitySettings />} />
                  <Route path="/routes" element={<RouteOptimization />} />
                  <Route path="/cctv" element={<CCTVMonitoring />} />
                  <Route path="/violations" element={<TrafficViolations />} />
                </Routes>
              </main>
            </div>
          </div>
          <AIAssistant />
        </BrowserRouter>
      </NotificationProvider>
    </TrafficProvider>
  )
}
