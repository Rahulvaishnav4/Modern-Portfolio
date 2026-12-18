import { useEffect, useRef, useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowUpRight,
  Briefcase,
  Check,
  Code2,
  Copy,
  Mail,
  Phone,
  Send,
} from 'lucide-react'
import { PROFILE } from '../data/portfolio'
import { sectionRefs } from '../hooks/useScrollMetrics'

export function ContactSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const [copied, setCopied] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [formData, setFormData] = useState({ name: '', email: '', message: '' })

  useEffect(() => {
    sectionRefs.contact = sectionRef.current
    return () => {
      sectionRefs.contact = null
    }
  }, [])

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  // No backend on this static portfolio — compose a real email instead of faking a submission.
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!formData.name.trim() || !formData.message.trim()) return
    const subject = encodeURIComponent(`Portfolio inquiry from ${formData.name.trim()}`)
    const body = encodeURIComponent(
      `${formData.message.trim()}\n\n— ${formData.name.trim()}${formData.email.trim() ? ` (${formData.email.trim()})` : ''}`,
    )
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`
    setSubmitted(true)
  }

  const contactCards = [
    {
      label: 'Email',
      value: PROFILE.email,
      href: `mailto:${PROFILE.email}`,
      icon: Mail,
      accentClass:
        'border-[#c6a87c]/25 bg-[#c6a87c]/10 text-[#d8c49c] group-hover:border-[#c6a87c]/60',
    },
    {
      label: 'Phone',
      value: PROFILE.phone,
      href: PROFILE.phoneHref,
      icon: Phone,
      accentClass:
        'border-emerald-400/25 bg-emerald-400/10 text-emerald-300 group-hover:border-emerald-400/60',
    },
    {
      label: 'GitHub',
      value: '@rahulvaishnav4',
      href: 'https://github.com/rahulvaishnav4',
      icon: Code2,
      accentClass:
        'border-stone-400/25 bg-stone-400/10 text-stone-300 group-hover:border-stone-400/60',
    },
    {
      label: 'LinkedIn',
      value: '/in/rahulvaishnav78',
      href: 'https://linkedin.com/in/rahulvaishnav78',
      icon: Briefcase,
      accentClass:
        'border-stone-400/25 bg-stone-400/10 text-stone-300 group-hover:border-stone-400/60',
    },
  ]

  return (
    <footer
      ref={sectionRef}
      id="contact"
      className="relative z-10 flex min-h-[95vh] flex-col justify-between px-6 pt-32 pb-10 sm:px-10 lg:px-16"
    >
      <div className="mx-auto my-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
        {/* Left Futuristic Contact CTA */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="lg:col-span-6"
        >
          <span className="font-mono text-xs uppercase tracking-[0.28em] text-[#c6a87c]">
            07 // Initiate Contact
          </span>
          <h2 className="mt-4 font-display text-4xl font-extrabold uppercase leading-[0.95] tracking-tight text-white sm:text-5xl lg:text-6xl">
            Let&apos;s Build
            <span className="block text-gradient-cyber">Something Iconic</span>
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
            Have a full stack product, an AI-powered idea, or an interactive web experience
            you want to ship? Reach out — I&apos;d love to hear about it.
          </p>

          {/* Interactive contact cards with subtle 3D hover */}
          <div
            className="mt-8 grid max-w-lg grid-cols-1 gap-3 sm:grid-cols-2"
            style={{ perspective: 900 }}
          >
            {contactCards.map((card, idx) => {
              const Icon = card.icon
              const isExternal = card.href.startsWith('http')
              return (
                <motion.a
                  key={card.label}
                  href={card.href}
                  {...(isExternal
                    ? { target: '_blank', rel: 'noreferrer' }
                    : {})}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.5, delay: idx * 0.07 }}
                  className="group flex items-center gap-3.5 rounded-2xl border border-white/12 bg-[#0b0a15]/80 px-4 py-4 backdrop-blur-xl transition-colors hover:border-[#c6a87c]/50"
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${card.accentClass}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-mono text-[10px] uppercase tracking-widest text-slate-400">
                      {card.label}
                    </span>
                    <span className="block truncate text-sm font-medium text-white">
                      {card.value}
                    </span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#d8c49c]" />
                </motion.a>
              )
            })}
          </div>

          {/* Copy-email quick action */}
          <button
            type="button"
            onClick={handleCopyEmail}
            className="group mt-3 inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#0b0a15]/75 px-4 py-2 font-mono text-xs text-slate-300 backdrop-blur-md transition hover:border-[#c6a87c]/50 hover:text-white"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-slate-400" />
            )}
            {copied ? 'Email copied to clipboard' : 'Copy email address'}
          </button>
        </motion.div>

        {/* Right Interactive Glass Contact Form (opens visitor's mail app) */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, delay: 0.12 }}
          className="lg:col-span-6"
        >
          <div className="rounded-3xl border border-white/12 bg-[#0b0a15]/82 p-6 backdrop-blur-xl transition-colors duration-300 hover:border-white/20 sm:p-8">
            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center py-12 text-center"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-400 ring-1 ring-emerald-400/40">
                  <Check className="h-7 w-7" />
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold text-white">
                  Opening Your Email App
                </h3>
                <p className="mt-2 max-w-sm text-sm text-slate-400">
                  Thanks, {formData.name}. Your mail app should have opened with a message
                  addressed to {PROFILE.email} — just hit send and I&apos;ll get back to you.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false)
                    setFormData({ name: '', email: '', message: '' })
                  }}
                  className="mt-6 rounded-full border border-white/15 px-5 py-2 font-mono text-xs uppercase tracking-wider text-[#d8c49c] transition hover:border-[#c6a87c]/50"
                >
                  Write Another Message
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="block font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Your name"
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#c6a87c]/60 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      Email (optional)
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                      placeholder="you@example.com"
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#c6a87c]/60 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData((p) => ({ ...p, message: e.target.value }))}
                    placeholder="Tell me about the project or opportunity you have in mind..."
                    className="mt-1.5 w-full resize-none rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#c6a87c]/60 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="group flex w-full items-center justify-center gap-2 rounded-xl bg-stone-100 px-6 py-3.5 text-sm font-medium text-stone-950 hover:bg-white transition hover:opacity-95"
                >
                  <span>Send via Email</span>
                  <Send className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
                <p className="text-center font-mono text-[11px] text-slate-500">
                  Opens your email app addressed to {PROFILE.email} — no account needed.
                </p>
              </form>
            )}
          </div>
        </motion.div>
      </div>

      {/* Bottom Footer Bar */}
      <div className="mx-auto mt-16 flex w-full max-w-7xl flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
        <p>
          Designed &amp; Engineered by{' '}
          <span className="text-slate-300">{PROFILE.firstName} {PROFILE.lastName}</span>
        </p>
        <p className="font-mono text-[11px]">
          Â© {new Date().getFullYear()} • Built with Three.js, React Three Fiber, GSAP &amp; Framer Motion
        </p>
      </div>
    </footer>
  )
}
