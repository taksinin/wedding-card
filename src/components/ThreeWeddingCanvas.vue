<template>
  <canvas
    ref="canvasRef"
    class="fixed inset-0 w-full h-full pointer-events-none z-40"
    aria-hidden="true"
  ></canvas>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import * as THREE from 'three'

const canvasRef = ref(null)

let renderer = null
let scene = null
let camera = null
let animId = null
let butterflies = []
let petals = []
let sparkles = null
let clock = null
let burstEnergy = 0
let scrollDelta = 0
let lastScrollY = 0
let pointer = { x: 0, y: 0 }

function createButterflyWingTexture(palette) {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, size, size)

  // Draw right-side upper & lower wings anchored at left edge (x = 12)
  ctx.save()

  // Upper wing
  ctx.beginPath()
  ctx.moveTo(14, 128)
  ctx.bezierCurveTo(40, 26, 178, 10, 232, 66)
  ctx.bezierCurveTo(248, 92, 224, 134, 166, 142)
  ctx.bezierCurveTo(118, 148, 52, 144, 14, 134)
  ctx.closePath()

  const gradTop = ctx.createRadialGradient(54, 108, 10, 140, 86, 165)
  gradTop.addColorStop(0, palette.inner)
  gradTop.addColorStop(0.55, palette.mid)
  gradTop.addColorStop(1, palette.edge)
  ctx.fillStyle = gradTop
  ctx.fill()

  ctx.lineWidth = 2.2
  ctx.strokeStyle = palette.vein
  ctx.stroke()

  // Lower wing
  ctx.beginPath()
  ctx.moveTo(14, 134)
  ctx.bezierCurveTo(64, 136, 152, 142, 184, 174)
  ctx.bezierCurveTo(202, 198, 172, 234, 128, 236)
  ctx.bezierCurveTo(72, 238, 24, 192, 14, 140)
  ctx.closePath()

  const gradBot = ctx.createRadialGradient(48, 164, 8, 118, 186, 125)
  gradBot.addColorStop(0, palette.inner)
  gradBot.addColorStop(0.6, palette.mid)
  gradBot.addColorStop(1, palette.edge)
  ctx.fillStyle = gradBot
  ctx.fill()
  ctx.stroke()

  // Delicate veins & shimmer dots
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)'
  ctx.lineWidth = 1.4
  const veins = [
    [16, 126, 126, 62, 210, 74],
    [16, 129, 120, 96, 200, 110],
    [16, 138, 100, 164, 160, 186],
    [16, 140, 74, 188, 122, 218],
  ]
  veins.forEach(([x0, y0, cx, cy, x1, y1]) => {
    ctx.beginPath()
    ctx.moveTo(x0, y0)
    ctx.quadraticCurveTo(cx, cy, x1, y1)
    ctx.stroke()
  })

  // Soft pearl highlights near wing edge
  ctx.fillStyle = 'rgba(255, 252, 250, 0.78)'
  ;[
    [198, 66, 5.5],
    [214, 84, 4],
    [206, 104, 3.5],
    [156, 194, 4.5],
    [136, 212, 3.5],
  ].forEach(([x, y, r]) => {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  })

  ctx.restore()

  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function createPetalTexture(colorA, colorB) {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, size, size)

  ctx.beginPath()
  ctx.moveTo(64, 112)
  ctx.bezierCurveTo(18, 92, 14, 34, 48, 18)
  ctx.quadraticCurveTo(64, 28, 64, 34)
  ctx.quadraticCurveTo(64, 28, 80, 18)
  ctx.bezierCurveTo(114, 34, 110, 92, 64, 112)
  ctx.closePath()

  const grad = ctx.createLinearGradient(64, 16, 64, 112)
  grad.addColorStop(0, colorA)
  grad.addColorStop(1, colorB)
  ctx.fillStyle = grad
  ctx.fill()

  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function createSparkleTexture() {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 30)
  grad.addColorStop(0, 'rgba(255, 250, 245, 0.95)')
  grad.addColorStop(0.35, 'rgba(246, 212, 218, 0.65)')
  grad.addColorStop(0.7, 'rgba(232, 184, 192, 0.2)')
  grad.addColorStop(1, 'rgba(232, 184, 192, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function buildButterfly(wingTexture, scale) {
  const group = new THREE.Group()

  const wingGeo = new THREE.PlaneGeometry(1.15, 1.15)
  // Shift geometry so inner edge sits at x = 0 (hinge line)
  wingGeo.translate(0.55, 0, 0)

  const wingMat = new THREE.MeshBasicMaterial({
    map: wingTexture,
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
    depthWrite: false,
  })

  const rightPivot = new THREE.Group()
  const rightWing = new THREE.Mesh(wingGeo, wingMat)
  rightPivot.add(rightWing)

  const leftPivot = new THREE.Group()
  const leftWing = new THREE.Mesh(wingGeo, wingMat)
  leftWing.scale.x = -1
  leftPivot.add(leftWing)

  // Slender rose-brown body
  const bodyGeo = new THREE.CylinderGeometry(0.025, 0.018, 0.56, 8)
  const bodyMat = new THREE.MeshBasicMaterial({
    color: 0x6f4a50,
    transparent: true,
    opacity: 0.85,
  })
  const body = new THREE.Mesh(bodyGeo, bodyMat)

  group.add(rightPivot)
  group.add(leftPivot)
  group.add(body)
  group.scale.setScalar(scale)

  return { group, leftPivot, rightPivot }
}

function initScene() {
  const canvas = canvasRef.value
  if (!canvas) return

  const width = window.innerWidth
  const height = window.innerHeight
  const isMobile = width < 768

  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100)
  camera.position.z = 16

  renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setSize(width, height, false)

  clock = new THREE.Clock()

  // Butterfly palettes matching ivory, soft blush, dusty rose & warm cocoa-rose from screenshot
  const palettes = [
    {
      inner: 'rgba(255, 245, 247, 0.95)',
      mid: 'rgba(235, 178, 188, 0.92)',
      edge: 'rgba(196, 120, 130, 0.95)',
      vein: 'rgba(165, 96, 106, 0.5)',
    },
    {
      inner: 'rgba(255, 251, 247, 0.95)',
      mid: 'rgba(246, 214, 219, 0.9)',
      edge: 'rgba(216, 154, 164, 0.92)',
      vein: 'rgba(192, 126, 136, 0.45)',
    },
    {
      inner: 'rgba(248, 224, 226, 0.92)',
      mid: 'rgba(176, 114, 122, 0.9)',
      edge: 'rgba(116, 74, 80, 0.92)',
      vein: 'rgba(92, 56, 62, 0.5)',
    },
  ]

  const wingTextures = palettes.map(createButterflyWingTexture)
  const butterflyCount = isMobile ? 7 : 11

  butterflies = []
  for (let i = 0; i < butterflyCount; i++) {
    const tex = wingTextures[i % wingTextures.length]
    const scale = (isMobile ? 0.36 : 0.44) + Math.random() * 0.28
    const b = buildButterfly(tex, scale)

    const spreadX = isMobile ? 7.5 : 13.5
    const spreadY = 9.5
    b.baseX = (Math.random() - 0.5) * spreadX * 1.6
    b.baseY = (Math.random() - 0.5) * spreadY * 1.4
    b.baseZ = (Math.random() - 0.5) * 6 - 1
    b.speedX = 0.22 + Math.random() * 0.34
    b.speedY = 0.28 + Math.random() * 0.42
    b.ampX = 1.8 + Math.random() * 3.4
    b.ampY = 1.4 + Math.random() * 2.8
    b.phase = Math.random() * Math.PI * 2
    b.flapSpeed = 8.5 + Math.random() * 4.5
    b.prevPos = new THREE.Vector3(b.baseX, b.baseY, b.baseZ)

    b.group.position.copy(b.prevPos)
    scene.add(b.group)
    butterflies.push(b)
  }

  // Floating rose / sakura petals
  const petalTextures = [
    createPetalTexture('rgba(255, 246, 248, 0.9)', 'rgba(244, 204, 212, 0.85)'),
    createPetalTexture('rgba(255, 252, 250, 0.92)', 'rgba(232, 178, 188, 0.8)'),
    createPetalTexture('rgba(252, 234, 238, 0.88)', 'rgba(214, 146, 158, 0.78)'),
  ]
  const petalGeo = new THREE.PlaneGeometry(0.42, 0.48)
  const petalCount = isMobile ? 20 : 34

  petals = []
  for (let i = 0; i < petalCount; i++) {
    const mat = new THREE.MeshBasicMaterial({
      map: petalTextures[i % petalTextures.length],
      transparent: true,
      opacity: 0.55 + Math.random() * 0.32,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    const mesh = new THREE.Mesh(petalGeo, mat)
    const s = 0.55 + Math.random() * 0.9
    mesh.scale.setScalar(s)

    const spreadX = isMobile ? 9 : 16
    mesh.position.set(
      (Math.random() - 0.5) * spreadX * 2,
      (Math.random() - 0.5) * 20,
      (Math.random() - 0.5) * 8 - 2
    )
    mesh.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6)

    petals.push({
      mesh,
      fallSpeed: 0.45 + Math.random() * 0.65,
      swayAmp: 0.6 + Math.random() * 1.1,
      swayFreq: 0.5 + Math.random() * 0.8,
      rotSpeedX: (Math.random() - 0.5) * 1.4,
      rotSpeedY: (Math.random() - 0.5) * 1.6,
      rotSpeedZ: (Math.random() - 0.5) * 1.1,
      phase: Math.random() * Math.PI * 2,
      originX: mesh.position.x,
    })
    scene.add(mesh)
  }

  // Soft champagne/blush sparkle bokeh
  const sparkleCount = isMobile ? 36 : 64
  const positions = new Float32Array(sparkleCount * 3)
  const spreadX = isMobile ? 10 : 18
  for (let i = 0; i < sparkleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * spreadX * 2
    positions[i * 3 + 1] = (Math.random() - 0.5) * 22
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 3
  }
  const sparkleGeo = new THREE.BufferGeometry()
  sparkleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  const sparkleMat = new THREE.PointsMaterial({
    map: createSparkleTexture(),
    size: isMobile ? 0.42 : 0.48,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  sparkles = new THREE.Points(sparkleGeo, sparkleMat)
  scene.add(sparkles)

  animate()
}

function animate() {
  animId = requestAnimationFrame(animate)
  if (!renderer || !scene || !camera) return

  const dt = Math.min(clock.getDelta(), 0.05)
  const t = clock.getElapsedTime()

  // Decay burst & scroll velocity smoothly
  burstEnergy = Math.max(0, burstEnergy - dt * 1.4)
  scrollDelta *= 0.92

  // Animate butterflies
  for (const b of butterflies) {
    const speedBoost = 1 + burstEnergy * 1.5
    const x =
      b.baseX +
      Math.sin(t * b.speedX + b.phase) * b.ampX +
      Math.cos(t * b.speedX * 0.55 + b.phase) * 1.1 +
      pointer.x * 0.8
    const y =
      b.baseY +
      Math.sin(t * b.speedY + b.phase * 1.3) * b.ampY +
      Math.sin(t * 1.9 + b.phase) * 0.22 +
      burstEnergy * 1.8 -
      scrollDelta * 0.025
    const z = b.baseZ + Math.cos(t * 0.45 + b.phase) * 1.6

    const dx = x - b.prevPos.x
    const dy = y - b.prevPos.y

    b.group.position.set(x, y, z)

    // Gently orient butterfly along its flight trajectory
    const targetRotZ = Math.atan2(dy, dx) - Math.PI / 2
    b.group.rotation.z += (targetRotZ - b.group.rotation.z) * 0.08
    b.group.rotation.x = 0.35 + Math.sin(t * 1.2 + b.phase) * 0.25
    b.group.rotation.y = Math.sin(t * 0.9 + b.phase) * 0.35

    // Realistic butterfly wing flapping
    const flapAngle =
      Math.sin(t * b.flapSpeed * speedBoost + b.phase) * 0.78 + 0.12
    b.rightPivot.rotation.y = -flapAngle
    b.leftPivot.rotation.y = flapAngle

    b.prevPos.set(x, y, z)
  }

  // Animate floating rose petals
  for (const p of petals) {
    p.mesh.position.y -= (p.fallSpeed + burstEnergy * 1.4) * dt
    p.mesh.position.x =
      p.originX +
      Math.sin(t * p.swayFreq + p.phase) * p.swayAmp +
      pointer.x * 0.35

    p.mesh.rotation.x += p.rotSpeedX * dt
    p.mesh.rotation.y += p.rotSpeedY * dt
    p.mesh.rotation.z += p.rotSpeedZ * dt

    if (p.mesh.position.y < -11.5) {
      p.mesh.position.y = 11.5
      p.originX = (Math.random() - 0.5) * (window.innerWidth < 768 ? 16 : 28)
    }
  }

  // Animate sparkles
  if (sparkles) {
    sparkles.rotation.y = t * 0.025
    sparkles.position.y = Math.sin(t * 0.4) * 0.35
    sparkles.material.opacity = 0.48 + Math.sin(t * 1.8) * 0.22
  }

  renderer.render(scene, camera)
}

function handleResize() {
  if (!renderer || !camera) return
  const width = window.innerWidth
  const height = window.innerHeight
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height, false)
}

function handlePointerMove(e) {
  pointer.x = (e.clientX / window.innerWidth - 0.5) * 2
  pointer.y = -(e.clientY / window.innerHeight - 0.5) * 2
}

function handleScroll() {
  const y = window.scrollY || 0
  scrollDelta = Math.max(-40, Math.min(40, y - lastScrollY))
  lastScrollY = y
}

function triggerBurst() {
  burstEnergy = 2.2
}

defineExpose({ triggerBurst })

onMounted(() => {
  initScene()
  window.addEventListener('resize', handleResize, { passive: true })
  window.addEventListener('pointermove', handlePointerMove, { passive: true })
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onBeforeUnmount(() => {
  if (animId) cancelAnimationFrame(animId)
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('pointermove', handlePointerMove)
  window.removeEventListener('scroll', handleScroll)
  if (renderer) {
    renderer.dispose()
    renderer = null
  }
})
</script>
