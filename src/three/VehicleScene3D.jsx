import { useEffect, useRef, useState, useCallback } from 'react'
import * as THREE from 'three'
import { buildVehicle, buildScene, buildCamera, buildPedestrian, VEHICLE_TYPES, VEHICLE_BLUEPRINTS } from '../three/vehicleBuilder.js'

// Project 3D point to 2D canvas coordinates
function project(obj, camera, renderer) {
  const box = new THREE.Box3().setFromObject(obj)
  const corners = [
    new THREE.Vector3(box.min.x, box.min.y, box.min.z),
    new THREE.Vector3(box.max.x, box.min.y, box.min.z),
    new THREE.Vector3(box.min.x, box.max.y, box.min.z),
    new THREE.Vector3(box.max.x, box.max.y, box.min.z),
    new THREE.Vector3(box.min.x, box.min.y, box.max.z),
    new THREE.Vector3(box.max.x, box.min.y, box.max.z),
    new THREE.Vector3(box.min.x, box.max.y, box.max.z),
    new THREE.Vector3(box.max.x, box.max.y, box.max.z),
  ]
  const size = renderer.getSize(new THREE.Vector2())
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  corners.forEach(c => {
    c.project(camera)
    const x = (c.x * 0.5 + 0.5) * size.x
    const y = (-c.y * 0.5 + 0.5) * size.y
    if (x < minX) minX = x; if (x > maxX) maxX = x
    if (y < minY) minY = y; if (y > maxY) maxY = y
  })
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY }
}

const LANE_XS = (lanes, roadW) =>
  Array.from({ length: lanes }, (_, i) => -roadW / 2 + (i + 0.5) * (roadW / lanes))

export default function VehicleScene3D({ width = 480, height = 300, camId = 0, showDetections = true }) {
  const mountRef = useRef(null)
  const sceneRef = useRef(null)
  const cameraRef = useRef(null)
  const rendererRef = useRef(null)
  const vehiclesRef = useRef([])
  const pedsRef = useRef([])
  const animRef = useRef(null)
  const overlayRef = useRef(null)
  const [detections, setDetections] = useState([])
  const [stats, setStats] = useState({ count: 0, types: {} })

  const LANES = 3 + (camId % 2)
  const ROAD_W = LANES * 3.6

  useEffect(() => {
    const el = mountRef.current
    if (!el) return

    // Renderer — lower pixel ratio to avoid exceeding WebGL context limits on multi-feed grids
    const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'low-power' })
    renderer.setSize(width, height)
    renderer.setPixelRatio(1)             // fixed 1× — prevents GPU overload across 12 feeds
    renderer.shadowMap.enabled = false    // disable shadows in grid mode to save GPU
    el.appendChild(renderer.domElement)
    rendererRef.current = renderer

    // Pause animation when the feed scrolls out of the viewport
    let isVisible = true
    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
    }, { threshold: 0.1 })
    observer.observe(el)

    // Scene + Camera
    const { scene, roadW, roadL, lanes } = buildScene(width, height, LANES)
    const camera = buildCamera(width, height)
    // Slight per-camera angle variation
    camera.position.x = (camId % 3 - 1) * 2
    camera.position.y = 12 + (camId % 2) * 2
    camera.lookAt(0, 0, -3)
    sceneRef.current = scene
    cameraRef.current = camera

    // Spawn initial vehicles
    const laneXs = LANE_XS(LANES, ROAD_W)
    const spawnVehicle = () => {
      const type = VEHICLE_TYPES[Math.floor(Math.random() * VEHICLE_TYPES.length)]
      const v = buildVehicle(type)
      const lane = laneXs[Math.floor(Math.random() * laneXs.length)]
      v.position.set(lane, 0, 35 + Math.random() * 15)
      scene.add(v)
      vehiclesRef.current.push(v)
    }

    for (let i = 0; i < 6 + LANES; i++) {
      spawnVehicle()
      // Stagger initial positions
      vehiclesRef.current[vehiclesRef.current.length - 1].position.z =
        -35 + Math.random() * 70
    }

    // Spawn Pedestrians
    for (let i = 0; i < 6; i++) {
      const ped = buildPedestrian()
      const side = Math.random() > 0.5 ? 1 : -1
      ped.position.set(side * (roadW / 2 + 1.2 + Math.random() * 0.8), 0, -35 + Math.random() * 70)
      scene.add(ped)
      pedsRef.current.push(ped)
    }

    let frame = 0
    const animate = () => {
      animRef.current = requestAnimationFrame(animate)
      if (!isVisible) return   // skip GPU work when off-screen
      frame++

      // Move vehicles
      vehiclesRef.current.forEach(v => {
        v.position.z -= v.userData.speed
        // Rotate wheels
        v.children.forEach(child => {
          if (child.isMesh && child.geometry.type === 'CylinderGeometry') {
            child.rotation.x += v.userData.speed * 3
          }
        })
        // Recycle back to top
        if (v.position.z < -42) {
          v.position.z = 42 + Math.random() * 8
          const laneXs2 = LANE_XS(LANES, ROAD_W)
          v.position.x = laneXs2[Math.floor(Math.random() * laneXs2.length)]
          // Randomize color slightly
          const bp = VEHICLE_BLUEPRINTS[v.userData.type]
          const bodyMesh = v.children[0]
          if (bodyMesh && bodyMesh.isMesh) {
            const hue = Math.random() * 0.8
            bodyMesh.material.color.setHSL(hue, 0.6, 0.2)
          }
        }
      })

      // Move Pedestrians
      pedsRef.current.forEach(p => {
        p.position.z += p.userData.speed * p.userData.dir
        p.userData.phase += 0.2
        // Bobbing animation for walking
        p.position.y = Math.abs(Math.sin(p.userData.phase)) * 0.1
        // Reset if walk out of bounds
        if (p.position.z > 45 || p.position.z < -45) {
          p.position.z = p.userData.dir > 0 ? -42 : 42
        }
      })

      // Occasionally add a new vehicle
      if (frame % 200 === 0 && vehiclesRef.current.length < 14) spawnVehicle()

      renderer.render(scene, camera)

      // Update detection overlays every 12 frames
      if (frame % 12 === 0 && showDetections) {
        const dets = vehiclesRef.current
          .filter(v => {
            const z = v.position.z
            return z > -35 && z < 30
          })
          .map(v => {
            const rect = project(v, camera, renderer)
            const conf = 0.82 + Math.random() * 0.17
            const bp = VEHICLE_BLUEPRINTS[v.userData.type]
            return {
              id: v.uuid,
              type: v.userData.type,
              rect,
              conf: (conf * 100).toFixed(0),
              color: bp?.labelColor || '#00e676',
              speed: Math.round(v.userData.speed * 1000 * 0.9 + Math.random() * 5),
            }
          })
          .filter(d => d.rect.w > 8 && d.rect.h > 6)
        setDetections(dets)
        setStats({
          count: dets.length,
          types: dets.reduce((acc, d) => { acc[d.type] = (acc[d.type] || 0) + 1; return acc }, {})
        })
      }
    }
    animate()

    return () => {
      cancelAnimationFrame(animRef.current)
      observer.disconnect()
      vehiclesRef.current.forEach(v => scene.remove(v))
      pedsRef.current.forEach(p => scene.remove(p))
      vehiclesRef.current = []
      pedsRef.current = []
      renderer.dispose()
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement)
    }
  }, [width, height, camId])

  return (
    <div style={{ position: 'relative', width, height, overflow: 'hidden', background: '#060c18', flexShrink: 0 }}>
      {/* Three.js canvas mount */}
      <div ref={mountRef} style={{ position: 'absolute', inset: 0 }} />

      {/* SVG Detection overlay */}
      {showDetections && (
        <svg
          ref={overlayRef}
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          width={width} height={height}
        >
          {detections.map(d => (
            <g key={d.id}>
              {/* 3D-style bounding box corners */}
              <rect
                x={d.rect.x} y={d.rect.y}
                width={d.rect.w} height={d.rect.h}
                fill="none"
                stroke={d.color}
                strokeWidth={1.5}
                strokeDasharray="6 120 6 120"
                opacity={0.9}
              />
              {/* Corner markers */}
              {[
                [d.rect.x, d.rect.y],
                [d.rect.x + d.rect.w, d.rect.y],
                [d.rect.x, d.rect.y + d.rect.h],
                [d.rect.x + d.rect.w, d.rect.y + d.rect.h],
              ].map(([cx, cy], i) => {
                const lx = i === 0 || i === 2 ? cx : cx - 8
                const ly = i === 0 || i === 1 ? cy : cy - 8
                return (
                  <g key={i}>
                    <line x1={cx} y1={ly + (i < 2 ? 0 : 8)} x2={cx} y2={ly + (i < 2 ? 8 : 0)} stroke={d.color} strokeWidth={2} />
                    <line x1={lx} y1={cy} x2={lx + 8} y2={cy} stroke={d.color} strokeWidth={2} />
                  </g>
                )
              })}
              {/* Label chip */}
              <rect
                x={d.rect.x} y={d.rect.y - 18}
                width={Math.max(d.type.length * 6.5 + 44, 80)} height={17}
                rx={3} fill={d.color} opacity={0.92}
              />
              <text
                x={d.rect.x + 5} y={d.rect.y - 5}
                fill="#000" fontSize={10} fontWeight="800"
                fontFamily="'JetBrains Mono', monospace"
              >
                {d.type} {d.conf}% · {d.speed}km/h
              </text>
              {/* Confidence bar strip */}
              <rect x={d.rect.x} y={d.rect.y + d.rect.h} width={d.rect.w} height={3} fill="rgba(0,0,0,0.5)" rx={1} />
              <rect x={d.rect.x} y={d.rect.y + d.rect.h} width={d.rect.w * d.conf / 100} height={3} fill={d.color} rx={1} />
            </g>
          ))}

          {/* Scan line */}
          <line x1={0} y1={height / 2} x2={width} y2={height / 2}
            stroke="rgba(0,200,255,0.08)" strokeWidth={1} />
        </svg>
      )}

      {/* HUD Overlays */}
      <div style={{
        position: 'absolute', top: 6, left: 8, display: 'flex', alignItems: 'center', gap: 5,
        background: 'rgba(0,0,0,0.75)', borderRadius: 4, padding: '3px 8px'
      }}>
        <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#ff3d57', animation: 'pulse 1.2s infinite' }} />
        <span style={{ fontSize: 9, fontWeight: 800, color: '#fff', letterSpacing: 0.5 }}>REC  3D-AI</span>
      </div>

      <div style={{
        position: 'absolute', top: 6, right: 8,
        background: 'rgba(0,0,0,0.75)', borderRadius: 4, padding: '3px 8px',
        fontSize: 9, fontFamily: 'JetBrains Mono, monospace', color: 'var(--accent-cyan)', fontWeight: 600
      }}>
        {stats.count} DETECTED
      </div>

      {stats.count > 0 && (
        <div style={{
          position: 'absolute', bottom: 6, left: 8,
          background: 'rgba(0,0,0,0.75)', borderRadius: 4, padding: '3px 8px',
          display: 'flex', gap: 6, flexWrap: 'wrap'
        }}>
          {Object.entries(stats.types).map(([type, count]) => {
            const bp = VEHICLE_BLUEPRINTS[type]
            return (
              <span key={type} style={{ fontSize: 9, fontWeight: 700, color: bp?.labelColor || '#fff' }}>
                {type}: {count}
              </span>
            )
          })}
        </div>
      )}

      <div style={{
        position: 'absolute', bottom: 6, right: 8,
        background: 'rgba(0,0,0,0.75)', borderRadius: 4, padding: '3px 8px',
        fontSize: 9, color: '#ce93d8', fontWeight: 700
      }}>3D-MODEL DETECT</div>
    </div>
  )
}
