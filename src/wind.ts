// The cursor is the breeze. Trees and loose petals read it from here, and the
// loop only runs while something is still moving.
export const wind = { x: -9999, y: -9999, vx: 0, vy: 0 }

// Petals shaken off a tree, in screen pixels, waiting to join the loose ones
export const shed: { x: number; y: number; vx: number; vy: number; fill: string }[] = []

// Step moves things and says whether they are still in motion. Paint draws the
// result, once per frame however many steps that frame needed.
type Sway = { step: () => boolean; paint: () => void }
const sways = new Set<Sway>()

const STEP = 1000 / 60
const MAX = 46
let raf = 0
let last = 0
let debt = 0

const cap = (v: number) => Math.max(-MAX, Math.min(MAX, v))

function tick(now: number) {
  debt = Math.min(STEP * 3, debt + now - last)
  last = now
  let busy = true
  let moved = false
  while (debt >= STEP) {
    debt -= STEP
    busy = false
    moved = true
    for (const s of sways) if (s.step()) busy = true
    wind.vx *= 0.86
    wind.vy *= 0.86
    if (Math.abs(wind.vx) + Math.abs(wind.vy) > 0.3) busy = true
  }
  if (moved) for (const s of sways) s.paint()
  raf = busy ? requestAnimationFrame(tick) : 0
}

function onMove(e: PointerEvent) {
  // The first event only tells us where the cursor is
  if (wind.x > -9999) {
    wind.vx = cap(wind.vx + (e.clientX - wind.x) * 0.32)
    wind.vy = cap(wind.vy + (e.clientY - wind.y) * 0.32)
  }
  wind.x = e.clientX
  wind.y = e.clientY
  if (raf) return
  last = performance.now()
  debt = 0
  raf = requestAnimationFrame(tick)
}

export function feelWind(sway: Sway) {
  if (!sways.size) window.addEventListener('pointermove', onMove, { passive: true })
  sways.add(sway)
  return () => {
    sways.delete(sway)
    if (sways.size) return
    window.removeEventListener('pointermove', onMove)
    cancelAnimationFrame(raf)
    raf = 0
  }
}
