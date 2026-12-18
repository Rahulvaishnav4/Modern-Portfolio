import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import type { ProjectItem, TechItem } from './data/portfolio'
import { bindGlobalPointer } from './hooks/usePointer'
import { scrollSceneState, syncDomSectionPositions } from './hooks/useScrollMetrics'
import { SceneCanvas } from './three/SceneCanvas'
import { Preloader } from './components/Preloader'
import { CustomCursor } from './components/CustomCursor'
import { Navbar } from './components/Navbar'
import { HeroSection } from './components/HeroSection'
import { AboutSection } from './components/AboutSection'
import { ServicesSection } from './components/ServicesSection'
import { ExperienceSection } from './components/ExperienceSection'
import { CertificationSection } from './components/CertificationSection'
import { WorkSection } from './components/WorkSection'
import { TechStackSection } from './components/TechStackSection'
import { ContactSection } from './components/ContactSection'
import { ProjectModal } from './components/ProjectModal'
import { ChatAssistant } from './components/ChatAssistant'

gsap.registerPlugin(ScrollTrigger)

export function App() {
  const [sceneReady, setSceneReady] = useState(false)
  const [entered, setEntered] = useState(false)
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null)
  const [hoveredTech, setHoveredTech] = useState<TechItem | null>(null)
  const lenisRef = useRef<Lenis | null>(null)

  const handleSceneReady = useCallback(() => {
    setSceneReady(true)
  }, [])

  const handlePreloaderComplete = useCallback(() => {
    scrollSceneState.entered = true
    setEntered(true)
    ScrollTrigger.refresh()
  }, [])

  // Bind global pointer listener + Lenis smooth scroll + GSAP 3D scroll choreography
  useEffect(() => {
    const unbindPointer = bindGlobalPointer()
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let lenis: Lenis | null = null
    if (!reducedMotion) {
      lenis = new Lenis({
        lerp: 0.085,
        smoothWheel: true,
      })
      lenisRef.current = lenis
    }

    const updateProgressVars = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll))
      scrollSceneState.globalProgress = progress
      document.documentElement.style.setProperty('--scroll-progress', progress.toFixed(4))
      syncDomSectionPositions()
    }

    const onScroll = () => {
      ScrollTrigger.update()
      updateProgressVars()
    }

    const onResize = () => {
      syncDomSectionPositions()
      ScrollTrigger.refresh()
    }

    if (lenis) {
      lenis.on('scroll', onScroll)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    updateProgressVars()

    const tickLenis = (time: number) => {
      lenis?.raf(time * 1000)
    }
    gsap.ticker.add(tickLenis)
    gsap.ticker.lagSmoothing(0)

    const ctx = gsap.context(() => {
      // Hero -> About Me character glide
      gsap.to(scrollSceneState, {
        heroToAbout: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '#about',
          start: 'top bottom',
          end: 'center center',
          scrub: 0.75,
        },
      })

      // About Me -> What I Do 3D Workstation zoom-out
      gsap.to(scrollSceneState, {
        aboutToWorkstation: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '#services',
          start: 'top bottom',
          end: 'center center',
          scrub: 0.75,
        },
      })

      // What I Do -> Experience upward camera ascent
      gsap.to(scrollSceneState, {
        workstationExit: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '#experience',
          start: 'top 90%',
          end: 'top 18%',
          scrub: 0.65,
        },
      })
    })

    return () => {
      ctx.revert()
      gsap.ticker.remove(tickLenis)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      lenis?.destroy()
      lenisRef.current = null
      unbindPointer()
    }
  }, [])

  // Pause smooth scroll when case study modal is open
  useEffect(() => {
    if (!lenisRef.current) return
    if (selectedProject) {
      lenisRef.current.stop()
    } else {
      lenisRef.current.start()
    }
  }, [selectedProject])

  const handleNavigate = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId)
    if (!el) return
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration: 1.25 })
    } else {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }, [])

  return (
    <div className="relative min-h-screen bg-[#06060b] text-slate-100">
      {/* Subtle static texture layer */}
      <div aria-hidden="true" className="noise-overlay pointer-events-none fixed inset-0 z-[1] opacity-60" />

      {/* Persistent Unified 3D World */}
      <SceneCanvas onSceneReady={handleSceneReady} onHoverTech={setHoveredTech} />

      {/* Preloader Curtain */}
      <Preloader sceneReady={sceneReady} onComplete={handlePreloaderComplete} />

      {/* Desktop Magnetic Cursor Aura */}
      <CustomCursor />

      {/* Minimal Floating Header */}
      <Navbar onNavigate={handleNavigate} />

      {/* Main Scroll Storytelling Content */}
      <main>
        <HeroSection entered={entered} onNavigate={handleNavigate} />
        <AboutSection />
        <ServicesSection />
        <ExperienceSection />
        <CertificationSection />
        <WorkSection onSelectProject={setSelectedProject} />
        <TechStackSection hoveredTech={hoveredTech} />
      </main>

      <ContactSection />

      {/* Project Case Study Modal */}
      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />

      {/* Floating VICTUS chat assistant (bottom-right) */}
      <ChatAssistant />
    </div>
  )
}

export default App
