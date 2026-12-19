import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Gamepad2, Menu, Moon, Sun, X } from 'lucide-react'
import { PROFILE } from '../data/portfolio'
import { MinesGameModal } from './MinesGame'

interface NavbarProps {
  onNavigate: (sectionId: string) => void
}

const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'services', label: 'What I Do' },
  { id: 'experience', label: 'Experience' },
  { id: 'certification', label: 'Certificate' },
  { id: 'work', label: 'Work' },
  { id: 'tech-stack', label: 'Stack' },
  { id: 'contact', label: 'Contact' },
]

type Theme = 'dark' | 'light'

export function Navbar({ onNavigate }: NavbarProps) {
  const [gameOpen, setGameOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeId, setActiveId] = useState<string>('hero')
  const [scrolled, setScrolled] = useState(false)
  const [theme, setTheme] = useState<Theme>(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('light')
      ? 'light'
      : 'dark',
  )

  const toggleTheme = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    document.documentElement.classList.toggle('light', next === 'light')
    try {
      window.localStorage.setItem('theme', next)
    } catch {
      // Storage may be unavailable (private mode) — theme still applies for the visit
    }
  }

  // Deepen the header shadow once the page scrolls
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Highlight the nav link for the section currently in view
  useEffect(() => {
    const ids = ['hero', ...NAV_ITEMS.map((item) => item.id)]
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)
    if (sections.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveId(entry.target.id)
        }
      },
      { rootMargin: '-40% 0px -55% 0px', threshold: 0 },
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  const handleNavClick = (id: string) => {
    setActiveId(id)
    setMobileOpen(false)
    onNavigate(id)
  }

  return (
    <header className="fixed top-0 right-0 left-0 z-30">
      {/* Top Scroll Progress Beam */}
      <div className="h-[2px] w-full" style={{ background: 'var(--header-border)' }}>
        <div
          className="h-full w-full origin-left bg-[#c6a87c] will-change-transform"
          style={{ transform: 'scaleX(var(--scroll-progress, 0))' }}
        />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <nav
          aria-label="Main navigation"
          className={`header-shell mt-3 flex items-center justify-between gap-3 rounded-2xl px-3 py-2 transition-shadow duration-300 sm:px-4 ${
            scrolled ? 'is-scrolled' : ''
          }`}
        >
          {/* Brand */}
          <button
            type="button"
            onClick={() => handleNavClick('hero')}
            className="group flex shrink-0 items-center gap-2.5 text-left focus:outline-none"
            aria-label="Back to top"
          >
            <span className="header-text flex h-9 w-9 items-center justify-center rounded-xl border border-[#c6a87c]/60 font-display text-sm font-bold tracking-wider transition-colors group-hover:bg-[#c6a87c]/10">
              {PROFILE.monogram}
            </span>
            <span className="hidden sm:block">
              <span className="header-text block text-sm leading-tight font-semibold">
                {PROFILE.firstName} {PROFILE.lastName}
              </span>
              <span className="header-muted block text-[11px] leading-tight">
                Full Stack · AI Developer
              </span>
            </span>
          </button>

          {/* Desktop links */}
          <div className="hidden items-center gap-0.5 lg:flex">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                aria-current={activeId === item.id ? 'true' : undefined}
                className={`header-link rounded-full px-3 py-1.5 text-sm ${
                  activeId === item.id ? 'header-link-active' : ''
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Right cluster: play Mines, theme toggle, mobile menu */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setGameOpen(true)}
              aria-label="Play Mines game"
              title="Play Mines"
              className="header-icon-btn inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition-colors hover:text-[#d8c49c] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c6a87c] sm:px-3.5"
            >
              <Gamepad2 className="h-4 w-4 text-[#c6a87c]" />
              <span className="hidden md:inline">Play Mines</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="header-icon-btn flex h-9 w-9 items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c6a87c]"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={{ opacity: 0, rotate: -60, scale: 0.7 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 60, scale: 0.7 }}
                  transition={{ duration: 0.2 }}
                  className="flex"
                >
                  {theme === 'dark' ? (
                    <Sun className="h-[18px] w-[18px]" />
                  ) : (
                    <Moon className="h-[18px] w-[18px]" />
                  )}
                </motion.span>
              </AnimatePresence>
            </button>

            <button
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="header-icon-btn flex h-9 w-9 items-center justify-center rounded-full lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="header-shell mt-2 rounded-2xl p-3 lg:hidden"
            >
              <div className="grid grid-cols-2 gap-1">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    aria-current={activeId === item.id ? 'true' : undefined}
                    className={`header-link rounded-xl px-3 py-2.5 text-left text-sm ${
                      activeId === item.id ? 'header-link-active' : ''
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false)
                  setGameOpen(true)
                }}
                className="header-icon-btn mt-2 flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium"
              >
                <Gamepad2 className="h-4 w-4 text-[#c6a87c]" />
                Play Mines
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mines game (compact glass panel — opens on demand from the header) */}
      <AnimatePresence>
        {gameOpen && <MinesGameModal onClose={() => setGameOpen(false)} />}
      </AnimatePresence>
    </header>
  )
}
