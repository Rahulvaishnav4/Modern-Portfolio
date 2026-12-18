// Shared mutable pointer state read inside Three.js useFrame without React re-renders.
export const pointerState = {
  /** Normalized horizontal coordinate (-1 left to +1 right) */
  x: 0,
  /** Normalized vertical coordinate (-1 bottom to +1 top) */
  y: 0,
  /** Smoothed horizontal coordinate updated every frame */
  smoothX: 0,
  /** Smoothed vertical coordinate updated every frame */
  smoothY: 0,
  /** Viewport pixel coordinates for cursor aura */
  clientX: -100,
  clientY: -100,
  /** True after user moves pointer at least once */
  active: false,
}

let pointerListenerBound = false

export function bindGlobalPointer(): () => void {
  if (pointerListenerBound || typeof window === 'undefined') {
    return () => {}
  }
  pointerListenerBound = true

  const onMove = (e: PointerEvent) => {
    const w = window.innerWidth || 1
    const h = window.innerHeight || 1
    pointerState.x = (e.clientX / w) * 2 - 1
    pointerState.y = -((e.clientY / h) * 2 - 1)
    pointerState.clientX = e.clientX
    pointerState.clientY = e.clientY
    pointerState.active = true
  }

  window.addEventListener('pointermove', onMove, { passive: true })

  return () => {
    window.removeEventListener('pointermove', onMove)
    pointerListenerBound = false
  }
}
