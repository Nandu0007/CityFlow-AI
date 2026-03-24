import { useState } from 'react'
import { Save, RefreshCw, Globe, Shield, Brain, Cpu, Volume2, Bell } from 'lucide-react'
import { DB } from '../utils/storage.js'

function Section({ title, icon: Icon, children }) {
  return (
    <div className="card" style={{ marginBottom: 16 }}>
      <div className="card-header">
        <div className="card-title"><Icon size={15} color="#FFFFFF" /> {title}</div>
      </div>
      <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {children}
      </div>
    </div>
  )
}

function SettingRow({ label, description, children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, paddingBottom: 14, borderBottom: '1px solid var(--border-subtle)' }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>{label}</div>
        {description && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{description}</div>}
      </div>
      <div style={{ flexShrink: 0 }}>{children}</div>
    </div>
  )
}

function Toggle({ value, onChange }) {
  return (
    <div className={`toggle ${value ? 'on' : ''}`} onClick={() => onChange(!value)} />
  )
}

function NumberInput({ value, onChange, min, max, unit }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <input
        type="number" value={value}
        onChange={e => onChange(Number(e.target.value))}
        min={min} max={max}
        style={{
          width: 80, background: 'var(--bg-glass)', border: '1px solid var(--border-card)',
          borderRadius: 8, padding: '6px 10px', color: 'var(--text-primary)', fontSize: 13,
          outline: 'none', textAlign: 'center'
        }}
      />
      {unit && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{unit}</span>}
    </div>
  )
}

const CITY_ZONES = [
  { id: 'downtown', name: 'Downtown', intersections: 4, priority: 'high', enabled: true },
  { id: 'midtown', name: 'Midtown', intersections: 3, priority: 'medium', enabled: true },
  { id: 'harbor', name: 'Harbor', intersections: 2, priority: 'medium', enabled: true },
  { id: 'north', name: 'North', intersections: 2, priority: 'low', enabled: true },
  { id: 'east', name: 'East', intersections: 3, priority: 'medium', enabled: false },
  { id: 'west', name: 'West', intersections: 2, priority: 'high', enabled: true },
]

export default function CitySettings() {
  const [settings, setSettings] = useState({
    cityName: 'MetroCity',
    population: 850000,
    timezone: 'America/New_York',
    aiEnabled: true,
    geminiApiKey: localStorage.getItem('cityflow_gemini_key') || '',
    weatherOverride: DB.getWeather(),
    predictionHorizon: 30,
    optimizationInterval: 5,
    minGreenTime: 15,
    maxGreenTime: 120,
    emergencyPreemption: true,
    nightModeFrom: 23,
    nightModeTo: 6,
    incidentAutoAlert: true,
    sensorPollInterval: 2,
    videoAnalytics: true,
    weatherIntegration: true,
    publicApiEnabled: false,
    dataRetentionDays: 90,
    alertEmail: 'ops@metrocity.gov',
    alertSms: '+1-555-TRAFFIC',
  })
  const [zones, setZones] = useState(CITY_ZONES)
  const [saved, setSaved] = useState(false)

  const update = (key, val) => setSettings(s => ({ ...s, [key]: val }))

  const handleSave = () => {
    localStorage.setItem('cityflow_gemini_key', settings.geminiApiKey)
    DB.setWeather(settings.weatherOverride)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
    window.dispatchEvent(new Event('weatherChanged'))
  }

  return (
    <div className="animate-in">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 2 }}>System Configuration</h3>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Manage city-wide traffic management parameters and integrations</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-ghost" style={{ gap: 6 }}><RefreshCw size={13} /> Reset</button>
          <button className="btn btn-primary" onClick={handleSave} style={{ gap: 6 }}>
            {saved ? <><span>✓</span> Saved!</> : <><Save size={13} /> Save Changes</>}
          </button>
        </div>
      </div>

      <div className="grid-2">
        <div>
          {/* City Info */}
          <Section title="City Profile" icon={Globe}>
            <SettingRow label="City Name" description="Official municipality name">
              <input value={settings.cityName} onChange={e => update('cityName', e.target.value)}
                style={{ background: 'var(--bg-glass)', border: '1px solid var(--border-card)', borderRadius: 8, padding: '7px 12px', color: 'var(--text-primary)', fontSize: 13, outline: 'none', width: 180 }} />
            </SettingRow>
            <SettingRow label="Population" description="Used for demand modeling">
              <NumberInput value={settings.population} onChange={v => update('population', v)} min={10000} max={50000000} />
            </SettingRow>
            <SettingRow label="Timezone">
              <select value={settings.timezone} onChange={e => update('timezone', e.target.value)}
                style={{ background: 'var(--bg-glass)', border: '1px solid var(--border-card)', borderRadius: 8, padding: '7px 10px', color: 'var(--text-primary)', fontSize: 12, outline: 'none', cursor: 'pointer' }}>
                <option value="America/New_York">UTC-5 (EST)</option>
                <option value="America/Los_Angeles">UTC-8 (PST)</option>
                <option value="Europe/London">UTC+0 (GMT)</option>
                <option value="Asia/Kolkata">UTC+5:30 (IST)</option>
                <option value="Asia/Tokyo">UTC+9 (JST)</option>
              </select>
            </SettingRow>
            <SettingRow label="Environment / Weather" description="Global procedural weather & particle override">
              <select value={settings.weatherOverride} onChange={e => update('weatherOverride', e.target.value)}
                style={{ background: 'var(--bg-glass)', border: '1px solid var(--border-card)', borderRadius: 8, padding: '7px 10px', color: 'var(--text-primary)', fontSize: 12, outline: 'none', cursor: 'pointer' }}>
                <option value="clear">Clear Skies</option>
                <option value="rain">Heavy Rain</option>
                <option value="snow">Snowstorm</option>
                <option value="fog">Dense Fog</option>
              </select>
            </SettingRow>
          </Section>

          {/* AI Settings */}
          <Section title="AI Engine" icon={Brain}>
            <SettingRow label="Gemini Vision API Key" description="Required for 100% accurate traffic camera analysis">
              <input type="password" value={settings.geminiApiKey} onChange={e => update('geminiApiKey', e.target.value)} placeholder="AIzaSy..."
                style={{ background: 'var(--bg-glass)', border: '1px solid rgba(200,169,110,0.5)', borderRadius: 8, padding: '7px 12px', color: 'var(--text-primary)', fontSize: 13, outline: 'none', width: 220 }} />
            </SettingRow>
            <SettingRow label="Enable AI Optimization" description="Core AI traffic signal optimization">
              <Toggle value={settings.aiEnabled} onChange={v => update('aiEnabled', v)} />
            </SettingRow>
            <SettingRow label="Prediction Horizon" description="How far ahead the AI forecasts traffic">
              <NumberInput value={settings.predictionHorizon} onChange={v => update('predictionHorizon', v)} min={5} max={120} unit="min" />
            </SettingRow>
            <SettingRow label="Optimization Interval" description="How often AI recalculates signal timings">
              <NumberInput value={settings.optimizationInterval} onChange={v => update('optimizationInterval', v)} min={1} max={60} unit="min" />
            </SettingRow>
          </Section>

          {/* Alerts */}
          <Section title="Notifications" icon={Bell}>
            <SettingRow label="Incident Auto-Alert" description="Automatically alert operators on new incidents">
              <Toggle value={settings.incidentAutoAlert} onChange={v => update('incidentAutoAlert', v)} />
            </SettingRow>
            <SettingRow label="Alert Email">
              <input value={settings.alertEmail} onChange={e => update('alertEmail', e.target.value)}
                style={{ background: 'var(--bg-glass)', border: '1px solid var(--border-card)', borderRadius: 8, padding: '7px 12px', color: 'var(--text-primary)', fontSize: 13, outline: 'none', width: 210 }} />
            </SettingRow>
            <SettingRow label="SMS Dispatch Number">
              <input value={settings.alertSms} onChange={e => update('alertSms', e.target.value)}
                style={{ background: 'var(--bg-glass)', border: '1px solid var(--border-card)', borderRadius: 8, padding: '7px 12px', color: 'var(--text-primary)', fontSize: 13, outline: 'none', width: 210 }} />
            </SettingRow>
          </Section>
        </div>

        <div>
          {/* Signal Settings */}
          <Section title="Signal Timing" icon={Cpu}>
            <SettingRow label="Min Green Time" description="Minimum duration for any green phase">
              <NumberInput value={settings.minGreenTime} onChange={v => update('minGreenTime', v)} min={5} max={60} unit="sec" />
            </SettingRow>
            <SettingRow label="Max Green Time" description="Maximum duration for any green phase">
              <NumberInput value={settings.maxGreenTime} onChange={v => update('maxGreenTime', v)} min={30} max={300} unit="sec" />
            </SettingRow>
            <SettingRow label="Emergency Pre-emption" description="Override signals for emergency vehicles">
              <Toggle value={settings.emergencyPreemption} onChange={v => update('emergencyPreemption', v)} />
            </SettingRow>
            <SettingRow label="Night Mode Start">
              <NumberInput value={settings.nightModeFrom} onChange={v => update('nightModeFrom', v)} min={18} max={24} unit="hr" />
            </SettingRow>
            <SettingRow label="Night Mode End">
              <NumberInput value={settings.nightModeTo} onChange={v => update('nightModeTo', v)} min={4} max={10} unit="hr" />
            </SettingRow>
          </Section>

          {/* Integrations */}
          <Section title="Integrations & Data" icon={Shield}>
            <SettingRow label="Video Analytics" description="Enable CCTV-based vehicle counting">
              <Toggle value={settings.videoAnalytics} onChange={v => update('videoAnalytics', v)} />
            </SettingRow>
            <SettingRow label="Weather Integration" description="Adjust signal timing based on weather">
              <Toggle value={settings.weatherIntegration} onChange={v => update('weatherIntegration', v)} />
            </SettingRow>
            <SettingRow label="Public API Access" description="Allow third-party apps to query traffic data">
              <Toggle value={settings.publicApiEnabled} onChange={v => update('publicApiEnabled', v)} />
            </SettingRow>
            <SettingRow label="Data Retention" description="How long to retain historical traffic data">
              <NumberInput value={settings.dataRetentionDays} onChange={v => update('dataRetentionDays', v)} min={7} max={3650} unit="days" />
            </SettingRow>
            <SettingRow label="Sensor Poll Rate" description="How frequently sensors are queried">
              <NumberInput value={settings.sensorPollInterval} onChange={v => update('sensorPollInterval', v)} min={1} max={60} unit="sec" />
            </SettingRow>
          </Section>

          {/* Zone Config */}
          <div className="card">
            <div className="card-header">
              <div className="card-title"><Globe size={14} color="#FFFFFF" /> Zone Configuration</div>
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {zones.map((zone, i) => (
                <div key={zone.id} style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0',
                  borderBottom: i < zones.length - 1 ? '1px solid var(--border-subtle)' : 'none'
                }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{zone.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{zone.intersections} intersections · {zone.priority} priority</div>
                  </div>
                  <span className={`badge badge-${zone.priority === 'high' ? 'red' : zone.priority === 'medium' ? 'amber' : 'cyan'}`}>{zone.priority}</span>
                  <div className={`toggle ${zone.enabled ? 'on' : ''}`}
                    onClick={() => setZones(prev => prev.map(z => z.id === zone.id ? { ...z, enabled: !z.enabled } : z))} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
