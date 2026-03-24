import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

// ─── Biome Environmental Themes ───
const BIOMES = [
  { bg: 0x8ea0b5, road: 0x93a5b8, ground: 0x8393a5, light: 1.2, name: "Urban", propType: 'building' },        // City blocks
  { bg: 0xc3d1df, road: 0xa69d8d, ground: 0xc5ae8d, light: 1.4, name: "Desert", propType: 'cactus' },          // Arid desert
  { bg: 0x5a636c, road: 0x626c75, ground: 0x5a646c, light: 0.8, name: "Coastal", propType: 'tree', hasWater: true }, // Lakes/Coastal
  { bg: 0x7fa2c4, road: 0x87abca, ground: 0x708a70, light: 1.3, name: "Forest", propType: 'tree' },            // Evergreen woods
]

// ─── 3D Procedural Builders ───

function buildVehicleMesh(width, height, length, colorHex, shapeType = 'car') {
  const group = new THREE.Group()
  const mat = new THREE.MeshStandardMaterial({ 
    color: colorHex, 
    roughness: 0.4, 
    metalness: 0.1
  })
  
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, length), mat)
  body.position.y = height / 2 + 0.2
  body.castShadow = true
  group.add(body)

  if (shapeType === 'car' || shapeType === 'truck') {
    const cabGeo = new THREE.BoxGeometry(width * 0.8, height * 0.7, length * 0.5)
    const cabMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.1, metalness: 0.8 })
    const cabin = new THREE.Mesh(cabGeo, cabMat)
    cabin.position.set(0, height + (height * 0.35), shapeType === 'car' ? -0.2 : length * 0.2)
    group.add(cabin)
  }

  const tailGeo = new THREE.BoxGeometry(width * 0.8, 0.1, 0.05)
  const tailMat = new THREE.MeshStandardMaterial({ color: 0xff0000, emissive: 0xff1111, emissiveIntensity: 2 })
  const tail = new THREE.Mesh(tailGeo, tailMat)
  tail.position.set(0, height / 2 + 0.3, length / 2 + 0.01)
  group.add(tail)

  if (shapeType === 'bike') {
    const headMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 3 })
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.05), headMat)
    hl.position.set(0, height / 2 + 0.2, -length / 2 - 0.01)
    group.add(hl)
  }

  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 })
  const r = shapeType === 'truck' || shapeType === 'bus' ? 0.45 : 0.35
  const wheelGeo = new THREE.CylinderGeometry(r, r, width > 0.8 ? 0.25 : 0.1, 16)
  wheelGeo.rotateZ(Math.PI / 2)
  const wx = width / 2 + (width > 0.8 ? 0.05 : 0)
  const wy = r
  const wz = length / 2 - r - 0.2
  const wheels = shapeType === 'bike' ? [[0, wy, wz], [0, wy, -wz]] : [[wx, wy, wz], [-wx, wy, wz], [wx, wy, -wz], [-wx, wy, -wz]]
  if (shapeType === 'truck' || shapeType === 'bus') { wheels.push([wx, wy, 0], [-wx, wy, 0]) }
  wheels.forEach(([x, y, z]) => {
    const w = new THREE.Mesh(wheelGeo, wheelMat)
    w.position.set(x, y, z)
    group.add(w)
  })

  return group
}

function buildFleetVehicle(colorHex, type) {
  switch (type) {
    case 'truck': return buildVehicleMesh(2.4, 1.2, 7.0, colorHex, 'truck')
    case 'bus':   return buildVehicleMesh(2.5, 2.0, 10.0, colorHex, 'bus')
    case 'bike':  return buildVehicleMesh(0.6, 0.8, 2.2, colorHex, 'bike')
    case 'car':
    default:      return buildVehicleMesh(1.8, 0.65, 4.4, colorHex, 'car')
  }
}

// Environment Builders
function buildFSDTree() {
  const group = new THREE.Group()
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5a554c, roughness: 0.9 })
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 2.5, 5), trunkMat)
  trunk.position.y = 1.25
  trunk.castShadow = true
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x5e735e, flatShading: true, roughness: 0.8 })
  const leaves = new THREE.Mesh(new THREE.DodecahedronGeometry(1.6, 0), leafMat)
  leaves.position.y = 3.6
  leaves.castShadow = true
  group.add(trunk, leaves)
  return group
}

function buildFSDBuilding() {
  const group = new THREE.Group()
  const h = 6 + Math.random() * 12
  const w = 4 + Math.random() * 6
  const d = 4 + Math.random() * 6
  const mat = new THREE.MeshStandardMaterial({ color: 0x3a3f44, roughness: 0.8 })
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
  mesh.position.y = h / 2
  mesh.castShadow = true
  group.add(mesh)
  return group
}

function buildFSDCactus() {
  const group = new THREE.Group()
  const mat = new THREE.MeshStandardMaterial({ color: 0x6b805c, roughness: 0.9 })
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 3.5), mat)
  trunk.position.y = 1.75
  trunk.castShadow = true
  group.add(trunk)
  if (Math.random() > 0.4) {
    const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.5), mat)
    arm1.position.set(0.6, 2.0, 0)
    arm1.rotation.z = Math.PI / 4
    arm1.castShadow = true
    group.add(arm1)
  }
  return group
}

function buildTrafficSignal(roadWidth) {
  const group = new THREE.Group()
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.7 })
  
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 8, 8), metalMat)
  pole.position.set(0, 4, 0)
  pole.castShadow = true
  group.add(pole)

  const armWidth = roadWidth / 2 + 1
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, armWidth, 8), metalMat)
  arm.rotation.z = Math.PI / 2
  arm.position.set(armWidth / 2, 7.8, 0)
  arm.castShadow = true
  group.add(arm)

  const boxMat = new THREE.MeshStandardMaterial({ color: 0x111111 })
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.0, 0.4), boxMat)
  box.position.set(armWidth - 1, 7.4, 0)
  group.add(box)

  const colors = [0xff0000, 0xffcc00, 0x00ff00]
  const activeColor = colors[Math.floor(Math.random() * colors.length)]
  const lightGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.05, 16)
  lightGeo.rotateX(Math.PI / 2)
  ;[0, 1, 2].forEach(i => {
    const isLit = colors[i] === activeColor
    const lMat = new THREE.MeshStandardMaterial({ 
      color: isLit ? colors[i] : 0x222222, 
      emissive: isLit ? colors[i] : 0x000000, 
      emissiveIntensity: isLit ? 2 : 0 
    })
    const lMesh = new THREE.Mesh(lightGeo, lMat)
    lMesh.position.set(armWidth - 1, 7.7 - (i * 0.3), -0.21)
    group.add(lMesh)
  })

  return group
}

import { TrafficContext } from '../context/TrafficContext.jsx'
import { useContext } from 'react'
import { DB } from '../utils/storage.js'

export default function TeslaBEV({ width = 480, height = 480, sensorId = 0, camName = "Avenue" }) {
  const mountRef = useRef(null)
  const [fleetLabels, setFleetLabels] = useState([])
  const { intersections } = useContext(TrafficContext)
  
  const weatherRef = useRef(DB.getWeather())
  useEffect(() => {
    const wUpdate = () => { weatherRef.current = DB.getWeather() }
    window.addEventListener('weatherChanged', wUpdate)
    return () => window.removeEventListener('weatherChanged', wUpdate)
  }, [])
  
  const globalPhase = intersections ? intersections[sensorId % intersections.length]?.phase : 'green'
  const phaseRef = useRef(globalPhase)
  useEffect(() => { phaseRef.current = globalPhase }, [globalPhase])

  const biome = BIOMES[sensorId % BIOMES.length]
  const laneCount = 2 + (sensorId % 3) // 2, 3, or 4 lanes
  const laneWidth = 3.8
  const roadRotationY = (sensorId % 5 - 2) * 0.08
  const hasZebraCrossing = sensorId % 3 === 0

  // The base speed of the scrolling environment (how fast the "drone" camera flies)
  const droneSpeed = 45 + (sensorId % 10)

  useEffect(() => {
    const el = mountRef.current
    if (!el) return

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    
    renderer.setClearColor(biome.bg)
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.fog = new THREE.Fog(biome.bg, 25, 100) 

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 150)
    // Raised camera to float above traffic since ego car is gone
    const camX = Math.sin(roadRotationY) * 9.5
    const camZ = Math.cos(roadRotationY) * 9.5
    camera.position.set(camX, 8, camZ + 5)
    camera.lookAt(0, 1, -25)

    const ambient = new THREE.AmbientLight(0xffffff, 0.8)
    scene.add(ambient)

    const sun = new THREE.DirectionalLight(0xffffff, biome.light)
    sun.position.set(-10, 40, 20)
    sun.castShadow = true
    sun.shadow.camera.top = 40
    sun.shadow.camera.bottom = -40
    sun.shadow.camera.left = -30
    sun.shadow.camera.right = 30
    scene.add(sun)

    const envGroup = new THREE.Group()
    envGroup.rotation.y = roadRotationY
    scene.add(envGroup)

    // Vast ground plane matching biome
    const groundGeo = new THREE.PlaneGeometry(300, 400)
    const groundMat = new THREE.MeshStandardMaterial({ color: biome.ground, roughness: 1.0 })
    const ground = new THREE.Mesh(groundGeo, groundMat)
    ground.rotation.x = -Math.PI / 2
    ground.position.set(0, -0.05, -50)
    ground.receiveShadow = true
    envGroup.add(ground)

    // Road plane
    const planeGeo = new THREE.PlaneGeometry(laneCount * laneWidth + 2, 300)
    const planeMat = new THREE.MeshStandardMaterial({ color: biome.road, roughness: 0.7, metalness: 0.1 })
    const plane = new THREE.Mesh(planeGeo, planeMat)
    plane.rotation.x = -Math.PI / 2
    plane.position.set(0, 0, -50)
    plane.receiveShadow = true
    envGroup.add(plane)

    const halfRoad = (laneCount * laneWidth) / 2
    
    // Lane Lines
    const lineMat = new THREE.MeshBasicMaterial({ color: 0x222222, opacity: 0.35, transparent: true })
    for (let i = 0; i <= laneCount; i++) {
      const x = -halfRoad + (i * laneWidth)
      const lineGeo = new THREE.PlaneGeometry(0.06, 300)
      const line = new THREE.Mesh(lineGeo, lineMat)
      line.rotation.x = -Math.PI / 2
      line.position.set(x, 0.01, -50)
      envGroup.add(line)
    }

    // Footpaths (Sidewalks) & Curbs
    const footpathWidth = 3.5
    const fpGeo = new THREE.PlaneGeometry(footpathWidth, 300)
    const fpMat = new THREE.MeshStandardMaterial({ color: 0x3d414a, roughness: 0.9 })
    const curbGeo = new THREE.BoxGeometry(0.3, 0.15, 300)
    const curbMat = new THREE.MeshStandardMaterial({ color: 0x555a66 })
    
    ;[-1, 1].forEach(side => {
      // Concrete Sidewalk
      const fp = new THREE.Mesh(fpGeo, fpMat)
      fp.rotation.x = -Math.PI / 2
      fp.position.set(side * (halfRoad + footpathWidth / 2), 0.02, -50)
      fp.receiveShadow = true
      envGroup.add(fp)

      // Elevated Curb
      const curb = new THREE.Mesh(curbGeo, curbMat)
      curb.position.set(side * (halfRoad + 0.15), 0.075, -50)
      envGroup.add(curb)
    })

    // Coastal Water Plane (if applicable)
    if (biome.hasWater) {
      const waterMat = new THREE.MeshStandardMaterial({ color: 0x3a5d85, roughness: 0.1, metalness: 0.8, transparent: true, opacity: 0.9 })
      const water = new THREE.Mesh(new THREE.PlaneGeometry(60, 300), waterMat)
      water.rotation.x = -Math.PI / 2
      water.position.set(-halfRoad - 35, 0.01, -50)
      envGroup.add(water)
    }

    // ── Static Environmental Dressings ──
    const propsGroup = new THREE.Group()
    envGroup.add(propsGroup)

    // Biome-specific props along sidewalks
    for (let z = -20; z >= -120; z -= 15) {
      ;[-1, 1].forEach(side => {
        // Skip water side for props in coastal biome
        if (biome.hasWater && side === -1) return 

        if (Math.random() > 0.3) {
          let prop
          if (biome.propType === 'building') {
            prop = buildFSDBuilding()
            // Push buildings much further back so they never clip into the street or footpath
            prop.position.set(side * (halfRoad + footpathWidth + 5 + Math.random() * 4), 0.05, z)
            prop.rotation.y = (Math.random() - 0.5) * 0.2
          }
          else if (biome.propType === 'cactus') {
            prop = buildFSDCactus()
            prop.position.set(side * (halfRoad + footpathWidth + 1 + Math.random() * 3), 0.05, z)
          } 
          else {
            prop = buildFSDTree()
            prop.position.set(side * (halfRoad + footpathWidth + 1 + Math.random() * 3), 0.05, z)
          }

          propsGroup.add(prop)
        }
      })
    }

    // Traffic Signals & Zebra Crossings
    for (let z = -30; z >= -150; z -= 60) {
      const signalL = buildTrafficSignal(halfRoad * 2)
      signalL.position.set(-halfRoad - 1, 0, z)
      
      // Override the spawned signal lights directly based on global phase!
      signalL.children.slice(-3).forEach(lightMesh => {
         const mat = lightMesh.material
         const cHex = `#${mat.color.getHexString()}`
         if (globalPhase === 'red' && cHex === 'ff0000') mat.emissiveIntensity = 4
         else if (globalPhase === 'green' && cHex === '00ff00') mat.emissiveIntensity = 4
         else if (globalPhase === 'amber' && cHex === 'ffcc00') mat.emissiveIntensity = 4
         else mat.emissiveIntensity = 0
      })
      propsGroup.add(signalL)

      const signalR = buildTrafficSignal(halfRoad * 2)
      signalR.rotation.y = Math.PI
      signalR.position.set(halfRoad + 1, 0, z)
      signalR.children.slice(-3).forEach(lightMesh => {
         const mat = lightMesh.material
         const cHex = `#${mat.color.getHexString()}`
         if (globalPhase === 'red' && cHex === 'ff0000') mat.emissiveIntensity = 4
         else if (globalPhase === 'green' && cHex === '00ff00') mat.emissiveIntensity = 4
         else if (globalPhase === 'amber' && cHex === 'ffcc00') mat.emissiveIntensity = 4
         else mat.emissiveIntensity = 0
      })
      propsGroup.add(signalR)

      if (hasZebraCrossing || z === -90) {
        const cwMat = new THREE.MeshBasicMaterial({ color: 0xffffff, opacity: 0.8, transparent: true })
        for (let x = -halfRoad + 0.4; x < halfRoad; x += 0.8) {
          const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 3), cwMat)
          stripe.rotation.x = -Math.PI / 2
          stripe.position.set(x, 0.02, z)
          propsGroup.add(stripe)
        }
      }
    }

    // ── Vehicles ──
    const fleet = []
    
    // Spawn Fleet Traffic
    const laneXs = []
    for (let i = 0; i < laneCount; i++) { laneXs.push(-halfRoad + (laneWidth / 2) + (i * laneWidth)) }

    const vTypes = ['car', 'car', 'car', 'truck', 'bus', 'bike']
    for (let i = 0; i < 9 + (sensorId % 4); i++) {
      const cHex = [0xa0aab0, 0x889299, 0xb8c0c4, 0x5a6064][i % 4]
      const vt = vTypes[Math.floor(Math.random() * vTypes.length)]
      const car = buildFleetVehicle(cHex, vt)
      
      const lx = laneXs[Math.floor(Math.random() * laneXs.length)]
      const lz = -15 - Math.random() * 80 
      car.position.set(lx, 0, lz)
      
      const speed = 35 + Math.floor(Math.random() * 35)

      // Phase 5 Tracking Setup
      const trackingIds = DB.getTrackedVehicles()
      const isTracked = trackingIds.length > 0 && Math.random() > 0.85 // 15% spawn chance if DB records exist
      let plate = null
      if (isTracked) {
         plate = trackingIds[Math.floor(Math.random() * trackingIds.length)]
         
         // Glowing Mesh Box
         const glowGeo = new THREE.BoxGeometry(2.4, 2, 5)
         const glowMat = new THREE.MeshBasicMaterial({ color: 0xff1111, wireframe: true, transparent: true, opacity: 0.8 })
         const glowMesh = new THREE.Mesh(glowGeo, glowMat)
         glowMesh.position.y = 1
         car.add(glowMesh)
      }
      
      car.userData = { 
        baseZ: lz, 
        baseX: lx,
        targetX: lx,
        targetRotY: 0,
        currentVelocity: (speed - droneSpeed) * 0.003,
        speed: speed,
        type: vt.toUpperCase(),
        phase: Math.random() * Math.PI * 2,
        willTurn: Math.random() > 0.75 ? (Math.random() > 0.5 ? 'left' : 'right') : false,
        isTurning: false,
        isTracked,
        plate
      }
      envGroup.add(car)
      fleet.push(car)
    }

    // ── Animation Loop ──
    let isActive = true
    let time = 0
    let frame = 0
    let globalEnvZOffset = 0 
    const animId = { current: null }

    const observer = new IntersectionObserver(([e]) => { isActive = e.isIntersecting }, { threshold: 0.05 })
    observer.observe(el)

    const speedMPS = droneSpeed * (1000 / 3600) * 0.016 // distance per frame

    // Weather Particle System
    const particleCount = 3000
    const pGeom = new THREE.BufferGeometry()
    const pPos = new Float32Array(particleCount * 3)
    const pVelocity = new Float32Array(particleCount)
    for(let i=0; i<particleCount; i++) {
      pPos[i*3] = (Math.random() - 0.5) * 160
      pPos[i*3+1] = Math.random() * 80
      pPos[i*3+2] = (Math.random() - 0.5) * 160 - 50
      pVelocity[i] = 0.5 + Math.random() * 1.5
    }
    pGeom.setAttribute('position', new THREE.BufferAttribute(pPos, 3))
    const pMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.5, transparent: true, opacity: 0 })
    const pSystem = new THREE.Points(pGeom, pMat)
    scene.add(pSystem)

    const animate = () => {
      if (!mountRef.current) return
      animId.current = requestAnimationFrame(animate) // Changed from animationFrameId to animId.current

      // Weather Physics & Environment Lerping
      const wState = weatherRef.current
      let targetFogDensity = 0.005
      let pColor = 0xffffff
      let pOpacity = 0
      let pSize = 0.5
      let fallSpeedMult = 1
      const targetClearColor = new THREE.Color(0x1a1a2e)

      if (wState === 'rain') {
         targetFogDensity = 0.015; pColor = 0x88ccff; pOpacity = 0.6; pSize = 0.3; fallSpeedMult = 4; targetClearColor.setHex(0x10151c)
      } else if (wState === 'snow') {
         targetFogDensity = 0.02; pOpacity = 0.8; pSize = 0.8; fallSpeedMult = 0.8; targetClearColor.setHex(0x2a303c)
      } else if (wState === 'fog') {
         targetFogDensity = 0.08; pOpacity = 0; targetClearColor.setHex(0x3a404c)
      }
      
      scene.fog.density += (targetFogDensity - scene.fog.density) * 0.02
      scene.fog.color.lerp(targetClearColor, 0.02)
      renderer.setClearColor(scene.fog.color)
      pMat.opacity += (pOpacity - pMat.opacity) * 0.05
      pMat.color.lerp(new THREE.Color(pColor), 0.05)
      pMat.size = pSize

      if (pMat.opacity > 0.05) {
         const positions = pGeom.attributes.position.array
         for(let i=0; i<particleCount; i++) {
            positions[i*3+1] -= pVelocity[i] * fallSpeedMult
            if (wState === 'rain') positions[i*3+2] += speedMPS * 1.5 // rain slants
            else if (wState === 'snow') positions[i*3] += Math.sin(time * 2 + i) * 0.05 // snow swirls

            if (positions[i*3+1] < 0) {
               positions[i*3+1] = 80
               positions[i*3+2] = (Math.random() - 0.5) * 160 - 50
            }
         }
         pGeom.attributes.position.needsUpdate = true
      }

      if (!isActive) return
      time += 0.016
      frame++

      globalEnvZOffset += speedMPS
      if (globalEnvZOffset > 60) globalEnvZOffset = 0 
      propsGroup.position.z = globalEnvZOffset

      fleet.forEach(car => {
        // Lane Changing Logic
        if (!car.userData.isTurning && Math.random() < 0.003) {
           const currentIdx = laneXs.indexOf(car.userData.targetX)
           if (currentIdx !== -1) {
             const dir = Math.random() > 0.5 ? 1 : -1
             const newIdx = Math.max(0, Math.min(laneCount - 1, currentIdx + dir))
             if (newIdx !== currentIdx) {
               car.userData.targetX = laneXs[newIdx]
               car.userData.targetRotY = -dir * 0.15 
             }
           }
        }

        // Steer lerp
        if (Math.abs(car.userData.baseX - car.userData.targetX) > 0.05 && !car.userData.isTurning) {
           car.userData.baseX += (car.userData.targetX - car.userData.baseX) * 0.05
           car.rotation.y += (car.userData.targetRotY - car.rotation.y) * 0.1
        } else if (!car.userData.isTurning) {
           car.rotation.y += (0 - car.rotation.y) * 0.1
        }
        car.position.x = car.userData.baseX

        // Turning Logic
        const nearIntersection = car.userData.baseZ > -95 && car.userData.baseZ < -85
        if (hasZebraCrossing && car.userData.willTurn && nearIntersection && !car.userData.isTurning) {
           car.userData.isTurning = true
           car.userData.turnDir = car.userData.willTurn === 'left' ? 1 : -1
        }

        if (car.userData.isTurning) {
           car.userData.baseX += car.userData.turnDir * 0.15
           car.userData.targetX = car.userData.baseX
           car.rotation.y += (car.userData.turnDir * Math.PI / 2 - car.rotation.y) * 0.1
           
           if (Math.abs(car.userData.baseX) > 25) {
               car.userData.isTurning = false
               car.userData.baseZ = -120
               car.userData.willTurn = false
               car.userData.targetX = laneXs[Math.floor(Math.random() * laneXs.length)]
               car.userData.baseX = car.userData.targetX
               car.rotation.y = 0
           }
        } else {
           // Signal Braking Override logic
           let targetVelocity = (car.userData.speed - droneSpeed) * 0.003
           
           if (phaseRef.current === 'red') {
               const isBrakingZone = car.userData.baseZ > -130 && car.userData.baseZ < -50
               if (isBrakingZone) {
                   targetVelocity = speedMPS // Matches environment speed, stopping car functionally relative to world
               }
           }
           
           car.userData.currentVelocity += (targetVelocity - car.userData.currentVelocity) * 0.08

           // Longitudinal Movement
           car.userData.baseZ += car.userData.currentVelocity
           if (car.userData.baseZ < -140) {
               car.userData.baseZ = -5
               car.userData.targetX = laneXs[Math.floor(Math.random() * laneXs.length)]
               car.userData.baseX = car.userData.targetX
               car.userData.willTurn = Math.random() > 0.8 ? (Math.random() > 0.5 ? 'left' : 'right') : false
           }
           if (car.userData.baseZ > 10) car.userData.baseZ = -130
           car.position.z = car.userData.baseZ + Math.sin(time + car.userData.phase) * 0.5
        }
      })

      renderer.render(scene, camera)

      if (frame % 3 === 0) {
        const labels = []
        fleet.forEach(car => {
          if (car.position.z < -90 || car.position.z > 5) return 
          const pos = new THREE.Vector3().copy(car.position)
          // Taller vehicles require higher label offsets
          pos.y += car.userData.type === 'TRUCK' || car.userData.type === 'BUS' ? 3.0 : 1.8 
          
          pos.applyMatrix4(envGroup.matrixWorld)
          pos.project(camera)
          if (pos.z > 1) return 

          labels.push({
            id: car.uuid,
            x: (pos.x * 0.5 + 0.5) * width,
            y: (-pos.y * 0.5 + 0.5) * height,
            speed: car.userData.speed,
            type: car.userData.type,
            isTracked: car.userData.isTracked,
            plate: car.userData.plate
          })
        })
        setFleetLabels(labels)
      }
    }
    animate()

    return () => {
      cancelAnimationFrame(animId.current)
      observer.disconnect()
      renderer.dispose()
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement)
    }
  }, [width, height, sensorId])

  return (
    <div style={{ position: 'relative', width, height, overflow: 'hidden', borderRadius: 0, background: '#' + biome.bg.toString(16), fontFamily: '"Inter", -apple-system, sans-serif' }}>
      <div ref={mountRef} style={{ position: 'absolute', inset: 0 }} />

      {/* Floating 2D Speed Labels */}
      {fleetLabels.map(l => (
        <div key={l.id} style={{
          position: 'absolute', left: l.x, top: l.y,
          transform: 'translate(-50%, -100%)', pointerEvents: 'none',
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          transition: 'left 0.1s linear, top 0.1s linear',
          opacity: l.y < 20 || l.y > height - 20 ? 0 : 1
        }}>
          {l.isTracked ? (
            <div style={{
              fontSize: 10, fontWeight: 900, color: '#ff3333', textShadow: '0 2px 6px rgba(255,0,0,0.6)',
              background: 'rgba(255,0,0,0.15)', padding: '4px 8px', borderRadius: 4,
              border: '1px solid rgba(255,50,50,0.6)', animation: 'pulse 1s infinite'
            }}>
               🚨 TRACKED: {l.plate} 🚨
            </div>
          ) : (
            <>
              <div style={{
                fontSize: 10, fontWeight: 800, color: '#ffffff', textShadow: '0 2px 6px rgba(0,0,0,0.6)',
                background: 'rgba(0,0,0,0.4)', padding: '2px 6px', borderRadius: 6, border: '1px solid rgba(255,255,255,0.1)'
              }}>
                {l.speed} <span style={{ opacity: 0.7, fontSize: 8 }}>km/h</span>
              </div>
              <div style={{ fontSize: 7, fontWeight: 800, color: '#aaa', marginTop: 2, background: 'rgba(0,0,0,0.2)', padding: '1px 3px', borderRadius: 2 }}>
                {l.type}
              </div>
            </>
          )}
        </div>
      ))}

      {/* Street Signage */}
      <div style={{ position: 'absolute', top: 20, left: 20, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ background: '#1a1d24', border: '1px solid #333', padding: '6px 12px', borderRadius: 6, fontSize: 13, color: '#fff', fontWeight: 800, boxShadow: '0 4px 12px rgba(0,0,0,0.3)' }}>
          {camName}
        </div>
        <div style={{ background: 'rgba(26,29,36,0.8)', border: '1px solid rgba(51,51,51,0.5)', padding: '4px 10px', borderRadius: 4, fontSize: 11, color: '#aaa', fontWeight: 700 }}>
          CAM {String(sensorId + 1).padStart(2,'0')} · {biome.name.toUpperCase()} BIOME
        </div>
      </div>

      {/* Bottom Info Bar */}
      <div style={{ position: 'absolute', bottom: 20, right: 30, fontSize: 18, fontWeight: 700, color: '#ffffff', textShadow: '0 1px 6px rgba(0,0,0,0.4)' }}>
        LIVE FEED
      </div>
      <div style={{ position: 'absolute', bottom: 20, left: 30, display: 'flex', gap: 14, fontSize: 12, fontWeight: 700, color: '#ffffff', textShadow: '0 1px 6px rgba(0,0,0,0.4)', opacity: 0.7 }}>
        <span>{laneCount} LANES</span>
        <span>DRONE SPEED {droneSpeed} km/h</span>
      </div>
    </div>
  )
}
