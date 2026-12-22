import { useEffect, useRef } from 'react'
import { feelWind, shed, wind } from '../wind'

// Flat scenery in the spirit of a Japanese travel poster. Silhouettes use
// --sil so they can change with the lantern.

function rng(seed: number) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

// One storey: a roof with lifted corners on top of a railed balcony
function storey(cx: number, y: number, eave: number, body: number, h: number) {
  const right = () => {
    const x = (v: number) => (cx + v).toFixed(1)
    return `L${x(body * 0.62)} ${y - h * 0.62}C${x(body * 1.05)} ${y - h * 0.34} ${x(eave * 0.7)} ${y - h * 0.14} ${x(eave * 0.93)} ${y - h * 0.13}L${x(eave)} ${y - h * 0.24}L${x(eave * 1.015)} ${y - h * 0.08}L${x(eave * 0.985)} ${y + h * 0.03}`
  }
  const l = (v: number) => (cx - v).toFixed(1)
  const r = (v: number) => (cx + v).toFixed(1)
  return (
    `M${cx} ${y - h * 0.66}${right()}L${r(body * 1.12)} ${y + h * 0.12}L${l(body * 1.12)} ${y + h * 0.12}L${l(eave * 0.985)} ${y + h * 0.03}` +
    `L${l(eave * 1.015)} ${y - h * 0.08}L${l(eave)} ${y - h * 0.24}L${l(eave * 0.93)} ${y - h * 0.13}C${l(eave * 0.7)} ${y - h * 0.14} ${l(body * 1.05)} ${y - h * 0.34} ${l(body * 0.62)} ${y - h * 0.62}Z` +
    // brackets under the eaves, then the walls
    `M${l(body * 1.04)} ${y + h * 0.1}H${r(body * 1.04)}V${y + h * 0.2}H${l(body * 1.04)}Z` +
    `M${l(body * 0.8)} ${y + h * 0.18}H${r(body * 0.8)}V${y + h * 0.62}H${l(body * 0.8)}Z`
  )
}

export function Pagoda({ className = '' }: { className?: string }) {
  const cx = 220
  const tiers = 5
  const levels = Array.from({ length: tiers }, (_, i) => ({ y: 330 + i * 118, eave: 128 + i * 17, body: 62 + i * 9, h: 104 }))
  const rings = Array.from({ length: 9 }, (_, i) => 118 + i * 13)
  return (
    <svg className={`pagoda ${className}`} viewBox="0 0 440 960" aria-hidden="true">
      <g fill="var(--sil)">
        <path d={`M${cx - 2.5} 20L${cx} 0L${cx + 2.5} 20L${cx + 4.5} 250H${cx - 4.5}Z`} />
        <path d={`M${cx} 58q13 14 0 30q-13 -16 0 -30Z`} />
        {rings.map((y, i) => <rect key={y} x={cx - 8 - i * 0.9} y={y} width={16 + i * 1.8} height="6" rx="3" />)}
        <path d={`M${cx - 20} 236H${cx + 20}L${cx + 27} 262H${cx - 27}Z`} />
        {levels.map(l => <path key={l.y} d={storey(cx, l.y, l.eave, l.body, l.h)} />)}
        {levels.map(l => [-1, 1].map(d => (
          <g key={`${l.y}${d}`}>
            <path d={`M${cx + d * l.eave * 0.97} ${l.y}v13`} stroke="var(--sil)" strokeWidth="2" />
            <path d={`M${cx + d * l.eave * 0.97 - 4} ${l.y + 12}h8l2 9h-12z`} />
          </g>
        )))}
        <path d="M96 850H344V872H362V892H382V960H58V892H78V872H96Z" />
      </g>
      {/* Railings and doorways read as thin gaps of light */}
      <g stroke="var(--gap)" strokeWidth="2.4">
        {levels.slice(0, -1).map(l => (
          <path key={l.y} d={`M${cx - l.body * 0.98} ${l.y + 50}H${cx + l.body * 0.98}${Array.from({ length: 9 }, (_, k) => `M${(cx - l.body * 0.92 + (k * l.body * 1.84) / 8).toFixed(1)} ${l.y + 40}v10`).join('')}`} fill="none" />
        ))}
      </g>
      <g fill="var(--gap)">{[-34, 0, 34].map(d => <path key={d} d={`M${cx + d - 9} 846V${830 - 14}a9 9 0 0 1 18 0V846Z`} />)}</g>
    </svg>
  )
}

// Gate you travel through. The way through is painted with the next scene.
export function Torii({ through, className = '' }: { through?: string; className?: string }) {
  return (
    <svg className={`torii ${className}`} viewBox="0 0 800 700" aria-hidden="true">
      {through && <path d="M222 236H578L590 1400H210Z" fill={through} />}
      <g fill="var(--sil)">
        <path d="M40 62C240 104 560 104 760 62L772 98C764 110 750 124 736 130C560 150 240 150 64 130C50 124 36 110 28 98Z" />
        <path d="M96 142C260 158 540 158 704 142L698 166C540 178 260 178 102 166Z" />
        <path d="M112 222H688V254H112Z" />
        <path d="M376 168H424V224H376Z" />
        <path d="M206 160H242L232 700H176Z" />
        <path d="M558 160H594L624 700H568Z" />
        <path d="M168 676H244V700H168ZM556 676H632V700H556Z" />
      </g>
    </svg>
  )
}

// Rolling hills with a few pines and rooftops, all one flat shape
export function Hills({ seed, w = 1600, h = 400, village = false, className = '' }: { seed: number; w?: number; h?: number; village?: boolean; className?: string }) {
  const r = rng(seed)
  const n = Math.round(w / 260)
  const pts = Array.from({ length: n + 1 }, (_, i) => [(i * w) / n, h * (0.34 + r() * 0.3)])
  const at = (x: number) => {
    const i = Math.min(n - 1, Math.floor((x / w) * n))
    const t = (x / w) * n - i
    const e = (1 - Math.cos(Math.PI * t)) / 2
    return pts[i][1] + (pts[i + 1][1] - pts[i][1]) * e
  }
  let d = `M0 ${h}`
  for (let x = 0; x <= w; x += 20) d += `L${x} ${at(x).toFixed(1)}`
  d += `V${h}Z`
  const pines = Array.from({ length: Math.round(w / 60) }, () => {
    const x = r() * w
    const s = 26 + r() * 46
    const y = at(x) + 6
    return [0, 1, 2].map(k => `M${x - s * (0.32 - k * 0.07)} ${y - s * k * 0.36}L${x} ${y - s * (0.62 + k * 0.36)}L${x + s * (0.32 - k * 0.07)} ${y - s * k * 0.36}Z`).join('')
  }).join('')
  const roofs = village
    ? Array.from({ length: Math.round(w / 330) }, () => {
        const x = 60 + r() * (w - 200)
        const y = at(x) + 10
        const s = 44 + r() * 38
        return `M${x - s} ${y - s * 0.46}Q${x - s * 0.5} ${y - s * 0.56} ${x - s * 0.34} ${y - s * 0.96}H${x + s * 0.34}Q${x + s * 0.5} ${y - s * 0.56} ${x + s} ${y - s * 0.46}L${x + s * 0.96} ${y - s * 0.36}H${x + s * 0.7}V${y + 12}H${x - s * 0.7}V${y - s * 0.36}H${x - s * 0.96}Z`
      }).join('')
    : ''
  return (
    <svg className={`hills ${className}`} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
      <g fill="var(--tone, var(--sil))"><path d={d} /><path d={pines} /><path d={roofs} /></g>
    </svg>
  )
}

const PETALS = ['#f58d8c', '#ef7376', '#f9aaa6', '#f58d8c', '#fbc3bd']

function petal(c: CanvasRenderingContext2D, x: number, y: number, s: number, a: number, fill: string) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.beginPath()
  c.moveTo(0, s)
  c.bezierCurveTo(-s * 0.8, s * 0.35, -s * 0.62, -s * 0.95, 0, -s)
  c.bezierCurveTo(s * 0.62, -s * 0.95, s * 0.8, s * 0.35, 0, s)
  c.fillStyle = fill
  c.fill()
  c.restore()
}

// Five round petals around a darker centre, like a real cherry flower
function flower(c: CanvasRenderingContext2D, x: number, y: number, s: number, a: number, fill: string) {
  for (let i = 0; i < 5; i++) {
    const t = a + (i / 5) * Math.PI * 2
    petal(c, x + Math.sin(t) * s * 0.62, y - Math.cos(t) * s * 0.62, s * 0.62, t, fill)
  }
  c.fillStyle = '#c8434d'
  c.beginPath()
  c.arc(x, y, s * 0.17, 0, 6.3)
  c.fill()
}

// Drawn once per colour, then stamped thousands of times
const STAMP = 64
function stamp(fill: string, whole: boolean) {
  const el = document.createElement('canvas')
  el.width = el.height = STAMP
  const c = el.getContext('2d')!
  if (whole) flower(c, STAMP / 2, STAMP / 2, STAMP / 2 / 1.26, 0, fill)
  else petal(c, STAMP / 2, STAMP / 2, STAMP / 2 - 1, 0, fill)
  return el
}

// One flower on a tree: where it grows, and how far the wind has pushed it
type Bloom = { x: number; y: number; k: number; a: number; art: HTMLCanvasElement; fill: string; give: number; dx: number; dy: number; vx: number; vy: number }

const REACH = 250 // how far from the cursor the wind is felt, in canvas pixels
const BEND = 42

type Seg = [number, number, number, number, number]

// A gnarled cherry bough reaching in from the bottom right corner. Wood and
// blossom are separate layers so the blossom can open on its own.
function growBough(seed: number) {
  const r = rng(seed)
  const wood: Seg[] = []
  const buds: [number, number, number][] = []
  // Uneven rounded outline that the branches grow into. 0 is the middle, 1 the edge.
  const lobe = r() * 6.3
  const crown = (x: number, y: number) => {
    if (x > 1400) return 0
    const dx = (x - 1130) / 1040
    const dy = (y - 560) / 480
    const t = Math.atan2(dy, dx)
    return Math.hypot(dx, dy) / (0.8 + 0.12 * Math.sin(t * 3 + lobe) + 0.07 * Math.sin(t * 7 + lobe * 2))
  }
  const limb = (x: number, y: number, a: number, len: number, w: number, depth: number) => {
    const n = Math.max(3, Math.round(len / 34))
    let bend = (r() - 0.5) * 0.18
    for (let i = 0; i < n; i++) {
      const edge = crown(x, y)
      if (edge > 1) return
      const nx = x + Math.cos(a) * (len / n)
      const ny = y + Math.sin(a) * (len / n)
      // Thin out towards the edge of the crown so no branch ends in a stump
      const nw = w * (1 - (i / n) * 0.62) * Math.min(1, 0.04 + (1 - edge) * 1.7)
      wood.push([x, y, nx, ny, nw])
      if (depth > 1 || nw < 15 || (depth === 1 && i > n * 0.3)) buds.push([nx, ny, depth])
      if (i % 3 === 2) bend = (r() - 0.5) * 0.44
      a += bend + (r() - 0.5) * 0.3
      x = nx
      y = ny
      if (depth < 3 && i > 1 && r() < 0.2 + depth * 0.1) {
        const dir = r() < 0.5 ? -1 : 1
        limb(x, y, a + dir * (0.45 + r() * 0.6), len * (0.36 + r() * 0.26), nw * 0.6, depth + 1)
      }
    }
  }
  limb(1560, 860, -2.8, 1180, 66, 0)
  limb(1560, 800, -3.08, 1080, 44, 0)
  limb(1560, 600, -2.8, 820, 32, 0)
  return { wood, buds, r }
}

export function Bough({ seed, className = '' }: { seed: number; className?: string }) {
  const woodRef = useRef<HTMLCanvasElement>(null)
  const bloomRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const { wood, buds, r } = growBough(seed)
    const w = woodRef.current!.getContext('2d')!
    const line = (c: CanvasRenderingContext2D, extra: number, color: string) => {
      c.strokeStyle = color
      c.lineCap = 'round'
      for (const [x, y, nx, ny, lw] of wood) {
        c.lineWidth = Math.max(1.6, lw + extra)
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(nx, ny)
        c.stroke()
      }
    }
    w.clearRect(0, 0, 1500, 1000)
    line(w, 6, '#1f1c1e')
    line(w, 0, '#6f645f')
    // Bark: short dark scores along the thicker wood
    w.strokeStyle = '#1f1c1e'
    w.lineWidth = 2
    for (const [x, y, nx, ny, lw] of wood) {
      if (lw < 11) continue
      const a = Math.atan2(ny - y, nx - x)
      for (let k = 0; k < 3; k++) {
        const o = (r() - 0.5) * lw * 0.8
        const px = x + (nx - x) * r() - Math.sin(a) * o
        const py = y + (ny - y) * r() + Math.cos(a) * o
        w.beginPath()
        w.moveTo(px, py)
        w.lineTo(px + Math.cos(a) * (8 + r() * 14), py + Math.sin(a) * (8 + r() * 14))
        w.stroke()
      }
    }
    const el = bloomRef.current!
    const b = el.getContext('2d')!
    // Three coats from deep to pale pink, so the blossom looks full and rounded
    const coats = [['#e4646c', '#ef7376'], ['#f58d8c', '#ef7f82', '#f58d8c'], ['#f9aaa6', '#fbc3bd', '#f7a09d']]
    const grown: Bloom[][] = [[], [], []]
    coats.forEach((fills, coat) => {
      const arts = fills.map(f => [stamp(f, true), stamp(f, false)])
      for (const [x, y, depth] of buds) {
        const many = depth < 2 ? 3 : 4
        for (let k = 0; k < many; k++) {
          const spread = 50 - coat * 7 + r() * 16
          const px = x + (r() + r() - 1) * spread
          // Pale flowers sit slightly higher, where the light falls
          const py = y + (r() + r() - 1) * spread - coat * 4
          const i = Math.floor(r() * fills.length)
          const whole = r() < 0.85
          const size = whole ? (10 + r() * 6) * 1.26 : 5 + r() * 4
          // Nothing may touch the edge of the canvas or it would look cut
          if (py < 40 || py > 960 || px < 40) continue
          grown[coat].push({ x: px, y: py, k: (size * 2) / STAMP, a: r() * 6.3, art: arts[i][whole ? 0 : 1], fill: fills[i], give: 0.6 + r() * 0.8, dx: 0, dy: 0, vx: 0, vy: 0 })
        }
      }
    })
    // Skip flowers buried under several later ones, nobody would see them
    const buried = (f: Bloom, over: Bloom[]) => {
      let n = 0
      for (const o of over) if (Math.abs(o.x - f.x) < 13 && Math.abs(o.y - f.y) < 13 && ++n > 3) return true
      return false
    }
    const [deep, middle, pale] = grown
    const kept = middle.filter(f => !buried(f, pale))
    const blooms = [...deep.filter(f => !buried(f, kept) && !buried(f, pale)), ...kept, ...pale]

    // Redraws one rectangle of the tree
    const draw = (l: number, t: number, rt: number, bm: number) => {
      b.setTransform(1, 0, 0, 1, 0, 0)
      b.save()
      b.beginPath()
      b.rect(l, t, rt - l, bm - t)
      b.clip()
      b.clearRect(l, t, rt - l, bm - t)
      for (const f of blooms) {
        const x = f.x + f.dx
        const y = f.y + f.dy
        if (x < l - 24 || x > rt + 24 || y < t - 24 || y > bm + 24) continue
        const a = f.a + (f.dx + f.dy * 0.4) * 0.018
        const cos = Math.cos(a) * f.k
        const sin = Math.sin(a) * f.k
        b.setTransform(cos, sin, -sin, cos, x, y)
        b.drawImage(f.art, -STAMP / 2, -STAMP / 2)
      }
      b.restore()
    }
    draw(0, 0, 1500, 1000)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let moving = false
    // Bounds of everything disturbed since the last calm, grown as wind spreads
    let hit = [1500, 1000, 0, 0]
    let stale = false
    let seen = true
    const step = () => {
      const box = el.getBoundingClientRect()
      const near = box.width > 0 && box.bottom > 0 && box.top < window.innerHeight && box.right > 0 && box.left < window.innerWidth
      const blowing = near && Math.abs(wind.vx) + Math.abs(wind.vy) > 0.3
      if (!moving && !blowing) return false
      // The tree in the last scene is mirrored, so its left and right swap
      seen = near
      stale = true
      const flip = new DOMMatrix(getComputedStyle(el.parentElement!).transform).a < 0 ? -1 : 1
      const zoom = 1500 / box.width
      const cx = (flip < 0 ? box.right - wind.x : wind.x - box.left) * zoom
      const cy = (wind.y - box.top) * zoom
      const wx = wind.vx * flip
      let most = 0
      for (const f of blooms) {
        if (blowing) {
          const d = Math.hypot(f.x - cx, f.y - cy)
          if (d < REACH) {
            const force = (1 - d / REACH) ** 2 * 0.2 * f.give
            f.vx += wx * force
            f.vy += wind.vy * force
          }
        }
        // A soft spring pulls each flower back to its twig
        f.vx = (f.vx - f.dx * 0.045 * f.give) * 0.91
        f.vy = (f.vy - f.dy * 0.045 * f.give) * 0.91
        f.dx += f.vx
        f.dy += f.vy
        const far = Math.hypot(f.dx, f.dy)
        if (far > BEND) {
          f.dx *= BEND / far
          f.dy *= BEND / far
        }
        if (far > 0.1) {
          const m = BEND + 26
          if (f.x - m < hit[0]) hit[0] = Math.max(0, Math.floor(f.x - m))
          if (f.y - m < hit[1]) hit[1] = Math.max(0, Math.floor(f.y - m))
          if (f.x + m > hit[2]) hit[2] = Math.min(1500, Math.ceil(f.x + m))
          if (f.y + m > hit[3]) hit[3] = Math.min(1000, Math.ceil(f.y + m))
        }
        const speed = Math.abs(f.vx) + Math.abs(f.vy)
        most = Math.max(most, speed + far * 0.2)
        if (speed > 9 && shed.length < 12 && Math.random() < 0.004) {
          const sx = (f.x + f.dx) / zoom
          shed.push({ x: flip < 0 ? box.right - sx : box.left + sx, y: box.top + (f.y + f.dy) / zoom, vx: wind.vx * 9, vy: wind.vy * 9, fill: f.fill })
        }
      }
      moving = most > 0.12
      if (!moving) for (const f of blooms) f.dx = f.dy = f.vx = f.vy = 0
      return moving
    }
    const paint = () => {
      if (!stale || (!seen && moving)) return
      stale = false
      if (hit[2] > hit[0]) draw(hit[0], hit[1], hit[2], hit[3])
      if (!moving) hit = [1500, 1000, 0, 0]
    }
    return feelWind({ step, paint })
  }, [seed])
  return (
    <div className={`bough ${className}`} aria-hidden="true">
      <canvas ref={woodRef} width="1500" height="1000" />
      <canvas ref={bloomRef} width="1500" height="1000" className="bloom" />
    </div>
  )
}

// Loose petals on the wind. Scrolling is the gust.
export function Petals() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = ref.current!
    const c = el.getContext('2d')!
    const r = rng(77)
    let w = 0
    let h = 0
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio)
      w = window.innerWidth
      h = window.innerHeight
      el.width = w * dpr
      el.height = h * dpr
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    size()
    const all = Array.from({ length: w < 768 ? 16 : 34 }, () => ({
      x: r() * w, y: r() * h, s: 5 + r() * 6, a: r() * 6.3, spin: (r() - 0.5) * 1.4, z: 0.5 + r() * 0.9, sway: r() * 6.3, fill: PETALS[Math.floor(r() * PETALS.length)], vx: 0, vy: 0, extra: false,
    }))
    let raf = 0
    let last = performance.now()
    let y0 = window.scrollY
    let gust = 0
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const dy = window.scrollY - y0
      y0 = window.scrollY
      gust += (Math.max(-60, Math.min(60, dy)) - gust) * 0.08
      c.clearRect(0, 0, w, h)
      for (const s of shed.splice(0)) {
        if (all.length < 90) all.push({ x: s.x, y: s.y, s: 5 + Math.random() * 4, a: Math.random() * 6.3, spin: (Math.random() - 0.5) * 3, z: 0.7 + Math.random() * 0.6, sway: Math.random() * 6.3, fill: s.fill, vx: s.vx, vy: s.vy, extra: true })
      }
      // Petals shaken from a tree leave for good once they drift off screen
      for (let i = all.length - 1; i >= 0; i--) {
        const p = all[i]
        if (p.extra && (p.x < -20 || p.x > w + 20 || p.y > h + 20 || p.y < -20)) all.splice(i, 1)
      }
      const ease = Math.exp(-dt * 1.8)
      for (const p of all) {
        const d = Math.hypot(p.x - wind.x, p.y - wind.y)
        if (d < 200) {
          p.vx += wind.vx * (1 - d / 200) * dt * 90
          p.vy += wind.vy * (1 - d / 200) * dt * 90
        }
        p.vx *= ease
        p.vy *= ease
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.a += p.vx * dt * 0.01
        p.sway += dt * 1.3
        p.x -= (34 + Math.abs(gust) * 16) * p.z * dt
        p.y += (16 + Math.sin(p.sway) * 14 - gust * 11) * p.z * dt
        p.a += (p.spin + gust * 0.05) * dt
        if (!p.extra) {
          if (p.x < -20) { p.x = w + 20; p.y = r() * h }
          if (p.x > w + 20) p.x = -20
          if (p.y > h + 20) p.y = -20
          if (p.y < -20) p.y = h + 20
        }
        c.save()
        c.translate(p.x, p.y)
        // Turning in the air: squash across one axis
        c.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(p.sway * 0.8)))
        petal(c, 0, 0, p.s * p.z, p.a, p.fill)
        c.restore()
      }
    }
    raf = requestAnimationFrame(tick)
    window.addEventListener('resize', size)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', size)
    }
  }, [])
  return <canvas ref={ref} className="petals" aria-hidden="true" />
}
