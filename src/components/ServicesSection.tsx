import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Cpu, Layers } from 'lucide-react'
import { SERVICES, type ServiceItem } from '../data/portfolio'
import { scrollSceneState, type ServiceMonitorTheme } from '../hooks/useScrollMetrics'

export function ServicesSection() {
  const [expandedId, setExpandedId] = useState<'frontend' | 'backend'>('frontend')
  const [activeTheme, setActiveTheme] = useState<ServiceMonitorTheme>('frontend')

  const handleSelect = (id: ServiceItem['id']) => {
    setExpandedId(id)
    setActiveTheme(id)
    scrollSceneState.monitorTheme = id
  }

  const handleHover = (theme: ServiceMonitorTheme) => {
    setActiveTheme(theme)
    scrollSceneState.monitorTheme = theme
  }

  return (
    <section
      id="services"
      className="relative z-10 flex min-h-0 items-center px-6 py-16 sm:px-10 lg:min-h-[125vh] lg:px-16 lg:py-24"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
        {/* Left side: Editorial "WHAT I DO" aligned around 3D Workstation */}
        <div className="flex flex-col justify-end lg:col-span-6 lg:min-h-[540px]">
          <div className="h-60 sm:h-72 lg:h-80" aria-hidden="true" />
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.65 }}
            className="mt-4"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0b0a15]/75 px-3.5 py-1.5 backdrop-blur-md">
              <span
                className={`h-2 w-2 rounded-full ${
                  activeTheme === 'backend' ? 'bg-[#b07a5f]' : 'bg-[#7d9dbd]'
                }`}
              />
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-300">
                Workstation Mode: {activeTheme.toUpperCase()}
              </span>
            </div>

            <h2 className="mt-4 font-display text-5xl font-extrabold uppercase leading-[0.9] tracking-tight text-white sm:text-6xl lg:text-7xl">
              WHAT
              <span className="block text-gradient-cyber">I DO</span>
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
              Hover or toggle a discipline to switch the live 3D workstation monitor &amp; explore the stack.
            </p>
          </motion.div>
        </div>

        {/* Right side: Interactive Dashed Futuristic Cards */}
        <div className="space-y-5 lg:col-span-6">
          {SERVICES.map((service) => {
            const isExpanded = expandedId === service.id
            const Icon = service.id === 'frontend' ? Layers : Cpu

            return (
              <motion.div
                key={service.id}
                layout
                onMouseEnter={() => handleHover(service.id)}
                onClick={() => handleSelect(service.id)}
                data-interactive="true"
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.55 }}
                className={`cyber-dashed-card group relative cursor-pointer overflow-hidden rounded-2xl bg-[#0a0914]/82 p-6 backdrop-blur-xl transition-colors duration-300 ${
                  isExpanded
                    ? 'ring-1 ring-[#c6a87c]/35 shadow-[0_20px_50px_rgba(6,182,212,0.12)]'
                    : 'hover:bg-[#100e1f]/88'
                }`}
              >
                {/* Ambient gradient glow on hover/active */}
                <div
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${service.glowClass} opacity-0 transition-opacity duration-300 ${
                    isExpanded ? 'opacity-100' : 'group-hover:opacity-70'
                  }`}
                />

                <div className="relative z-10">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div
                        className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5"
                        style={{ color: service.accentColor }}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-slate-400">
                          {service.index} // {service.subtitle}
                        </span>
                        <h3 className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
                          {service.title}
                        </h3>
                      </div>
                    </div>

                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-300 ${
                        isExpanded ? 'rotate-180 text-[#d8c49c]' : ''
                      }`}
                    />
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-slate-300">
                    {service.description}
                  </p>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <ul className="mt-4 space-y-2 border-t border-white/10 pt-4">
                          {service.highlights.map((item) => (
                            <li key={item} className="flex items-center gap-2.5 text-xs text-slate-300 sm:text-sm">
                              <span
                                className="h-1.5 w-1.5 shrink-0 rounded-full"
                                style={{ backgroundColor: service.accentColor }}
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-5 flex flex-wrap gap-2">
                          {service.tools.map((tool) => (
                            <span
                              key={tool}
                              className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-slate-200"
                            >
                              {tool}
                            </span>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
