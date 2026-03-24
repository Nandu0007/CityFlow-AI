// Simulated Persistent Database Wrapper acting as a robust intercept for localStorage
// In a true environment, this file would connect directly to Firebase/Supabase/PostgreSQL.

const prefix = 'cityflow_db_'

const defaultState = {
  violations: [],
  analyticsLogs: [],
  settings: {
    weatherState: 'clear', // 'clear' | 'rain' | 'snow' | 'fog'
    trackingIds: []
  }
}

export const DB = {
  _get(collection) {
    try {
      const data = localStorage.getItem(prefix + collection)
      return data ? JSON.parse(data) : defaultState[collection]
    } catch {
      return defaultState[collection]
    }
  },
  
  _set(collection, data) {
    localStorage.setItem(prefix + collection, JSON.stringify(data))
  },

  // ── Violations & Challans ──
  saveViolation(violationObj) {
    const list = this._get('violations')
    list.push({ ...violationObj, timestamp: Date.now() })
    this._set('violations', list)
  },
  
  getAllViolations() {
    return this._get('violations')
  },

  // ── Tracking ──
  addTrackedVehicle(plate) {
    const s = this._get('settings')
    if (!s.trackingIds) s.trackingIds = []
    if (!s.trackingIds.includes(plate)) {
      s.trackingIds.push(plate)
      this._set('settings', s)
    }
  },

  getTrackedVehicles() {
    return this._get('settings').trackingIds || []
  },

  untrakVehicle(plate) {
    const s = this._get('settings')
    s.trackingIds = (s.trackingIds || []).filter(p => p !== plate)
    this._set('settings', s)
  },

  // ── Weather State ──
  getWeather() {
    return this._get('settings').weatherState || 'clear'
  },

  setWeather(w) {
    const s = this._get('settings')
    s.weatherState = w
    this._set('settings', s)
  },

  // ── Analytics Archiving ──
  appendAnalyticsSnapshot(metrics) {
    const logs = this._get('analyticsLogs')
    // Keep max 100 historical points to prevent localStorage bloat 
    if (logs.length > 100) logs.shift()
    logs.push({
      timestamp: Date.now(),
      ...metrics
    })
    this._set('analyticsLogs', logs)
  },

  getAnalyticsHistory() {
    return this._get('analyticsLogs')
  }
}
