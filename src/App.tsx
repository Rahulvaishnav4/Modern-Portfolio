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
import { SocialSection } from './components/SocialSection'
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

    // Cache scrollHeight (reading it on every scroll event forces layout).
    // Recomputed only on resize / load — the events that can change it.
    let cachedMaxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight,
    )
    const refreshMaxScroll = () => {
      cachedMaxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      )
    }

    const updateProgressVars = () => {
      const progress = Math.min(1, Math.max(0, window.scrollY / cachedMaxScroll))
      scrollSceneState.globalProgress = progress
      document.documentElement.style.setProperty('--scroll-progress', progress.toFixed(4))
      syncDomSectionPositions()
    }

    // Both Lenis and the native window scroll fire for the same scroll;
    // coalesce them into at most one update per animation frame.
    let scrollRaf = 0
    const onScroll = () => {
      if (scrollRaf) return
      scrollRaf = window.requestAnimationFrame(() => {
        scrollRaf = 0
        ScrollTrigger.update()
        updateProgressVars()
      })
    }

    const onResize = () => {
      refreshMaxScroll()
      syncDomSectionPositions()
      ScrollTrigger.refresh()
    }

    const onLoad = () => {
      refreshMaxScroll()
    }

    if (lenis) {
      lenis.on('scroll', onScroll)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    window.addEventListener('load', onLoad)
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

      // What I Do -> Community upward camera ascent. Exiting on #community
      // (not #experience) so the pulled-back camera is already settled when
      // the Community heading arrives — it sits on a clean background
      // instead of over the zoomed workstation/character.
      gsap.to(scrollSceneState, {
        workstationExit: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '#community',
          start: 'top 90%',
          end: 'top 18%',
          scrub: 0.65,
        },
      })
    })

    return () => {
      ctx.revert()
      gsap.ticker.remove(tickLenis)
      window.cancelAnimationFrame(scrollRaf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('load', onLoad)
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
        <SocialSection />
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
