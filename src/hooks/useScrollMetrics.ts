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
  contact: HTMLElement | null
} = {
  techStack: null,
  contact: null,
}

/**
 * Updates tech-stack and contact world-space alignment directly from DOM bounding boxes
 * so 3D clusters glide seamlessly with HTML sections at any viewport height.
 */
export function syncDomSectionPositions(): void {
  if (typeof window === 'undefined') return
  const vh = window.innerHeight || 1

  if (sectionRefs.techStack) {
    const rect = sectionRefs.techStack.getBoundingClientRect()
    const centerY = rect.top + rect.height * 0.52
    // Map screen center (vh/2 -> 0), above screen (negative -> positive 3D Y), below screen (+ -> negative 3D Y)
    const normalizedY = (vh * 0.5 - centerY) / (vh * 0.5)
    scrollSceneState.techStackViewportY = normalizedY
    const distance = Math.abs(normalizedY)
    scrollSceneState.techStackVisibility = Math.max(0, Math.min(1, 1.35 - distance * 0.85))
  }

  if (sectionRefs.contact) {
    const rect = sectionRefs.contact.getBoundingClientRect()
    const centerY = rect.top + rect.height * 0.48
    const normalizedY = (vh * 0.5 - centerY) / (vh * 0.5)
    scrollSceneState.contactViewportY = normalizedY
    const distance = Math.abs(normalizedY)
    scrollSceneState.contactVisibility = Math.max(0, Math.min(1, 1.3 - distance * 0.85))
  }
}
