import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDownRight, Sparkles } from 'lucide-react'
import { PROFILE } from '../data/portfolio'

interface HeroSectionProps {
  entered: boolean
  onNavigate: (sectionId: string) => void
}

export function HeroSection({ entered, onNavigate }: HeroSectionProps) {
  const [roleIndex, setRoleIndex] = useState(0)

  useEffect(() => {
    const interval = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % PROFILE.roles.length)
    }, 3000)
    return () => window.clearInterval(interval)
  }, [])

  return (
    <section
      id="hero"
      className="relative z-10 flex min-h-screen flex-col justify-between px-6 pt-22 pb-8 sm:px-10 sm:pt-28 sm:pb-10 lg:px-16"
    >
      {/* Top ambient status tag */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={entered ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7, delay: 0.1 }}
        className="mx-auto flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 backdrop-blur-md"
      >
        <Sparkles className="h-3.5 w-3.5 text-[#c6a87c]" />
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-300">
          {PROFILE.availability}
        </span>
      </motion.div>

      {/* Main Split Editorial Layout leaving center clear for 3D Character */}
      <div className="mx-auto my-auto grid w-full max-w-7xl grid-cols-1 items-center gap-4 md:gap-8 md:grid-cols-12">
        {/* Left Identity Block */}
        <motion.div
          initial={{ opacity: 0, x: -32 }}
          animate={entered ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.85, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="text-center md:col-span-4 md:text-left"
        >
          <p className="font-mono text-sm uppercase tracking-[0.28em] text-[#c6a87c]">
            Hello! I&apos;m
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold uppercase leading-[0.95] tracking-tight text-white sm:text-4xl lg:text-[2.55rem] xl:text-[2.95rem]">
            {PROFILE.firstName}
            <span className="block text-gradient-cyber">{PROFILE.lastName}</span>
          </h1>
          <p className="mt-4 hidden max-w-xs text-sm leading-relaxed text-slate-400 mx-auto md:mx-0 md:block">
            Full Stack Web Developer &amp; AI Developer crafting scalable MERN applications
            and intelligent digital experiences.
          </p>
        </motion.div>

        {/* Center Spacer over 3D Character Bust */}
        <div className="hidden h-72 md:col-span-4 md:block" aria-hidden="true" />
        <div className="h-64 md:hidden" aria-hidden="true" />

        {/* Right Kinetic Role Title & Actions */}
        <motion.div
          initial={{ opacity: 0, x: 32 }}
          animate={entered ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.85, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="text-center md:col-span-4 md:text-right"
        >
          <p className="font-mono text-sm uppercase tracking-[0.28em] text-stone-400">
            A Creative
          </p>
          <div className="mt-2 relative h-16 sm:h-20 flex items-center justify-center md:justify-end overflow-hidden">
            <AnimatePresence initial={false}>
              <motion.h2
                key={PROFILE.roles[roleIndex]}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -20, opacity: 0 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="absolute font-display text-2xl font-extrabold uppercase tracking-tight text-white sm:text-3xl lg:text-4xl"
              >
                {PROFILE.roles[roleIndex]}
              </motion.h2>
            </AnimatePresence>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 md:justify-end">
            <button
              type="button"
              onClick={() => onNavigate('work')}
              className="group inline-flex items-center gap-2 rounded-full bg-stone-100 px-5 py-2.5 text-sm font-medium text-stone-950 transition-colors hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c6a87c]"
            >
              Explore Work
              <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="rounded-full border border-white/15 bg-white/5 px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-slate-200 backdrop-blur-md transition hover:border-[#c6a87c]/50 hover:text-[#d8c49c]"
            >
              Let&apos;s Talk
            </button>
          </div>
        </motion.div>
      </div>

      {/* Bottom Scroll Cue */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={entered ? { opacity: 1 } : {}}
        transition={{ delay: 0.7, duration: 0.8 }}
        className="mx-auto flex flex-col items-center gap-2"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.32em] text-slate-400">
          Scroll to navigate 3D world
        </span>
        <div className="flex h-8 w-5 justify-center rounded-full border border-white/20 p-1">
          <motion.span
            animate={{ y: [0, 12, 0], opacity: [1, 0.3, 1] }}
            transition={{ repeat: Infinity, duration: 1.7, ease: 'easeInOut' }}
            className="h-1.5 w-1.5 rounded-full bg-[#c6a87c]"
          />
        </div>
      </motion.div>
    </section>
  )
}
