import { useEffect, useRef, useState } from 'react'
import { pointerState } from '../hooks/usePointer'

export function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)
  const [enabled, setEnabled] = useState(false)
  const [hoverInteractive, setHoverInteractive] = useState(false)

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!finePointer || reduced) return
    setEnabled(true)

    let rx = -100
    let ry = -100
    let rafId = 0
    let running = false
    let lastHover = false

    const update = () => {
      rx += (pointerState.clientX - rx) * 0.18
      ry += (pointerState.clientY - ry) * 0.18

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pointerState.clientX}px, ${pointerState.clientY}px, 0) translate(-50%, -50%)`
      }

      // Stop the loop once the ring settles on the cursor; pointermove
      // restarts it. Avoids a permanent rAF + style writes while idle.
      const settled =
        Math.abs(pointerState.clientX - rx) < 0.5 &&
        Math.abs(pointerState.clientY - ry) < 0.5
      if (settled) {
        running = false
        rafId = 0
        return
      }
      rafId = requestAnimationFrame(update)
    }

    const kick = () => {
      if (!running) {
        running = true
        rafId = requestAnimationFrame(update)
      }
    }

    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      const interactive = Boolean(target?.closest('a, button, input, textarea, [data-interactive="true"]'))
      if (interactive !== lastHover) {
        lastHover = interactive
        setHoverInteractive(interactive)
      }
    }

    window.addEventListener('mouseover', onOver, { passive: true })
    window.addEventListener('pointermove', kick, { passive: true })
    kick()

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('mouseover', onOver)
      window.removeEventListener('pointermove', kick)
    }
  }, [])

  if (!enabled) return null

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 hidden md:block">
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 rounded-full border transition-[width,height,border-color,background-color] duration-200 ${
          hoverInteractive
            ? 'h-11 w-11 border-[#c6a87c]/80 bg-[#c6a87c]/10'
            : 'h-7 w-7 border-stone-400/45 bg-transparent'
        }`}
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 h-1.5 w-1.5 rounded-full bg-stone-200"
      />
    </div>
  )
}
