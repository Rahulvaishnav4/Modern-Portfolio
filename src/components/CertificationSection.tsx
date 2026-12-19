import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Award, BadgeCheck, ImagePlus, X } from 'lucide-react'
import { CERTIFICATIONS } from '../data/portfolio'

export function CertificationSection() {
  const [openSrc, setOpenSrc] = useState<string | null>(null)
  const [imgBroken, setImgBroken] = useState(false)

  useEffect(() => {
    if (!openSrc) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenSrc(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [openSrc])

  return (
    <section
      id="certification"
      className="relative z-10 scroll-mt-16 px-6 pt-16 pb-16 sm:px-10 sm:pt-24 sm:pb-20 lg:px-16 lg:pt-32 lg:pb-28"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section Heading */}
        <div className="text-center">
          <span className="font-mono text-xs uppercase tracking-[0.28em] text-[#c6a87c]">
            04 // Credentials
          </span>
          <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Certification &amp; <span className="text-gradient-cyber">Training</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-400 sm:text-base">
            Verified professional training in full stack web development with the MERN stack.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-14 sm:gap-7">
          {CERTIFICATIONS.map((cert, idx) => (
            <motion.article
              key={cert.id}
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.65, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="group relative overflow-hidden rounded-3xl border border-white/10 bg-[#0b0a15]/85 backdrop-blur-xl transition-colors duration-300 hover:border-[#c6a87c]/40"
            >
              {/* Ambient glows */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-28 -left-28 h-56 w-56 rounded-full bg-white/[0.04] blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-28 -bottom-28 h-56 w-56 rounded-full bg-stone-500/12 blur-3xl"
              />

              <div className="relative grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-12">
                {/* Certificate image slot (16:10) — replaceable via CERTIFICATIONS[].imageSrc */}
                <div className="lg:col-span-5">
                  {cert.imageSrc && !imgBroken ? (
                    <div>
                      <button
                        type="button"
                        onClick={() => setOpenSrc(cert.imageSrc ?? '')}
                        aria-label="Enlarge certificate"
                        className="block w-full cursor-zoom-in overflow-hidden rounded-2xl border border-white/15 transition-colors hover:border-[#c6a87c]/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c6a87c]"
                      >
                        <img
                          src={cert.imageSrc}
                          alt={`${cert.title} certificate issued by ${cert.issuer}`}
                          loading="lazy"
                          onError={() => setImgBroken(true)}
                          className="w-full"
                        />
                      </button>
                      <p className="mt-2 text-xs text-stone-500">
                        Click the certificate to enlarge it.
                      </p>
                    </div>
                  ) : (
                    <div className="cyber-dashed-card relative flex aspect-[16/10] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/12 bg-gradient-to-br from-[#c6a87c]/10 via-stone-500/10 to-stone-500/10 px-6 text-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/5 text-stone-300">
                        <Award className="h-7 w-7" />
                      </div>
                      <p className="mt-4 font-display text-lg font-bold text-white">
                        Certificate Image Slot
                      </p>
                      <p className="mt-1.5 flex items-center gap-1.5 font-mono text-[11px] leading-relaxed text-slate-400">
                        <ImagePlus className="h-3.5 w-3.5 shrink-0 text-stone-300" />
                        Drop the certificate in public/certificates/ and set imageSrc in
                        src/data/portfolio.ts
                      </p>
                    </div>
                  )}
                </div>

                {/* Certificate details */}
                <div className="flex flex-col justify-center lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-emerald-300">
                      <BadgeCheck className="h-3.5 w-3.5" />
                      Verified Training
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-slate-300">
                      {cert.credentialType}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    {cert.title}
                  </h3>
                  <p className="mt-1.5 font-mono text-xs uppercase tracking-[0.2em] text-stone-300">
                    Issued by {cert.issuer}
                  </p>
                  <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                    {cert.summary}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-1.5 border-t border-white/10 pt-5">
                    {cert.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-stone-200 transition-colors group-hover:border-[#c6a87c]/25"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Certificate lightbox */}
      <AnimatePresence>
        {openSrc && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpenSrc(null)}
            role="dialog"
            aria-modal="true"
            aria-label="Certificate enlarged"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm sm:p-8"
          >
            <motion.img
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              src={openSrc}
              alt="Certificate enlarged"
              className="max-h-[88vh] w-auto max-w-5xl rounded-lg shadow-2xl"
            />
            <span
              aria-hidden="true"
              className="lightbox-close pointer-events-none absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full"
            >
              <X className="h-5 w-5" />
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
