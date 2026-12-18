import * as THREE from 'three'
import type { TechItem } from '../data/portfolio'
import type { ServiceMonitorTheme } from '../hooks/useScrollMetrics'

/**
 * Generates a realistic high-resolution iris & pupil CanvasTexture.
 */
export function createIrisTexture(): THREE.CanvasTexture {
  const w = 1024
  const h = 512
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!

  const cx = w / 2
  const cy = h / 2

  // Sclera outer white with subtle soft ambient shading
  ctx.fillStyle = '#f8fafc'
  ctx.fillRect(0, 0, w, h)

  const scleraGrad = ctx.createRadialGradient(cx, cy, 45, cx, cy, 230)
  scleraGrad.addColorStop(0, '#ffffff')
  scleraGrad.addColorStop(0.75, '#f1f5f9')
  scleraGrad.addColorStop(1, '#cbd5e1')
  ctx.fillStyle = scleraGrad
  ctx.fillRect(0, 0, w, h)

  // Iris outer limbal dark ring (~52 deg stylized iris diameter)
  const irisRadius = 74
  ctx.beginPath()
  ctx.arc(cx, cy, irisRadius + 4, 0, Math.PI * 2)
  ctx.fillStyle = '#0f172a'
  ctx.fill()

  // Rich hazel-amber & cyan-flecked iris gradient
  const irisGrad = ctx.createRadialGradient(cx, cy, irisRadius * 0.25, cx, cy, irisRadius)
  irisGrad.addColorStop(0, '#1e293b')
  irisGrad.addColorStop(0.32, '#78350f')
  irisGrad.addColorStop(0.65, '#3b2416')
  irisGrad.addColorStop(0.88, '#1e293b')
  irisGrad.addColorStop(1, '#0b1120')
  ctx.beginPath()
  ctx.arc(cx, cy, irisRadius, 0, Math.PI * 2)
  ctx.fillStyle = irisGrad
  ctx.fill()

  // Subtle radial iris fibers for lifelike sparkle
  ctx.save()
  ctx.translate(cx, cy)
  for (let i = 0; i < 96; i++) {
    const angle = (i / 96) * Math.PI * 2
    const inner = irisRadius * (0.34 + (i % 3) * 0.05)
    const outer = irisRadius * (0.85 + (i % 4) * 0.03)
    ctx.beginPath()
    ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner)
    ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer)
    ctx.strokeStyle =
      i % 5 === 0
        ? 'rgba(56, 189, 248, 0.34)'
        : i % 2 === 0
          ? 'rgba(217, 119, 6, 0.38)'
          : 'rgba(251, 191, 36, 0.22)'
    ctx.lineWidth = 1.6
    ctx.stroke()
  }
  ctx.restore()

  // Deep pupil
  const pupilRadius = irisRadius * 0.45
  ctx.beginPath()
  ctx.arc(cx, cy, pupilRadius, 0, Math.PI * 2)
  ctx.fillStyle = '#030712'
  ctx.fill()

  // Crisp studio specular catchlights
  ctx.beginPath()
  ctx.arc(cx - pupilRadius * 0.42, cy - pupilRadius * 0.44, pupilRadius * 0.32, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)'
  ctx.fill()

  ctx.beginPath()
  ctx.arc(cx + pupilRadius * 0.48, cy + pupilRadius * 0.38, pupilRadius * 0.14, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(103, 232, 249, 0.78)'
  ctx.fill()

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

/**
 * Generates warm organic skin detail texture with soft cheek warmth and subtle surface grain.
 */
export function createSkinTexture(): THREE.CanvasTexture {
  const w = 512
  const h = 256
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!

  // Base warm stylized skin tone
  ctx.fillStyle = '#d49a79'
  ctx.fillRect(0, 0, w, h)

  // Soft cheek blush & forehead gradient at front hemisphere (u = 0.25 -> x = 128)
  const frontX = w * 0.25
  const cheekLeft = ctx.createRadialGradient(frontX - 36, h * 0.56, 4, frontX - 36, h * 0.56, 42)
  cheekLeft.addColorStop(0, 'rgba(232, 118, 108, 0.34)')
  cheekLeft.addColorStop(1, 'rgba(232, 118, 108, 0)')
  ctx.fillStyle = cheekLeft
  ctx.fillRect(0, 0, w, h)

  const cheekRight = ctx.createRadialGradient(frontX + 36, h * 0.56, 4, frontX + 36, h * 0.56, 42)
  cheekRight.addColorStop(0, 'rgba(232, 118, 108, 0.34)')
  cheekRight.addColorStop(1, 'rgba(232, 118, 108, 0)')
  ctx.fillStyle = cheekRight
  ctx.fillRect(0, 0, w, h)

  // Subtle nose bridge warm highlight
  const noseWarm = ctx.createRadialGradient(frontX, h * 0.51, 2, frontX, h * 0.51, 28)
  noseWarm.addColorStop(0, 'rgba(248, 203, 178, 0.26)')
  noseWarm.addColorStop(1, 'rgba(248, 203, 178, 0)')
  ctx.fillStyle = noseWarm
  ctx.fillRect(0, 0, w, h)

  // Soft chin shadow warmth
  const chinWarm = ctx.createRadialGradient(frontX, h * 0.67, 4, frontX, h * 0.67, 36)
  chinWarm.addColorStop(0, 'rgba(180, 108, 86, 0.16)')
  chinWarm.addColorStop(1, 'rgba(180, 108, 86, 0)')
  ctx.fillStyle = chinWarm
  ctx.fillRect(0, 0, w, h)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/**
 * Generates dark textured knit fabric bump/color map for the hoodie.
 */
export function createHoodieFabricTexture(): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#141522'
  ctx.fillRect(0, 0, size, size)

  // Micro-weave diagonal knit lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)'
  ctx.lineWidth = 1
  for (let y = 0; y < size; y += 6) {
    for (let x = 0; x < size; x += 6) {
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + 3, y + 3)
      ctx.stroke()
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(4, 4)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/**
 * Live-updating CanvasTexture for the workstation ultrawide curved monitor.
 */
export class MonitorScreenController {
  public readonly canvas: HTMLCanvasElement
  public readonly texture: THREE.CanvasTexture
  private readonly ctx: CanvasRenderingContext2D
  private lastDraw = -1

  constructor() {
    this.canvas = document.createElement('canvas')
    this.canvas.width = 1024
    this.canvas.height = 480
    this.ctx = this.canvas.getContext('2d')!
    this.texture = new THREE.CanvasTexture(this.canvas)
    this.texture.colorSpace = THREE.SRGBColorSpace
    this.texture.anisotropy = 4
    this.draw(0, 'default')
  }

  public update(elapsedTime: number, theme: ServiceMonitorTheme): void {
    // Throttle redraw to ~20fps for crisp animation with minimal CPU overhead
    if (elapsedTime - this.lastDraw < 0.05) return
    this.lastDraw = elapsedTime
    this.draw(elapsedTime, theme)
    this.texture.needsUpdate = true
  }

  private draw(t: number, theme: ServiceMonitorTheme): void {
    const { ctx, canvas } = this
    const w = canvas.width
    const h = canvas.height

    // Deep slate IDE backdrop
    const bg = ctx.createLinearGradient(0, 0, w, h)
    if (theme === 'backend') {
      bg.addColorStop(0, '#12081a')
      bg.addColorStop(0.5, '#170b24')
      bg.addColorStop(1, '#091522')
    } else if (theme === 'frontend') {
      bg.addColorStop(0, '#071426')
      bg.addColorStop(0.5, '#120d26')
      bg.addColorStop(1, '#091c26')
    } else {
      bg.addColorStop(0, '#0b0a18')
      bg.addColorStop(0.55, '#170c26')
      bg.addColorStop(1, '#0a1624')
    }
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)

    // Top window chrome bar
    ctx.fillStyle = 'rgba(255,255,255,0.05)'
    ctx.fillRect(0, 0, w, 34)
    const dots = ['#fb7185', '#fbbf24', '#34d399']
    dots.forEach((c, idx) => {
      ctx.beginPath()
      ctx.arc(24 + idx * 18, 17, 5, 0, Math.PI * 2)
      ctx.fillStyle = c
      ctx.fill()
    })

    ctx.font = '600 13px monospace'
    ctx.fillStyle = '#94a3b8'
    const tabTitle =
      theme === 'backend'
        ? 'server.ts  —  express-mongodb-api'
        : theme === 'frontend'
          ? 'App.tsx  —  react-ui-workspace'
          : 'WebAddictedAI.ts  —  career-engine'
    ctx.fillText(tabTitle, 96, 21)

    // Left pane: scrolling syntax-highlighted code
    const lines =
      theme === 'backend'
        ? [
            { indent: 0, tokens: [['const ', '#f472b6'], ['app ', '#e2e8f0'], ['= ', '#22d3ee'], ['express();', '#c084fc']] },
            { indent: 0, tokens: [['await ', '#f472b6'], ['mongoose.connect(', '#38bdf8'], ['MONGO_URI', '#34d399'], [');', '#38bdf8']] },
            { indent: 0, tokens: [['app.post(', '#c084fc'], ["'/api/queries', ", '#34d399'], ['authGuard,', '#fbbf24']] },
            { indent: 1, tokens: [['async (req, res) => {', '#e2e8f0']] },
            { indent: 2, tokens: [['const ', '#f472b6'], ['doc = await ', '#e2e8f0'], ['Query.create(req.body);', '#22d3ee']] },
            { indent: 2, tokens: [['return ', '#f472b6'], ['res.status(201).json(doc);', '#34d399']] },
            { indent: 0, tokens: [['});', '#e2e8f0']] },
          ]
        : [
            { indent: 0, tokens: [['export function ', '#c084fc'], ['AIAnalyzer', '#22d3ee'], ['() {', '#e2e8f0']] },
            { indent: 1, tokens: [['const ', '#f472b6'], ['[jobs, setJobs] = ', '#e2e8f0'], ['useState([]);', '#38bdf8']] },
            { indent: 1, tokens: [['const ', '#f472b6'], ['score = ', '#e2e8f0'], ['analyzeResume(cv);', '#34d399']] },
            { indent: 1, tokens: [['if (', '#f472b6'], ['plan === ', '#e2e8f0'], ["'PREMIUM'", '#fbbf24'], [') {', '#e2e8f0']] },
            { indent: 2, tokens: [['notifyWhatsApp(', '#22d3ee'], ['matchedJobs', '#34d399'], [');', '#22d3ee']] },
            { indent: 1, tokens: [['}', '#e2e8f0']] },
            { indent: 0, tokens: [['}', '#e2e8f0']] },
          ]

    ctx.font = '15px monospace'
    const scrollOffset = ((t * 14) % 36)
    for (let repeat = 0; repeat < 2; repeat++) {
      lines.forEach((line, idx) => {
        const y = 76 + (idx + repeat * lines.length) * 32 - scrollOffset
        if (y < 48 || y > h - 68) return
        ctx.fillStyle = 'rgba(148,163,184,0.35)'
        ctx.fillText(String(idx + 1 + repeat * 7).padStart(2, '0'), 22, y)

        let x = 60 + line.indent * 22
        line.tokens.forEach(([text, color]) => {
          ctx.fillStyle = color
          ctx.fillText(text, x, y)
          x += ctx.measureText(text).width
        })
      })
    }

    // Blinking cursor bar
    if (Math.floor(t * 2.2) % 2 === 0) {
      ctx.fillStyle = theme === 'backend' ? '#ec4899' : '#22d3ee'
      ctx.fillRect(62, 290, 9, 18)
    }

    // Right pane: animated 3D wireframe / live telemetry visualizer
    const panelX = 565
    const panelY = 56
    const panelW = 425
    const panelH = 320

    ctx.fillStyle = 'rgba(255, 255, 255, 0.03)'
    ctx.strokeStyle =
      theme === 'backend' ? 'rgba(236, 72, 153, 0.45)' : 'rgba(34, 211, 238, 0.45)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(panelX, panelY, panelW, panelH, 14)
    ctx.fill()
    ctx.stroke()

    if (theme === 'backend') {
      // Animated network topology + live waveform
      const nodes = [
        [panelX + 90, panelY + 110],
        [panelX + 212, panelY + 75],
        [panelX + 335, panelY + 115],
        [panelX + 150, panelY + 215],
        [panelX + 280, panelY + 225],
      ]
      ctx.strokeStyle = 'rgba(236, 72, 153, 0.4)'
      ctx.lineWidth = 2
      nodes.forEach((a, i) => {
        const b = nodes[(i + 1) % nodes.length]
        ctx.beginPath()
        ctx.moveTo(a[0], a[1])
        ctx.lineTo(b[0], b[1])
        ctx.stroke()
      })
      nodes.forEach(([nx, ny], idx) => {
        const pulse = 8 + Math.sin(t * 3 + idx) * 2.5
        ctx.beginPath()
        ctx.arc(nx, ny, pulse, 0, Math.PI * 2)
        ctx.fillStyle = idx % 2 === 0 ? '#ec4899' : '#34d399'
        ctx.fill()
      })
    } else {
      // Rotating isometric wireframe orb + glowing orbital rings
      const orbX = panelX + panelW / 2
      const orbY = panelY + panelH / 2 - 12
      for (let ring = 0; ring < 4; ring++) {
        ctx.save()
        ctx.translate(orbX, orbY)
        ctx.rotate(t * (0.45 + ring * 0.15) + ring * 0.8)
        ctx.scale(1, 0.42 + (ring % 2) * 0.25)
        ctx.beginPath()
        ctx.arc(0, 0, 74 - ring * 10, 0, Math.PI * 2)
        ctx.strokeStyle = ring % 2 === 0 ? '#22d3ee' : '#c084fc'
        ctx.lineWidth = 2.2
        ctx.stroke()
        ctx.restore()
      }
      const coreGlow = ctx.createRadialGradient(orbX, orbY, 4, orbX, orbY, 54)
      coreGlow.addColorStop(0, '#f472b6')
      coreGlow.addColorStop(0.5, 'rgba(168, 85, 247, 0.45)')
      coreGlow.addColorStop(1, 'rgba(34, 211, 238, 0)')
      ctx.fillStyle = coreGlow
      ctx.beginPath()
      ctx.arc(orbX, orbY, 54, 0, Math.PI * 2)
      ctx.fill()
    }

    // Bottom live bar graph / audio-like telemetry wave
    const barCount = 26
    for (let i = 0; i < barCount; i++) {
      const val = 10 + Math.abs(Math.sin(t * 3.4 + i * 0.42)) * 42
      const bx = 34 + i * 37
      const by = h - 22 - val
      const barGrad = ctx.createLinearGradient(0, by, 0, h - 22)
      barGrad.addColorStop(0, theme === 'backend' ? '#ec4899' : '#22d3ee')
      barGrad.addColorStop(1, '#a855f7')
      ctx.fillStyle = barGrad
      ctx.fillRect(bx, by, 18, val)
    }
  }

  public dispose(): void {
    this.texture.dispose()
  }
}

/**
 * Draws crisp vector tech logo markings onto a glossy pearl-white sphere texture.
 * Logos are drawn symmetrically on opposite sides (u=0.25 and u=0.75) so rotation always displays crisp branding.
 */
export function createTechSphereTexture(tech: TechItem): THREE.CanvasTexture {
  const w = 1024
  const h = 512
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!

  // Subtle pearl ceramic sphere shading
  const baseGrad = ctx.createLinearGradient(0, 0, 0, h)
  baseGrad.addColorStop(0, '#ffffff')
  baseGrad.addColorStop(0.5, '#f1f5f9')
  baseGrad.addColorStop(1, '#cbd5e1')
  ctx.fillStyle = baseGrad
  ctx.fillRect(0, 0, w, h)

  // Subtle iridescent equator band accent
  const bandGrad = ctx.createLinearGradient(0, h * 0.35, 0, h * 0.65)
  bandGrad.addColorStop(0, 'rgba(255,255,255,0)')
  bandGrad.addColorStop(0.5, `${tech.color}24`)
  bandGrad.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = bandGrad
  ctx.fillRect(0, h * 0.25, w, h * 0.5)

  // Draw logo emblem at front (+Z -> u=0.25) and back (-Z -> u=0.75)
  const centers = [w * 0.25, w * 0.75]
  centers.forEach((cx) => {
    const cy = h * 0.5

    // Outer subtle ring
    ctx.beginPath()
    ctx.arc(cx, cy, 108, 0, Math.PI * 2)
    ctx.fillStyle = `${tech.color}18`
    ctx.fill()
    ctx.lineWidth = 4
    ctx.strokeStyle = `${tech.color}66`
    ctx.stroke()

    drawCustomTechGlyph(ctx, tech, cx, cy)
  })

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

function drawCustomTechGlyph(
  ctx: CanvasRenderingContext2D,
  tech: TechItem,
  cx: number,
  cy: number,
): void {
  ctx.save()
  ctx.translate(cx, cy)

  if (tech.id === 'react') {
    // React atomic orbital rings
    ctx.strokeStyle = '#06b6d4'
    ctx.lineWidth = 7
    for (let i = 0; i < 3; i++) {
      ctx.save()
      ctx.rotate((i * Math.PI) / 3)
      ctx.beginPath()
      ctx.ellipse(0, 0, 74, 28, 0, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()
    }
    ctx.beginPath()
    ctx.arc(0, 0, 14, 0, Math.PI * 2)
    ctx.fillStyle = '#06b6d4'
    ctx.fill()
    ctx.restore()
    return
  }

  if (tech.id === 'threejs') {
    // Interlocking wireframe triangle
    ctx.strokeStyle = '#0f172a'
    ctx.lineWidth = 7
    ctx.lineJoin = 'round'
    const pts = [
      [0, -68],
      [62, 48],
      [-62, 48],
    ]
    ctx.beginPath()
    ctx.moveTo(pts[0][0], pts[0][1])
    ctx.lineTo(pts[1][0], pts[1][1])
    ctx.lineTo(pts[2][0], pts[2][1])
    ctx.closePath()
    ctx.stroke()

    ctx.strokeStyle = '#9333ea'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(0, 48)
    ctx.lineTo(31, -10)
    ctx.lineTo(-31, -10)
    ctx.closePath()
    ctx.stroke()
    ctx.restore()
    return
  }

  if (tech.id === 'graphql') {
    ctx.strokeStyle = '#d946ef'
    ctx.lineWidth = 6
    const r = 64
    ctx.beginPath()
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 2
      const x = Math.cos(a) * r
      const y = Math.sin(a) * r
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.stroke()

    ctx.beginPath()
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 * Math.PI) / 3 - Math.PI / 2
      const x = Math.cos(a) * r
      const y = Math.sin(a) * r
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.stroke()

    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 2
      ctx.beginPath()
      ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 10, 0, Math.PI * 2)
      ctx.fillStyle = '#d946ef'
      ctx.fill()
    }
    ctx.restore()
    return
  }

  // Crisp rounded badge + bold monogram + category sublabel
  ctx.fillStyle = tech.color
  ctx.beginPath()
  ctx.roundRect(-68, -62, 136, 124, 28)
  ctx.fill()

  ctx.fillStyle = tech.textColor
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const fontSize = tech.shortLabel.length >= 4 ? 40 : 50
  ctx.font = `800 ${fontSize}px Inter, system-ui, sans-serif`
  ctx.fillText(tech.shortLabel, 0, -6, 114)

  ctx.font = '700 11px monospace'
  ctx.globalAlpha = 0.85
  ctx.fillText(tech.name.toUpperCase(), 0, 36, 108)
  ctx.globalAlpha = 1

  ctx.restore()
}
