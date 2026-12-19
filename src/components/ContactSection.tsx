import { useEffect, useRef, useState, type ComponentType, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Check, Loader2, Mail, Phone, Send } from 'lucide-react'
import { PROFILE } from '../data/portfolio'
import { sectionRefs } from '../hooks/useScrollMetrics'

type IconProps = { className?: string }

/* Brand icons (stroke style, matching Lucide) — Lucide no longer ships brand icons. */
function GithubIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
    </svg>
  )
}

function InstagramIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  )
}

function FacebookIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  )
}

export function ContactSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const [submitted, setSubmitted] = useState(false)
  const [sending, setSending] = useState(false)
  const [fallbackHref, setFallbackHref] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string
    email?: string
    message?: string
  }>({})
  const [honeypot, setHoneypot] = useState('')
  const [formData, setFormData] = useState({ name: '', email: '', message: '' })
  // Synchronous lock so a fast double-click can't submit twice before re-render
  const submittingRef = useRef(false)

  useEffect(() => {
    sectionRefs.contact = sectionRef.current
    return () => {
      sectionRefs.contact = null
    }
  }, [])

  // Deliver straight to the inbox via FormSubmit (works on a static site —
  // no backend or API key needed). First submission triggers a one-time
  // activation email to PROFILE.email that the owner must click once.
  // If the request fails, fall back to opening the visitor's mail app.
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (submittingRef.current) return

    // Spam protection: bots fill the hidden honeypot field — silently
    // pretend success and send nothing.
    if (honeypot.trim()) {
      setSubmitted(true)
      return
    }

    const name = formData.name.trim()
    const visitorEmail = formData.email.trim()
    const message = formData.message.trim()

    // Validation (native bubbles are off via noValidate; messages render inline)
    const errors: { name?: string; email?: string; message?: string } = {}
    if (name.length < 2) errors.name = 'Please enter your name.'
    if (visitorEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(visitorEmail)) {
      errors.email = 'Please enter a valid email address, or leave this blank.'
    }
    if (message.length < 3) {
      errors.message = message ? 'Please write a little more.' : 'Please enter a message.'
    }
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) {
      const firstInvalid = errors.name
        ? 'contact-name'
        : errors.email
          ? 'contact-email'
          : 'contact-message'
      document.getElementById(firstInvalid)?.focus()
      return
    }

    const subject = `Portfolio inquiry from ${name}`
    const bodyText = `${message}\n\n— ${name}${visitorEmail ? ` (${visitorEmail})` : ''}`
    const mailtoHref = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`

    submittingRef.current = true
    setSending(true)
    setFallbackHref(null)
    setSubmitError(null)
    const controller = new AbortController()
    const timeoutId = window.setTimeout(() => controller.abort(), 15000)
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${PROFILE.email}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          name,
          // Only send a reply-to when the visitor actually gave an email —
          // no placeholder/fake addresses.
          ...(visitorEmail ? { email: visitorEmail } : {}),
          message,
          _subject: subject,
          _template: 'table',
          _honey: honeypot,
        }),
      })
      const data = (await res.json().catch(() => null)) as
        | { success?: unknown; message?: unknown }
        | null
      if (!res.ok) {
        throw new Error('request-failed')
      }
      if (data && 'success' in data && String(data.success) !== 'true') {
        // Until the one-time activation link (emailed to the owner) is
        // clicked, FormSubmit replies success:false asking for activation.
        if (typeof data.message === 'string' && /activat/i.test(data.message)) {
          setSubmitError(
            "One-time activation needed: an “Activate Form” email was sent to the site owner's inbox. After clicking the link in it, press Send again and your message will arrive directly.",
          )
          setFallbackHref(mailtoHref)
          return
        }
        throw new Error('rejected')
      }
      setSubmitted(true)
    } catch (err) {
      const isTimeout = (err as { name?: string } | null)?.name === 'AbortError'
      setSubmitError(
        isTimeout
          ? "This is taking too long — check your connection and try again."
          : "Couldn't send automatically. Check your connection and try again.",
      )
      setFallbackHref(mailtoHref)
    } finally {
      window.clearTimeout(timeoutId)
      submittingRef.current = false
      setSending(false)
    }
  }

  // Name-only buttons — no addresses/handles shown.
  // Email opens the mail app with the To field filled in;
  // Contact opens the phone dialer with the number ready to call.
  const contactButtons: {
    label: string
    href: string
    icon: ComponentType<IconProps>
    iconColor: string
  }[] = [
    { label: 'Email', href: `mailto:${PROFILE.email}`, icon: Mail, iconColor: '#d8c49c' },
    { label: 'Contact', href: PROFILE.phoneHref, icon: Phone, iconColor: '#6ee7b7' },
    { label: 'GitHub', href: PROFILE.socials[0].href, icon: GithubIcon, iconColor: '#e7e5e4' },
    { label: 'Instagram', href: PROFILE.instagramUrl, icon: InstagramIcon, iconColor: '#f9a8d4' },
    { label: 'Facebook', href: PROFILE.facebookUrl, icon: FacebookIcon, iconColor: '#7dd3fc' },
  ]

  return (
    <footer
      ref={sectionRef}
      id="contact"
      className="relative z-10 flex min-h-0 scroll-mt-24 flex-col justify-between px-6 pt-24 pb-10 sm:px-10 sm:pt-32 lg:min-h-[95vh] lg:px-16"
    >
      <div className="mx-auto my-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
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
          <h2 className="mt-4 font-display text-[2rem] font-extrabold uppercase leading-[1.05] tracking-tight text-white sm:text-5xl sm:leading-[0.95] lg:text-6xl">
            Let&apos;s Build
            <span className="block text-gradient-cyber">Something Iconic</span>
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
            Have a full stack product, an AI-powered idea, or an interactive web experience
            you want to ship? Reach out — I&apos;d love to hear about it.
          </p>

          {/* Name-only contact buttons */}
          <div className="mt-6 flex max-w-xl flex-col gap-2.5 sm:mt-8 sm:flex-row sm:flex-wrap">
            {contactButtons.map((button, idx) => {
              const Icon = button.icon
              const isExternal = button.href.startsWith('http')
              return (
                <motion.a
                  key={button.label}
                  href={button.href}
                  aria-label={`${button.label} Rahul Vaishnav`}
                  {...(isExternal ? { target: '_blank', rel: 'noreferrer' } : {})}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                  whileHover={{ y: -3 }}
                  className="contact-btn group relative inline-flex h-12 w-full items-center justify-center gap-2.5 overflow-hidden rounded-xl border px-5 text-[15px] font-semibold focus-visible:ring-2 focus-visible:ring-[#c6a87c]/70 focus-visible:outline-none sm:w-auto sm:justify-start"
                >
                  {/* Top-border line that sweeps in on hover */}
                  <span
                    aria-hidden="true"
                    className="about-stat-line absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 transition-transform duration-500 ease-out group-hover:scale-x-100"
                  />
                  <span className="flex shrink-0" style={{ color: button.iconColor }}>
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  {button.label}
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-stone-500 opacity-70 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#d8c49c] group-hover:opacity-100" />
                </motion.a>
              )
            })}
          </div>
        </motion.div>

        {/* Right Interactive Glass Contact Form (delivers straight to the inbox) */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, delay: 0.12 }}
          className="lg:col-span-6"
        >
          <div className="rounded-3xl border border-white/12 bg-[#0b0a15]/85 p-6 backdrop-blur-xl transition-colors duration-300 hover:border-white/20 sm:bg-[#0b0a15]/82 sm:p-8">
            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center py-12 text-center"
              >
                <motion.div
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 280, damping: 16, delay: 0.05 }}
                  className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-400 ring-1 ring-emerald-400/40"
                >
                  <Check className="h-7 w-7" />
                </motion.div>
                <motion.h3
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.15 }}
                  className="mt-5 font-display text-2xl font-bold text-white"
                >
                  Message Sent
                </motion.h3>
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.25 }}
                  className="mt-2 max-w-sm text-sm text-slate-400"
                >
                  Thanks, {formData.name.trim() || 'there'}. Your message has been sent
                  straight to my inbox — I&apos;ll get back to you soon.
                </motion.p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false)
                    setFallbackHref(null)
                    setSubmitError(null)
                    setFieldErrors({})
                    setHoneypot('')
                    setFormData({ name: '', email: '', message: '' })
                  }}
                  className="mt-6 rounded-full border border-white/15 px-5 py-2 font-mono text-xs uppercase tracking-wider text-[#d8c49c] transition hover:border-[#c6a87c]/50"
                >
                  Write Another Message
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="relative space-y-4">
                {/* Honeypot: hidden from people, filled by spam bots */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-[9999px] left-0 h-px w-px overflow-hidden"
                >
                  <label>
                    Leave this field empty
                    <input
                      type="text"
                      name="_honey"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="block font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => {
                        setFormData((p) => ({ ...p, name: e.target.value }))
                        if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }))
                      }}
                      placeholder="Your name"
                      aria-invalid={fieldErrors.name ? true : undefined}
                      aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
                      className={`mt-1.5 w-full rounded-xl border bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#c6a87c]/60 focus:outline-none ${
                        fieldErrors.name ? 'border-red-400/70' : 'border-white/10'
                      }`}
                    />
                    {fieldErrors.name && (
                      <p id="contact-name-error" role="alert" className="mt-1.5 text-xs text-red-400">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      Email (optional)
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => {
                        setFormData((p) => ({ ...p, email: e.target.value }))
                        if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }))
                      }}
                      placeholder="you@example.com"
                      aria-invalid={fieldErrors.email ? true : undefined}
                      aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                      className={`mt-1.5 w-full rounded-xl border bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#c6a87c]/60 focus:outline-none ${
                        fieldErrors.email ? 'border-red-400/70' : 'border-white/10'
                      }`}
                    />
                    {fieldErrors.email && (
                      <p id="contact-email-error" role="alert" className="mt-1.5 text-xs text-red-400">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={formData.message}
                    onChange={(e) => {
                      setFormData((p) => ({ ...p, message: e.target.value }))
                      if (fieldErrors.message) setFieldErrors((p) => ({ ...p, message: undefined }))
                    }}
                    placeholder="Tell me about the project or opportunity you have in mind..."
                    aria-invalid={fieldErrors.message ? true : undefined}
                    aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
                    className={`mt-1.5 w-full resize-none rounded-xl border bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#c6a87c]/60 focus:outline-none ${
                      fieldErrors.message ? 'border-red-400/70' : 'border-white/10'
                    }`}
                  />
                  {fieldErrors.message && (
                    <p id="contact-message-error" role="alert" className="mt-1.5 text-xs text-red-400">
                      {fieldErrors.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  aria-busy={sending}
                  className="group flex w-full items-center justify-center gap-2 rounded-xl bg-stone-100 px-6 py-3.5 text-sm font-medium text-stone-950 transition hover:bg-white hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {sending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Sending…</span>
                    </>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <Send className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </>
                  )}
                </button>
                {fallbackHref ? (
                  <p role="alert" className="text-center text-xs leading-relaxed text-red-300">
                    {submitError}{' '}
                    <a
                      href={fallbackHref}
                      className="font-medium underline underline-offset-2 hover:text-red-200"
                    >
                      Open your email app instead
                    </a>
                  </p>
                ) : (
                  <p className="text-center font-mono text-[11px] text-slate-500">
                    Sends directly to my inbox — no account needed.
                  </p>
                )}
              </form>
            )}
          </div>
        </motion.div>
      </div>

      {/* Bottom Footer Bar */}
      <div className="mx-auto mt-10 flex w-full max-w-7xl flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:mt-16 sm:flex-row">
        <p>
          Designed &amp; Engineered by{' '}
          <span className="text-slate-300">{PROFILE.firstName} {PROFILE.lastName}</span>
        </p>
        <p className="font-mono text-[11px]">
          {new Date().getFullYear()} • Built with Three.js, React Three Fiber, GSAP &amp; Framer Motion
        </p>
      </div>
    </footer>
  )
}
