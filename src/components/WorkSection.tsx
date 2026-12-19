import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Code2, ImagePlus } from 'lucide-react'
import { PROJECTS, type ProjectItem } from '../data/portfolio'

interface WorkSectionProps {
  onSelectProject: (project: ProjectItem) => void
}

// Display projects in their numbered order (01, 02, …) — new projects slot in by number.
const ORDERED_PROJECTS = [...PROJECTS].sort((a, b) => a.number.localeCompare(b.number))

function projectInitials(title: string) {
  return title
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('')
}

/**
 * Project visual slot (fixed 16:9, kept small and centered).
 * To use a real screenshot: save it in public/projects/ and set `imageSrc`
 * on the project in src/data/portfolio.ts.
 */
function ProjectImage({ project }: { project: ProjectItem }) {
  if (project.imageSrc) {
    return (
      <div className="flex aspect-[2/1] w-full items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-[#0d0d0f]">
        <img
          src={project.imageSrc}
          alt={`${project.title} screenshot`}
          loading="lazy"
          className="h-full w-full object-contain"
        />
      </div>
    )
  }

  return (
    <div className="flex aspect-[2/1] w-full flex-col items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#171719] text-center">
      <ImagePlus className="h-5 w-5 text-stone-500" />
      <span className="text-sm font-medium tracking-wide text-stone-400">
        {projectInitials(project.title)} — {project.title}
      </span>
      <span className="text-xs text-stone-600">public/projects/{project.id}.jpg</span>
    </div>
  )
}

export function WorkSection({ onSelectProject }: WorkSectionProps) {
  const [selectedId, setSelectedId] = useState(() => ORDERED_PROJECTS[0].id)
  const selected =
    ORDERED_PROJECTS.find((p) => p.id === selectedId) ?? ORDERED_PROJECTS[0]

  return (
    <section id="work" className="relative z-10 scroll-mt-16 px-6 py-16 sm:px-10 sm:py-24 lg:px-16">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-3xl font-semibold tracking-tight text-stone-100 sm:text-4xl">
          Projects
        </h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-stone-400">
          Five things I&apos;ve built. Select one to preview it — full details are in the popup.
        </p>

        {/* Equal halves at the same height — sidebar left, detail right */}
        <div className="mt-10 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
          {/* Sidebar — simple project list */}
          <nav
            aria-label="Project list"
            className="flex h-full gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
          >
            {ORDERED_PROJECTS.map((project) => {
              const isActive = project.id === selected.id
              return (
                <button
                  key={project.id}
                  type="button"
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => setSelectedId(project.id)}
                  className={`flex w-52 shrink-0 items-center justify-between gap-3 rounded-xl px-4 py-4 text-left transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c6a87c]/70 lg:w-auto lg:flex-1 ${
                    isActive ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <span className="min-w-0">
                    <span
                      className={`block text-xs ${isActive ? 'text-[#c6a87c]' : 'text-stone-500'}`}
                    >
                      {project.number}
                    </span>
                    <span
                      className={`mt-1 block truncate text-base font-medium ${
                        isActive ? 'text-stone-50' : 'text-stone-300'
                      }`}
                    >
                      {project.title}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-stone-500">
                      {project.category}
                    </span>
                  </span>

                  {project.isFlagship && (
                    <span className="shrink-0 rounded-full border border-[#c6a87c]/50 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-[#c6a87c]">
                      Flagship
                    </span>
                  )}
                </button>
              )
            })}
          </nav>

          {/* Selected project — title, one line, tools, button. Nothing more. */}
          <div className="h-full">
            <AnimatePresence mode="wait">
              <motion.article
                key={selected.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="flex h-full flex-col rounded-2xl border border-white/10 bg-[#111113] p-5 sm:p-6 transition-colors duration-300 hover:border-white/20"
              >
                <div className="mx-auto w-full max-w-md">
                  <ProjectImage project={selected} />
                </div>

                <div className="mt-5">
                  <h3 className="text-xl font-semibold tracking-tight text-stone-50 sm:text-2xl">
                    <span className="mr-2 font-normal text-stone-500">{selected.number}</span>
                    {selected.title}
                  </h3>
                  <p className="mt-1 text-xs text-stone-500">
                    {selected.category}
                    {selected.role ? ` · ${selected.role}` : ''}
                    {selected.isFlagship ? ' · Flagship project' : ''}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-stone-400">
                    {selected.tagline}
                  </p>
                </div>

                <div className="flex-1" aria-hidden="true" />

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                  <div className="flex flex-wrap gap-1.5">
                    {selected.tools.slice(0, 6).map((tool) => (
                      <span
                        key={tool}
                        className="rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-stone-400"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {selected.repoUrl && (
                      <a
                        href={selected.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`View ${selected.title} on GitHub`}
                        title="View on GitHub"
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-stone-300 transition-colors hover:border-[#c6a87c]/60 hover:text-stone-50"
                      >
                        <Code2 className="h-[18px] w-[18px]" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => onSelectProject(selected)}
                      className="group inline-flex shrink-0 items-center gap-1.5 rounded-full bg-stone-100 px-4 py-2 text-sm font-medium text-stone-950 transition-colors hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c6a87c]"
                    >
                      Details
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
