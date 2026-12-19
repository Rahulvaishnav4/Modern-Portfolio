import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { animate, motion, useInView } from 'framer-motion'
import { MapPin } from 'lucide-react'
import { PROFILE } from '../data/portfolio'

gsap.registerPlugin(ScrollTrigger)

const ACCENT_WORDS = new Set(['scalable', 'ai-powered'])

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/** Animated number that counts up once when the tile scrolls into view. */
function CountUp({ value, reduced }: { value: string; reduced: boolean }) {
  const target = Number.parseInt(value, 10) || 0
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const [display, setDisplay] = useState(reduced ? value : '00')

  useEffect(() => {
    if (!inView) return
    if (reduced) {
      setDisplay(value)
      return
    }
    const controls = animate(0, target, {
      duration: 1.2,
      ease: 'easeOut',
      onUpdate: (v) => setDisplay(String(Math.round(v)).padStart(2, '0')),
    })
    return () => controls.stop()
  }, [inView, reduced, target, value])

  return <span ref={ref}>{display}</span>
}

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const wordsContainerRef = useRef<HTMLDivElement>(null)
  const [reduced] = useState(prefersReducedMotion)

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!wordsContainerRef.current || !sectionRef.current) return
      const words = wordsContainerRef.current.querySelectorAll('.reveal-word')

      if (reduced) {
        gsap.set(words, { opacity: 1, y: 0 })
        return
      }

      // Quiet scroll-linked word reveal (the original treatment)
      gsap.fromTo(
        words,
        { opacity: 0.16, y: 6 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.04,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 72%',
            end: 'center 38%',
            scrub: 0.65,
          },
        },
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [reduced])

  const headlineWords = PROFILE.aboutHeadline.split(' ')

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative z-10 flex min-h-0 items-center px-6 py-16 sm:px-10 lg:min-h-[110vh] lg:px-16 lg:py-24"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left side reserved for the 3D character gliding in.
            Just a few quiet static marks around it — no animation/effects. */}
        <div className="relative h-64 lg:col-span-5 lg:h-[420px]" aria-hidden="true">
          <span className="absolute top-0 left-0 hidden h-3.5 w-3.5 border-t border-l border-stone-400/30 sm:block" />
          <span className="absolute top-0 right-0 hidden h-3.5 w-3.5 border-t border-r border-stone-400/30 sm:block" />
          <span className="absolute bottom-0 left-0 hidden h-3.5 w-3.5 border-b border-l border-stone-400/30 sm:block" />
          <span className="absolute right-0 bottom-0 hidden h-3.5 w-3.5 border-r border-b border-stone-400/30 sm:block" />
          <span className="absolute -bottom-8 -left-8 hidden h-28 w-28 rounded-full border border-dashed border-stone-500/20 lg:block" />
        </div>

        {/* Right side: one small, plain card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7"
        >
          {/* Offset outline behind the card — a quiet stacked-paper edge */}
          <div className="relative max-w-xl">
            <div
              aria-hidden="true"
              className="about-offset absolute inset-0 translate-x-3 translate-y-3 rounded-2xl border"
            />
            <div className="about-card-inner relative rounded-2xl border border-white/10 p-6 shadow-[0_16px_40px_rgb(0_0_0/0.35)] sm:p-7">
            <p className="text-sm font-medium text-[#c6a87c]">About me</p>

            <div ref={wordsContainerRef} className="mt-4">
              <h2
                aria-label={PROFILE.aboutHeadline}
                className="font-display text-2xl leading-snug font-bold tracking-tight text-white sm:text-[1.7rem]"
              >
                {headlineWords.map((word, idx) => {
                  const clean = word.replace(/[^a-z-]/gi, '').toLowerCase()
                  return (
                    <span
                      key={idx}
                      aria-hidden="true"
                      className={`reveal-word mr-[0.28em] inline-block will-change-[opacity,transform] ${
                        ACCENT_WORDS.has(clean) ? 'about-accent-word' : ''
                      }`}
                    >
                      {word}
                    </span>
                  )
                })}
              </h2>

              <div className="mt-4 space-y-4 text-sm leading-relaxed text-stone-400 sm:text-base">
                {PROFILE.aboutParagraphs.map((para, pIdx) => (
                  <p key={pIdx} aria-label={para}>
                    {para.split(' ').map((word, wIdx) => (
                      <span
                        key={wIdx}
                        aria-hidden="true"
                        className="reveal-word mr-[0.26em] inline-block will-change-[opacity,transform]"
                      >
                        {word}
                      </span>
                    ))}
                  </p>
                ))}
              </div>
            </div>

            {/* Stats — small tiles under a plain hairline divider */}
            <div className="mt-6 border-t border-white/10 pt-5">
              <div className="grid grid-cols-3 gap-2.5">
              {PROFILE.stats.map((stat, idx) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -3 }}
                  className="group relative overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] p-3.5 transition-colors duration-300 hover:border-[#c6a87c]/40"
                >
                  {/* Top-border line that sweeps in on hover */}
                  <span
                    aria-hidden="true"
                    className="about-stat-line absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 transition-transform duration-500 ease-out group-hover:scale-x-100"
                  />
                  <p className="font-display text-xl font-semibold tracking-tight text-stone-100 tabular-nums sm:text-2xl">
                    <CountUp value={stat.value} reduced={reduced} />
                  </p>
                  <p className="mt-1 text-[9px] font-medium tracking-[0.08em] text-stone-500 uppercase sm:text-[10px] sm:tracking-[0.14em]">
                    {stat.label}
                  </p>
                </motion.div>
              ))}
              </div>
            </div>
            </div>
          </div>

          {/* Small caption row under the card */}
          <div className="mt-5 flex max-w-xl items-center justify-between px-1 font-mono text-[10px] tracking-[0.18em] text-stone-500 uppercase">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3 w-3 text-[#c6a87c]" />
              Rajasthan, India
            </span>
            <span className="hidden items-center gap-1.5 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {PROFILE.handle}
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
