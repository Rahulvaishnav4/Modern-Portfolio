import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Check, Code2, Cpu, Layers, Sparkles, X } from 'lucide-react'
import { PROFILE, type ProjectItem } from '../data/portfolio'

interface ProjectModalProps {
  project: ProjectItem | null
  onClose: () => void
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!project) return
    // Always open at the top and move focus inside so keyboard scrolling works
    scrollRef.current?.scrollTo({ top: 0 })
    scrollRef.current?.focus({ preventScroll: true })
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [project, onClose])

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-project-title"
        >
          <motion.div
            ref={scrollRef}
            tabIndex={-1}
            data-lenis-prevent="true"
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-3xl border border-white/15 bg-[#0a0914] p-6 shadow-[0_28px_80px_rgba(0,0,0,0.7)] focus:outline-none sm:p-8"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="lightbox-close absolute top-5 right-5 z-10 flex h-9 w-9 items-center justify-center rounded-full transition"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Project image slot (16:9) */}
            {project.imageSrc ? (
              <div className="flex aspect-[2/1] w-full items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#0d0d0f]">
                <img
                  src={project.imageSrc}
                  alt={`${project.title} screenshot`}
                  className="h-full w-full object-contain"
                />
              </div>
            ) : (
              <div className="relative flex aspect-[2/1] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#171719] px-6 text-center">
                <span className="absolute top-3 left-3 rounded-full border border-white/12 bg-black/35 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-slate-300">
                  Image Slot Â· 16:9
                </span>
                <span className="font-display text-lg font-bold text-white/90">
                  {project.title}
                </span>
                <span className="mt-1 max-w-sm font-mono text-[11px] leading-relaxed text-slate-400">
                  {project.imageLabel}
                </span>
                <span className="mt-2 font-mono text-[10px] text-slate-500">
                  public/projects/{project.id}.jpg
                </span>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-950">
                {project.number}
              </span>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">
                {project.category}
              </span>
              {project.isFlagship && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-400/40 bg-stone-400/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-stone-200">
                  <Sparkles className="h-3 w-3" />
                  Flagship Project
                </span>
              )}
              {project.role && (
                <span className="rounded-full border border-stone-400/40 bg-stone-400/10 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-stone-200">
                  Role: {project.role}
                </span>
              )}
            </div>

            <h3
              id="modal-project-title"
              className="mt-4 font-display text-3xl font-extrabold text-white sm:text-4xl"
            >
              {project.title}
            </h3>
            <p className="mt-2 text-base font-medium text-[#d8c49c]">{project.tagline}</p>

            <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-300">
              <p>{project.description}</p>

              {/* Key features */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-stone-300">
                  <Layers className="h-4 w-4" />
                  Key Features
                </div>
                <ul className="mt-3 space-y-2">
                  {project.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-slate-300">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#c6a87c]" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Flagship deep-dive (WebAddicted AI only) */}
              {project.flagshipDetails && (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-[#c6a87c]/20 bg-[#c6a87c]/[0.04] p-4">
                      <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#d8c49c]">
                        <Sparkles className="h-4 w-4" />
                        AI Job Finder
                      </div>
                      <ul className="mt-3 space-y-2">
                        {project.flagshipDetails.jobFinderFeatures.map((f) => (
                          <li key={f} className="flex items-start gap-2.5">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#c6a87c]" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-2xl border border-stone-400/20 bg-stone-400/[0.04] p-4">
                      <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-stone-300">
                        <Layers className="h-4 w-4" />
                        AI Resume Analyzer
                      </div>
                      <ul className="mt-3 space-y-2">
                        {project.flagshipDetails.resumeAnalyzerFeatures.map((f) => (
                          <li key={f} className="flex items-start gap-2.5">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-stone-400" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-stone-300">
                      <Cpu className="h-4 w-4" />
                      Subscription System — Free vs Premium
                    </div>
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {project.flagshipDetails.plans.map((plan) => (
                        <div
                          key={plan.id}
                          className={
                            plan.id === 'premium'
                              ? 'rounded-xl border border-stone-400/30 bg-stone-400/[0.06] p-4'
                              : 'rounded-xl border border-white/10 bg-black/20 p-4'
                          }
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-base font-bold text-white">
                              {plan.name}
                            </span>
                            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                              {plan.badge}
                            </span>
                          </div>
                          <p className="mt-1 font-mono text-[11px] text-[#d8c49c]">
                            {plan.deliveryChannel}
                          </p>
                          <ul className="mt-3 space-y-1.5">
                            {plan.highlights.map((h) => (
                              <li key={h} className="flex items-start gap-2 text-xs text-slate-300">
                                <Check
                                  className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                                    plan.id === 'premium' ? 'text-stone-400' : 'text-[#c6a87c]'
                                  }`}
                                />
                                <span>{h}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Extra screenshots (e.g. login/sign-up auth screens) — below the details */}
            {project.gallery && project.gallery.length > 0 && (
              <div className="mt-6">
                <h4 className="font-mono text-xs uppercase tracking-wider text-stone-400">
                  Login / sign-up screens
                </h4>
                <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {project.gallery.map((shot) => (
                    <figure key={shot.src}>
                      <img
                        src={shot.src}
                        alt={shot.caption}
                        loading="lazy"
                        className="w-full rounded-xl border border-white/10"
                      />
                      <figcaption className="mt-1.5 text-xs text-stone-500">
                        {shot.caption}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-2">
              {project.tools.map((tool) => (
                <span
                  key={tool}
                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-1 font-mono text-xs text-slate-200"
                >
                  {tool}
                </span>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
              <a
                href={PROFILE.socials[0].href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-white transition hover:border-[#c6a87c]/50 hover:text-[#d8c49c]"
              >
                <Code2 className="h-4 w-4" />
                GitHub — @rahulvaishnav4
              </a>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-2 rounded-full bg-stone-100 px-5 py-2.5 text-sm font-medium text-stone-950 hover:bg-white transition hover:opacity-90"
              >
                Continue Exploring
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
