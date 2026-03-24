import * as THREE from 'three'

// ─── Vehicle blueprint definitions ───────────────────────────────────────────
export const VEHICLE_BLUEPRINTS = {
  Car: {
    color: 0x1a5276,
    bodyW: 1.8, bodyH: 0.65, bodyL: 4.0,
    roofW: 1.4, roofH: 0.55, roofL: 2.0,
    wheelR: 0.32, wheelW: 0.22,
    speed: 0.06,
    label: 'Car',
    labelColor: '#00e676',
  },
  Truck: {
    color: 0x6e2f1a,
    bodyW: 2.4, bodyH: 1.5, bodyL: 8.0,
    roofW: 2.2, roofH: 0.5, roofL: 2.2,
    wheelR: 0.5, wheelW: 0.3,
    speed: 0.04,
    label: 'Truck',
    labelColor: '#ffc107',
  },
  Bus: {
    color: 0x1d4e2e,
    bodyW: 2.5, bodyH: 2.0, bodyL: 10.0,
    roofW: 2.4, roofH: 0.2, roofL: 9.8,
    wheelR: 0.5, wheelW: 0.3,
    speed: 0.035,
    label: 'Bus',
    labelColor: '#00c8ff',
  },
  Motorcycle: {
    color: 0x2c0a5e,
    bodyW: 0.6, bodyH: 0.7, bodyL: 2.2,
    roofW: 0.5, roofH: 0.3, roofL: 0.8,
    wheelR: 0.32, wheelW: 0.1,
    speed: 0.09,
    label: 'Motorcycle',
    labelColor: '#ce93d8',
  },
  SUV: {
    color: 0x1a3a5c,
    bodyW: 1.9, bodyH: 0.8, bodyL: 4.5,
    roofW: 1.7, roofH: 0.6, roofL: 2.6,
    wheelR: 0.36, wheelW: 0.24,
    speed: 0.055,
    label: 'SUV',
    labelColor: '#ff9800',
  },
  Van: {
    color: 0x2d4a1e,
    bodyW: 2.0, bodyH: 1.6, bodyL: 5.5,
    roofW: 1.9, roofH: 0.15, roofL: 5.3,
    wheelR: 0.36, wheelW: 0.24,
    speed: 0.045,
    label: 'Van',
    labelColor: '#80cbc4',
  },
}

export const VEHICLE_TYPES = Object.keys(VEHICLE_BLUEPRINTS)

// ─── Environment Details ───────────────────────────────────────────────────────
export function buildTree() {
  const group = new THREE.Group()
  
  const trunkMat = new THREE.MeshPhongMaterial({ color: 0x4a3b32, roughness: 0.9 })
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.4, 2.5, 7), trunkMat)
  trunk.position.y = 1.25
  trunk.castShadow = true

  const leavesMat = new THREE.MeshPhongMaterial({ color: 0x1c3d1e, flatShading: true, shininess: 5 })
  const leavesGeo = new THREE.DodecahedronGeometry(1.6, 1)
  const leaves = new THREE.Mesh(leavesGeo, leavesMat)
  leaves.position.y = 3.6
  leaves.castShadow = true
  
  // Add another leaf cluster for realism
  const leaves2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.2, 1), leavesMat)
  leaves2.position.set(0.5, 4.2, -0.4)
  leaves2.castShadow = true

  group.add(trunk, leaves, leaves2)
  return group
}

export function buildPedestrian() {
  const group = new THREE.Group()
  const mat = new THREE.MeshPhongMaterial({ color: Math.random() > 0.5 ? 0x224455 : 0x663344, flatShading: true })
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 0.7, 4, 8), mat)
  body.position.y = 0.8
  body.castShadow = true

  const skinMat = new THREE.MeshPhongMaterial({ color: 0xeebb99 })
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), skinMat)
  head.position.y = 1.6
  head.castShadow = true

  group.add(body, head)
  group.userData = { speed: 0.01 + Math.random() * 0.015, phase: Math.random() * Math.PI * 2, dir: Math.random() > 0.5 ? 1 : -1 }
  return group
}

// ─── Build a full 3D vehicle mesh group ──────────────────────────────────────
function makeWheel(r, w, bp) {
  const geo = new THREE.CylinderGeometry(r, r, w, 16)
  const mat = new THREE.MeshPhongMaterial({ color: 0x111111, shininess: 60 })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.rotation.z = Math.PI / 2
  // Hub cap
  const hubGeo = new THREE.CylinderGeometry(r * 0.4, r * 0.4, w + 0.01, 12)
  const hubMat = new THREE.MeshPhongMaterial({ color: 0xaaaaaa, shininess: 120 })
  const hub = new THREE.Mesh(hubGeo, hubMat)
  hub.rotation.z = Math.PI / 2
  mesh.add(hub)
  return mesh
}

export function buildVehicle(type) {
  const bp = VEHICLE_BLUEPRINTS[type] || VEHICLE_BLUEPRINTS.Car
  const group = new THREE.Group()
  group.userData = { type, bp, speed: bp.speed + (Math.random() - 0.5) * 0.01 }

  // Body
  const bodyGeo = new THREE.BoxGeometry(bp.bodyW, bp.bodyH, bp.bodyL)
  const bodyMat = new THREE.MeshPhongMaterial({
    color: bp.color, shininess: 120, specular: 0x444444,
  })
  const body = new THREE.Mesh(bodyGeo, bodyMat)
  body.position.y = bp.wheelR + bp.bodyH / 2
  body.castShadow = true
  body.receiveShadow = true
  group.add(body)

  // Roof / Cabin
  if (type !== 'Motorcycle') {
    const roofGeo = new THREE.BoxGeometry(bp.roofW, bp.roofH, bp.roofL)
    const roofMat = new THREE.MeshPhongMaterial({
      color: new THREE.Color(bp.color).multiplyScalar(0.75), shininess: 100,
    })
    const roof = new THREE.Mesh(roofGeo, roofMat)
    roof.position.y = bp.wheelR + bp.bodyH + bp.roofH / 2
    roof.position.z = type === 'Truck' ? bp.bodyL / 2 - bp.roofL / 2 - 0.3 : 0
    roof.castShadow = true
    group.add(roof)
  }

  // Windows (glass-like planes)
  if (type === 'Car' || type === 'SUV') {
    const winMat = new THREE.MeshPhongMaterial({ color: 0x88ccff, opacity: 0.6, transparent: true, shininess: 200 })
    const frontWin = new THREE.Mesh(new THREE.PlaneGeometry(bp.roofW - 0.1, bp.roofH - 0.05), winMat)
    frontWin.position.set(0, bp.wheelR + bp.bodyH + bp.roofH / 2, bp.roofL / 2 + 0.01)
    group.add(frontWin)
  }

  // Wheels (4 corners)
  const wx = bp.bodyW / 2 + bp.wheelW / 2
  const wy = bp.wheelR
  const wz1 = bp.bodyL / 2 - bp.wheelR * 1.2
  const wz2 = -bp.bodyL / 2 + bp.wheelR * 1.2
  const wheelPositions = [
    [wx, wy, wz1], [-wx, wy, wz1],
    [wx, wy, wz2], [-wx, wy, wz2],
  ]
  if (type === 'Truck' || type === 'Bus') {
    wheelPositions.push([wx, wy, 0], [-wx, wy, 0])
  }
  wheelPositions.forEach(([x, y, z]) => {
    const w = makeWheel(bp.wheelR, bp.wheelW, bp)
    w.position.set(x, y, z)
    group.add(w)
  })

  // Headlights
  const lightMat = new THREE.MeshPhongMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.9 })
  const lightGeo = new THREE.BoxGeometry(0.25, 0.1, 0.05)
  ;[-0.5, 0.5].forEach(ox => {
    const light = new THREE.Mesh(lightGeo, lightMat)
    light.position.set(ox * (bp.bodyW / 1.5), bp.wheelR + bp.bodyH * 0.7, bp.bodyL / 2 + 0.01)
    group.add(light)
  })

  // Tail lights (red)
  const tailMat = new THREE.MeshPhongMaterial({ color: 0xff2200, emissive: 0xff0000, emissiveIntensity: 0.8 })
  ;[-0.5, 0.5].forEach(ox => {
    const tail = new THREE.Mesh(lightGeo, tailMat)
    tail.position.set(ox * (bp.bodyW / 1.5), bp.wheelR + bp.bodyH * 0.7, -bp.bodyL / 2 - 0.01)
    group.add(tail)
  })

  // Side Mirrors
  if (type === 'Car' || type === 'SUV') {
    const mirrorGeo = new THREE.BoxGeometry(0.15, 0.1, 0.1)
    const mirrorMat = new THREE.MeshPhongMaterial({ color: 0x111111 })
    ;[-1, 1].forEach(side => {
      const mirror = new THREE.Mesh(mirrorGeo, mirrorMat)
      mirror.position.set(side * (bp.bodyW / 2 + 0.05), bp.wheelR + bp.bodyH * 0.8, bp.bodyL / 4)
      group.add(mirror)
    })
  }

  return group
}

// ─── Build road scene ────────────────────────────────────────────────────────
export function buildScene(width, height, lanes = 3) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x080e1c)
  scene.fog = new THREE.Fog(0x080e1c, 28, 55)

  // Hemisphere light (sky)
  const hemi = new THREE.HemisphereLight(0x2244aa, 0x080e1c, 0.6)
  scene.add(hemi)

  // Directional light (sun / street lamp)
  const dir = new THREE.DirectionalLight(0xffffff, 1.0)
  dir.position.set(10, 20, 10)
  dir.castShadow = true
  dir.shadow.mapSize.set(1024, 1024)
  scene.add(dir)

  // Ambient
  scene.add(new THREE.AmbientLight(0x112244, 0.8))

  // Road
  const roadW = lanes * 3.8
  const roadL = 80
  const roadGeo = new THREE.PlaneGeometry(roadW, roadL)
  const roadMat = new THREE.MeshPhongMaterial({ color: 0x1a2035, shininess: 10 })
  const road = new THREE.Mesh(roadGeo, roadMat)
  road.rotation.x = -Math.PI / 2
  road.receiveShadow = true
  scene.add(road)

  // Lane markings
  const dashMat = new THREE.MeshBasicMaterial({ color: 0xffdd44 })
  for (let l = 1; l < lanes; l++) {
    const lx = -roadW / 2 + l * 3.8
    for (let d = -roadL / 2 + 2; d < roadL / 2; d += 5) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 2.5), dashMat)
      dash.rotation.x = -Math.PI / 2
      dash.position.set(lx, 0.005, d)
      scene.add(dash)
    }
  }

  // Edge lines (white)
  const edgeMat = new THREE.MeshBasicMaterial({ color: 0xffffff })
  ;[-roadW / 2, roadW / 2].forEach(ex => {
    const edge = new THREE.Mesh(new THREE.PlaneGeometry(0.18, roadL), edgeMat)
    edge.rotation.x = -Math.PI / 2
    edge.position.set(ex, 0.005, 0)
    scene.add(edge)
  })

  // Street lamps
  const poleGeo = new THREE.CylinderGeometry(0.06, 0.08, 6, 8)
  const poleMat = new THREE.MeshPhongMaterial({ color: 0x334466 })
  const lampGeo = new THREE.SphereGeometry(0.25, 8, 8)
  const lampMat = new THREE.MeshPhongMaterial({ color: 0xffffcc, emissive: 0xffffaa, emissiveIntensity: 0.8 })
  for (let z = -roadL / 2 + 8; z < roadL / 2; z += 14) {
    const side = z % 28 === 0 ? roadW / 2 + 0.6 : -roadW / 2 - 0.6
    const pole = new THREE.Mesh(poleGeo, poleMat)
    pole.position.set(side, 3, z)
    scene.add(pole)
    const lamp = new THREE.Mesh(lampGeo, lampMat)
    lamp.position.set(side, 6.3, z)
    scene.add(lamp)
    // point light from lamp
    const pt = new THREE.PointLight(0xffeeaa, 0.6, 12)
    pt.position.set(side, 6, z)
    scene.add(pt)
  }

  // Sidewalks
  const swMat = new THREE.MeshPhongMaterial({ color: 0x222633 }) // Dark grey concrete
  ;[-1, 1].forEach(s => {
    // Raised curb
    const curb = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.15, roadL), swMat)
    curb.position.set(s * (roadW / 2 + 1.25), 0.075, 0)
    curb.receiveShadow = true
    scene.add(curb)

    // Trees along sidewalk
    for (let z = -roadL / 2 + 2; z < roadL / 2; z += 12) {
      if (Math.random() > 0.3) {
        const tree = buildTree()
        tree.position.set(s * (roadW / 2 + 1.8) + (Math.random() * 0.4), 0.15, z + (Math.random() * 4 - 2))
        scene.add(tree)
      }
    }
  })

  // Crosswalk at z=0
  const cwMat = new THREE.MeshBasicMaterial({ color: 0xffffff })
  for (let x = -roadW / 2 + 0.5; x < roadW / 2; x += 1.2) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 4), cwMat)
    stripe.rotation.x = -Math.PI / 2
    stripe.position.set(x, 0.015, 0)
    scene.add(stripe)
  }

  return { scene, roadW, roadL, lanes }
}

// ─── Camera setup ────────────────────────────────────────────────────────────
export function buildCamera(width, height) {
  const cam = new THREE.PerspectiveCamera(52, width / height, 0.1, 200)
  // Overhead traffic camera angle
  cam.position.set(0, 14, 12)
  cam.lookAt(0, 0, -4)
  return cam
}
