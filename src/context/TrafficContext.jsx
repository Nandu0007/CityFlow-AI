import React, { createContext, useState, useEffect } from 'react'
import { generateIntersectionVehicles } from '../data/trafficData.js'
import { DB } from '../utils/storage.js'

export const TrafficContext = createContext()

export function TrafficProvider({ children }) {
  const [intersections, setIntersections] = useState(() => generateIntersectionVehicles())
  const [autoRefresh, setAutoRefresh] = useState(true)

  useEffect(() => {
    if (!autoRefresh) return
    const t = setInterval(() => {
      // Refresh background congestion data but actively preserve any manual signal overrides
      setIntersections(prev => {
        const newData = generateIntersectionVehicles()
        return prev.map((old, i) => {
          const fresh = newData[i] || old
          return {
            ...fresh,
            // If user manually overrode phase, preserve it; otherwise use AI generated phase
            phase: old.overridden ? old.phase : fresh.phase,
            overridden: old.overridden,
            aiOptimized: old.aiOptimized
          }
        })
      })
    }, 3000)
    return () => clearInterval(t)
  }, [autoRefresh])

  useEffect(() => {
    // Continuously archive system throughput metrics into persistent storage
    const logT = setInterval(() => {
      const baseThroughput = 1000
      const variance = Math.floor(Math.random() * 100) - 20
      DB.appendAnalyticsSnapshot({
         throughput: baseThroughput + variance,
         time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
      })
    }, 10000)
    // push initial point
    DB.appendAnalyticsSnapshot({ throughput: 1042, time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }) })
    return () => clearInterval(logT)
  }, [])

  return (
    <TrafficContext.Provider value={{ intersections, setIntersections, autoRefresh, setAutoRefresh }}>
      {children}
    </TrafficContext.Provider>
  )
}
