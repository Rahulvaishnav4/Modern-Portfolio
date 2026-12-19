import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { SKILL_CATEGORIES, type TechItem } from '../data/portfolio'
import { scrollSceneState, sectionRefs } from '../hooks/useScrollMetrics'

interface TechStackSectionProps {
  hoveredTech: TechItem | null
}

export function TechStackSection({ hoveredTech }: TechStackSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    sectionRefs.techStack = sectionRef.current
    sectionRefs.techStackStage = stageRef.current
    return () => {
      sectionRefs.techStack = null
      sectionRefs.techStackStage = null
    }
  }, [])

  const triggerScatter = () => {
    scrollSceneState.scatterPulse += 1
  }

  return (
    <section
      ref={sectionRef}
      id="tech-stack"
      onClick={triggerScatter}
      className="relative z-10 flex min-h-0 flex-col items-center justify-between px-6 py-16 sm:px-10 lg:min-h-[112vh] lg:px-16 lg:py-24 cursor-pointer"
    >
      {/* Top label & Scatter pulse control */}
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.28em] text-[#c6a87c]">
            06 // Interactive Physics Cluster
          </span>
          <p className="mt-1 text-xs text-slate-400">
            <span className="hidden sm:inline">
              Move cursor to repel spheres • Click anywhere here to scatter impulse
            </span>
            <span className="sm:hidden">Tap anywhere here to scatter the spheres</span>
          </p>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            triggerScatter()
          }}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0b0a15]/80 px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#d8c49c] backdrop-blur-md transition hover:border-stone-400"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Pulse Spheres
        </button>
      </div>

      {/* Center Giant Typographic Backdrop Behind 3D Floating Spheres */}
      <div ref={stageRef} className="relative my-auto flex w-full max-w-6xl flex-col items-center justify-center py-14 select-none sm:py-20 lg:py-24">
        <h2 className="text-center font-display text-5xl font-extrabold uppercase tracking-tight text-white/12 sm:text-7xl md:text-8xl lg:text-9xl">
          MY TECHSTACK
        </h2>

        {/* Dynamic Hovered Sphere HUD Tooltip */}
        <div className="mt-36 h-20 flex items-center justify-center pointer-events-none sm:mt-44 lg:mt-52">
          <AnimatePresence mode="wait">
            {hoveredTech ? (
              <motion.div
                key={hoveredTech.id}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-4 rounded-2xl border border-white/15 bg-[#0a0914]/92 px-5 py-3 shadow-[0_14px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl"
              >
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-xl font-mono text-xs font-bold"
                  style={{ backgroundColor: hoveredTech.color, color: hoveredTech.textColor }}
                >
                  {hoveredTech.shortLabel}
                </span>
                <div className="text-left">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-base font-bold text-white">
                      {hoveredTech.name}
                    </span>
                    <span className="rounded-full bg-[#c6a87c]/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#d8c49c]">
                      {hoveredTech.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{hoveredTech.note}</p>
                </div>
              </motion.div>
            ) : (
              <motion.p
                key="hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-full border border-white/12 bg-[#090912]/85 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-slate-300 backdrop-blur-md"
              >
                <span className="hidden sm:inline">Hover any 3D sphere to inspect capability</span>
                <span className="sm:hidden">Tap anywhere to scatter the spheres</span>
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Categorized skills grid (mirrors the 3D sphere cluster above) */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="mx-auto grid w-full max-w-6xl cursor-default grid-cols-1 gap-4 pb-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {SKILL_CATEGORIES.map((category, idx) => (
          <motion.div
            key={category.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.5, delay: idx * 0.06 }}
            className="rounded-2xl border border-white/10 bg-[#0b0a15]/80 p-5 backdrop-blur-md transition-colors hover:border-white/25"
          >
            <div className="flex items-center gap-2.5">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{
                  backgroundColor: category.accent,
                  boxShadow: `0 0 12px ${category.accent}`,
                }}
              />
              <h3 className="font-display text-sm font-bold tracking-tight text-white sm:text-base">
                {category.title}
              </h3>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {category.items.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-slate-200 transition-colors hover:border-white/30 hover:text-white"
                >
                  {item}
                </span>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
