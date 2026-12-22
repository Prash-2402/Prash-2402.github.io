import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'

type Props = { night: boolean; onPull: () => void }

const MAX = 110 // how far it can be pulled
const TRIGGER = 55 // pull distance that flips the light

// Shorter cord on phones to stay clear of the name
const restLength = () => (window.innerWidth < 768 ? 52 : 66)
let REST = typeof window === 'undefined' ? 66 : restLength()

// A paper lantern on a cord. Drag it down and let go to switch day and night.
export function PullCord({ night, onPull }: Props) {
  const cordRef = useRef<SVGLineElement>(null)
  const knobRef = useRef<HTMLButtonElement>(null)
  const startY = useRef(0)
  const pulled = useRef(0)
  const dragging = useRef(false)
  const [hint, setHint] = useState(!night)
  const [rest, setRest] = useState(REST)

  const setLength = (extra: number) => {
    const len = REST + extra
    cordRef.current?.setAttribute('y2', String(len))
    if (knobRef.current) knobRef.current.style.transform = `translate(-50%, ${len}px)`
  }

  useEffect(() => {
    const onResize = () => {
      REST = restLength()
      if (!dragging.current) setLength(0)
      setRest(REST)
    }
    onResize()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Gentle idle sway so people notice it
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const state = { v: 0 }
    const tween = gsap.to(state, {
      v: 10, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: 3, delay: 2.2,
      onUpdate: () => { if (!dragging.current) setLength(state.v) },
    })
    return () => { tween.kill() }
  }, [])

  const release = () => {
    if (!dragging.current) return
    dragging.current = false
    const fired = pulled.current > TRIGGER
    const state = { v: pulled.current }
    gsap.to(state, { v: 0, duration: 0.9, ease: 'elastic.out(1, 0.3)', onUpdate: () => setLength(state.v) })
    if (fired) {
      setHint(false)
      onPull()
    }
    pulled.current = 0
  }

  const onPointerDown = (e: React.PointerEvent) => {
    dragging.current = true
    startY.current = e.clientY
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging.current) return
    pulled.current = Math.max(0, Math.min(MAX, e.clientY - startY.current))
    setLength(pulled.current)
  }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    dragging.current = true
    pulled.current = MAX
    setLength(MAX)
    setTimeout(release, 120)
  }

  return (
    <div className="cord">
      <svg width="3" height="240" aria-hidden="true">
        <line ref={cordRef} x1="1.5" y1="0" x2="1.5" y2={REST} />
      </svg>
      <button
        ref={knobRef}
        type="button"
        aria-label={night ? 'Pull the lantern to bring back the day' : 'Pull the lantern to make it night'}
        aria-pressed={night}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={release}
        onPointerCancel={release}
        onKeyDown={onKey}
      >
        <span className="lantern" />
      </button>
      {hint && <span className="cord-hint" style={{ top: rest + 20 }}>Pull for night</span>}
    </div>
  )
}
