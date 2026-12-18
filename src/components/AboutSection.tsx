import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion } from 'framer-motion'
import { PROFILE } from '../data/portfolio'

gsap.registerPlugin(ScrollTrigger)

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const wordsContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!wordsContainerRef.current || !sectionRef.current) return
      const words = wordsContainerRef.current.querySelectorAll('.reveal-word')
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
  }, [])

  const headlineWords = PROFILE.aboutHeadline.split(' ')

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative z-10 flex min-h-[110vh] items-center px-6 py-24 sm:px-10 lg:px-16"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
        {/* Left side reserved for 3D Character gliding from center */}
        <div className="h-64 lg:col-span-5 lg:h-[420px]" aria-hidden="true" />

        {/* Right side: Progressive Scroll Text Reveal + Stats */}
        <div className="lg:col-span-7">
          <p className="text-sm font-medium text-[#c6a87c]">About me</p>

          <div ref={wordsContainerRef} className="mt-6">
            <h2 className="font-display text-3xl font-bold leading-snug tracking-tight text-white sm:text-4xl lg:text-[2.6rem]">
              {headlineWords.map((word, idx) => (
                <span key={idx} className="reveal-word inline-block mr-[0.28em] will-change-[opacity,transform]">
                  {word}
                </span>
              ))}
            </h2>

            <div className="mt-6 space-y-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              {PROFILE.aboutParagraphs.map((para, pIdx) => (
                <p key={pIdx}>
                  {para.split(' ').map((word, wIdx) => (
                    <span key={wIdx} className="reveal-word inline-block mr-[0.26em] will-change-[opacity,transform]">
                      {word}
                    </span>
                  ))}
                </p>
              ))}
            </div>
          </div>

          {/* One quiet stats line — no cards */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-8 flex flex-wrap items-baseline gap-x-3 gap-y-2 text-sm"
          >
            {PROFILE.stats.map((stat, idx) => (
              <span key={stat.label} className="flex items-baseline gap-2">
                {idx > 0 && (
                  <span className="mr-1 text-stone-600" aria-hidden="true">
                    ·
                  </span>
                )}
                <span className="font-semibold text-stone-100">{stat.value}</span>
                <span className="text-stone-500">{stat.label.toLowerCase()}</span>
              </span>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  )
}
