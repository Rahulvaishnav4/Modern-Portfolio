export type ServiceMonitorTheme = 'default' | 'frontend' | 'backend'

// Shared mutable scroll & interactive state read at 60fps by the persistent 3D Canvas.
export const scrollSceneState = {
  /** 0 = Hero center, 1 = About Me left profile */
  heroToAbout: 0,
  /** 0 = About Me bust, 1 = What I Do seated at 3D Workstation */
  aboutToWorkstation: 0,
  /** 0 = Workstation in view, 1 = Exited upward into Timeline & Work */
  workstationExit: 0,
  /** Normalized progress across the entire page (0..1) */
  globalProgress: 0,
  /** Normalized vertical screen offset of #tech-stack center (-2..2) */
  techStackViewportY: 2.5,
  /** 0..1 visibility factor for Tech Stack 3D sphere physics */
  techStackVisibility: 0,
  /** Normalized vertical screen offset of #contact center (-2..2) */
  contactViewportY: 3.0,
  /** 0..1 visibility factor for Contact floating 3D artifact */
  contactVisibility: 0,
  /** Active theme displayed on the 3D workstation curved monitor */
  monitorTheme: 'default' as ServiceMonitorTheme,
  /** Incremented when user triggers a sphere impulse scatter */
  scatterPulse: 0,
  /** True once preloader curtain clears */
  entered: false,
}

export const sectionRefs: {
  techStack: HTMLElement | null
  /** The stage area (heading + sphere space + HUD) inside #tech-stack.
   *  The sphere cluster aligns to this, not the whole section — on mobile
   *  the tall category-card grid below would drag the section centre (and
   *  with it the spheres) far below the stage. */
  techStackStage: HTMLElement | null
  contact: HTMLElement | null
} = {
  techStack: null,
  techStackStage: null,
  contact: null,
}

/**
 * Cached document-space centres of the tracked elements.
 *
 * Scroll fires this sync dozens of times per second; reading
 * getBoundingClientRect() (or scrollHeight) on every one forces a
 * synchronous layout. Instead the centres are measured once per viewport
 * size using offsetTop/offsetHeight — which don't change while scrolling —
 * and each sync is pure arithmetic against window.scrollY. The cache is
 * rebuilt on resize (viewport-size change), after fonts load, and on
 * window load, covering the only events that can shift layout.
 */
interface SectionCenters {
  viewportWidth: number
  viewportHeight: number
  techStackCenter: number | null
  contactCenter: number | null
}

let centersCache: SectionCenters | null = null

/** offsetTop summed up the offsetParent chain = absolute document Y. */
function documentTop(el: HTMLElement): number {
  let top = 0
  let node: HTMLElement | null = el
  while (node) {
    top += node.offsetTop
    node = node.offsetParent as HTMLElement | null
  }
  return top
}

function measureCenters(viewportWidth: number, viewportHeight: number): SectionCenters | null {
  const stageEl = sectionRefs.techStackStage ?? sectionRefs.techStack
  const contactEl = sectionRefs.contact
  if (!stageEl || !contactEl) return null

  const stageFraction = sectionRefs.techStackStage ? 0.5 : 0.52
  return {
    viewportWidth,
    viewportHeight,
    techStackCenter: documentTop(stageEl) + stageEl.offsetHeight * stageFraction,
    contactCenter: documentTop(contactEl) + contactEl.offsetHeight * 0.48,
  }
}

if (typeof window !== 'undefined') {
  const invalidate = () => {
    centersCache = null
  }
  window.addEventListener('load', invalidate)
  // Font swap can change text heights (and therefore offsets) after first paint
  document.fonts?.ready.then(invalidate).catch(() => {})
}

/**
 * Updates tech-stack and contact world-space alignment from cached
 * document offsets + the current scroll position, so 3D clusters glide
 * seamlessly with HTML sections without touching layout on scroll.
 */
export function syncDomSectionPositions(): void {
  if (typeof window === 'undefined') return
  const vh = window.innerHeight || 1
  const vw = window.innerWidth || 1
  const scrollY = window.scrollY

  if (
    !centersCache ||
    centersCache.viewportWidth !== vw ||
    centersCache.viewportHeight !== vh
  ) {
    centersCache = measureCenters(vw, vh)
  }

  if (centersCache?.techStackCenter != null) {
    const centerY = centersCache.techStackCenter - scrollY
    // Map screen center (vh/2 -> 0), above screen (negative -> positive 3D Y), below screen (+ -> negative 3D Y)
    const normalizedY = (vh * 0.5 - centerY) / (vh * 0.5)
    scrollSceneState.techStackViewportY = normalizedY
    const distance = Math.abs(normalizedY)
    scrollSceneState.techStackVisibility = Math.max(0, Math.min(1, 1.35 - distance * 0.85))
  }

  if (centersCache?.contactCenter != null) {
    const centerY = centersCache.contactCenter - scrollY
    const normalizedY = (vh * 0.5 - centerY) / (vh * 0.5)
    scrollSceneState.contactViewportY = normalizedY
    const distance = Math.abs(normalizedY)
    scrollSceneState.contactVisibility = Math.max(0, Math.min(1, 1.3 - distance * 0.85))
  }
}
