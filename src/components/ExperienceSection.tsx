import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion } from 'framer-motion'
import { EXPERIENCES } from '../data/portfolio'

gsap.registerPlugin(ScrollTrigger)

export function ExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const timelineWrapRef = useRef<HTMLDivElement>(null)
  const lineFillRef = useRef<HTMLDivElement>(null)

  // The current (Present) role starts highlighted; clicking a card moves
  // the highlight to that card only — exactly one card is highlighted.
  const [selectedId, setSelectedId] = useState(
    () =>
      EXPERIENCES.find((exp) => exp.period.includes('Present'))?.id ??
      EXPERIENCES[0].id,
  )

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!timelineWrapRef.current) return

      // GSAP: brass line draws itself downward as you scroll the timeline
      if (lineFillRef.current) {
        gsap.fromTo(
          lineFillRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: timelineWrapRef.current,
              start: 'top 75%',
              end: 'bottom 60%',
              scrub: 0.4,
            },
          },
        )
      }

      // GSAP: milestone dots pop in as each row arrives
      const rows = timelineWrapRef.current.querySelectorAll('.timeline-row')
      rows.forEach((row) => {
        const node = row.querySelector('.timeline-node')
        if (!node) return
        gsap.fromTo(
          node,
          { scale: 0.4, opacity: 0.3 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.45,
            ease: 'back.out(2)',
            scrollTrigger: {
              trigger: row,
              start: 'top 78%',
              toggleActions: 'play none none reverse',
            },
          },
        )
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="experience"
      className="relative z-10 scroll-mt-16 px-6 py-16 sm:px-10 sm:py-24 lg:px-16"
    >
      <div className="mx-auto max-w-5xl">
        {/* Compact heading (Framer entrance) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-sm font-medium text-[#c6a87c]">Experience</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-stone-100 sm:text-4xl">
            My experience
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone-400">
            MERN training at AU Skill Academy, Jaipur, and a current AI and web development
            internship at Digital Hammerr, Udaipur.
          </p>
        </motion.div>

        {/* Compact single-column timeline.
            Line centre is at 15px. Dots are pulled back by half their width
            (-ml-[7px] / -ml-[8px]), so their centre lands exactly on the line —
            no translate classes, nothing for GSAP transforms to fight. */}
        <div ref={timelineWrapRef} className="relative mt-10">
          {/* Base track + GSAP-drawn brass fill (same pixel position, no translating) */}
          <div
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-[14px] w-[2px] bg-white/10"
          />
          <div
            ref={lineFillRef}
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-[14px] w-[2px] origin-top bg-[#c6a87c]"
            style={{ transform: 'scaleY(0)' }}
          />

          <div className="space-y-8">
            {EXPERIENCES.map((exp, idx) => {
              const isCurrent = exp.period.includes('Present')
              const isSelected = exp.id === selectedId

              return (
                <div key={exp.id} className="timeline-row relative pl-12">
                  {/* Milestone dot — centred on the line; brass + larger when selected */}
                  <div
                    className={`timeline-node absolute top-6 left-[15px] flex items-center justify-center rounded-full border ${
                      isSelected
                        ? '-ml-[8px] h-4 w-4 border-[#c6a87c] bg-[#c6a87c]'
                        : '-ml-[7px] h-3.5 w-3.5 border-stone-400 bg-[#0a0a0b]'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isSelected ? 'bg-stone-950' : 'bg-[#c6a87c]'
                      }`}
                    />
                  </div>

                  {/* Card — Framer entrance + hover lift; click to highlight this card only */}
                  <motion.article
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.35 }}
                    transition={{ duration: 0.55, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                    onClick={() => setSelectedId(exp.id)}
                    aria-pressed={isSelected}
                    className={`timeline-card cursor-pointer rounded-2xl border p-5 transition-colors duration-300 sm:p-6 ${
                      isSelected
                        ? 'border-[#c6a87c]/60 bg-[#171410] shadow-[0_0_44px_rgba(198,168,124,0.10)]'
                        : 'border-white/10 bg-[#111113] hover:border-white/25 hover:bg-[#151517]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <span className="text-sm font-semibold text-[#c6a87c]">{exp.period}</span>
                      <span className="text-xs text-stone-500">
                        {exp.company} · {exp.location}
                      </span>
                      {isCurrent && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c6a87c] px-2.5 py-0.5 text-[11px] font-semibold text-stone-950">
                          <motion.span
                            animate={{ opacity: [1, 0.3, 1] }}
                            transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
                            className="h-1.5 w-1.5 rounded-full bg-stone-900"
                          />
                          Current role
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2 text-lg font-semibold text-stone-50">{exp.role}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-stone-400">{exp.summary}</p>

                    <ul className="mt-3.5 space-y-1.5">
                      {exp.achievements.map((ach) => (
                        <li key={ach} className="flex items-start gap-2.5 text-sm text-stone-300">
                          <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#c6a87c]" />
                          <span>{ach}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {exp.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-stone-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </motion.article>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
