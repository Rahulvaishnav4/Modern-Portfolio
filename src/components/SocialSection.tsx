import { useEffect, useRef, type CSSProperties } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, BadgeCheck, Mail, Send } from 'lucide-react'
import { PROFILE, SOCIAL_CHANNELS, type SocialChannel } from '../data/portfolio'

gsap.registerPlugin(ScrollTrigger)

type IconProps = { className?: string }

/* Brand icons (stroke style, matching Lucide) — same as ContactSection,
   since Lucide no longer ships brand icons. Telegram uses Lucide's Send. */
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

const CHANNEL_ICONS: Record<SocialChannel['id'], (props: IconProps) => React.ReactNode> = {
  instagram: InstagramIcon,
  facebook: FacebookIcon,
  telegram: ({ className }) => <Send className={className} aria-hidden="true" />,
}

function formatCount(value: number, format: SocialChannel['countFormat']) {
  return format === 'k'
    ? `${Math.round(value)}K`
    : Math.round(value).toLocaleString('en-IN')
}

/**
 * Community section (shared WA identity across the three profiles).
 * Framer Motion handles the card entrances / hover lift;
 * GSAP (separate elements only, so the two never fight over transforms)
 * draws the divider line and counts the follower numbers up on scroll.
 * Card colours come from the `.social-*` CSS variables in index.css so
 * both dark and light themes stay readable at every width.
 */
export function SocialSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const lineFillRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      // GSAP: brass divider draws itself as the section arrives (scrubbed)
      if (lineFillRef.current) {
        gsap.fromTo(
          lineFillRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 85%',
              end: 'top 40%',
              scrub: 0.4,
            },
          },
        )
      }

      // GSAP: follower counts tick up once when they scroll into view.
      // Final values are already rendered in the JSX, so reduced-motion /
      // no-JS still shows the real numbers.
      sectionRef.current?.querySelectorAll<HTMLElement>('.social-count').forEach((el) => {
        const target = Number(el.dataset.count ?? 0)
        const format = (el.dataset.format ?? 'k') as SocialChannel['countFormat']
        const counter = { value: 0 }
        gsap.to(counter, {
          value: target,
          duration: 1.5,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          onUpdate: () => {
            el.textContent = formatCount(counter.value, format)
          },
        })
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="community"
      aria-labelledby="community-heading"
      className="social-section relative z-10 scroll-mt-16 px-5 pt-8 pb-14 sm:px-10 sm:pt-10 sm:pb-20 lg:px-16"
    >
      <div className="mx-auto max-w-5xl">
        {/* Divider — GSAP-scrubbed brass fill over the base track */}
        <div aria-hidden="true" className="social-divider-track relative h-px">
          <div
            ref={lineFillRef}
            className="absolute inset-0 origin-left bg-[#c6a87c]"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>

        {/* Heading — same compact treatment as Experience (Framer entrance) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mt-7 sm:mt-10"
        >
          <p className="text-sm font-medium text-[#c6a87c]">Community</p>
          <h2
            id="community-heading"
            className="social-title mt-2 text-[1.7rem] leading-tight font-semibold tracking-tight sm:text-4xl"
          >
            Join the WA family
          </h2>
          <p className="social-muted-text mt-2.5 max-w-xl text-sm leading-relaxed sm:mt-3">
            Beginner-friendly coding reels, projects and resources — find me wherever
            you scroll.
          </p>
        </motion.div>

        {/* Profile cards — stacked rows on phones, 3-up on md+ */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:mt-8 sm:gap-4 lg:grid-cols-3">
          {SOCIAL_CHANNELS.map((channel, idx) => {
            const Icon = CHANNEL_ICONS[channel.id]

            return (
              <motion.a
                key={channel.id}
                href={channel.href}
                target="_blank"
                rel="noreferrer"
                aria-label={`${channel.cta} on ${channel.platform}: ${channel.title}`}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ duration: 0.55, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                whileHover={reduceMotion ? undefined : { y: -4 }}
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                style={
                  {
                    '--social-accent-text': channel.accentText,
                    '--social-accent-text-light': channel.accentTextLight,
                  } as CSSProperties
                }
                className="social-card group relative flex flex-col overflow-hidden rounded-2xl border p-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c6a87c] sm:p-5"
              >
                {/* Brand top bar — Framer draws it in after the card lands */}
                <motion.span
                  aria-hidden="true"
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{ duration: 0.6, delay: 0.3 + idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute top-0 right-0 left-0 h-[2px] origin-left"
                  style={{ background: channel.accent }}
                />

                {/* Profile header: avatar beside name + stats (compact on phones) */}
                <div className="flex items-start gap-3.5">
                  <div className="relative shrink-0">
                    <div
                      className="rounded-full p-[2px]"
                      style={{ background: channel.accent }}
                    >
                      <div className="social-avatar flex h-11 w-11 items-center justify-center rounded-full sm:h-12 sm:w-12">
                        <span
                          className="text-sm font-semibold tracking-tight sm:text-[15px]"
                          style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                          aria-hidden="true"
                        >
                          WA
                        </span>
                      </div>
                    </div>
                    <span
                      className="social-chip-ring absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full border-2"
                      style={{ background: channel.accent, color: '#ffffff' }}
                      aria-hidden="true"
                    >
                      <Icon className="h-3 w-3" />
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h3 className="social-title truncate text-[15px] font-semibold sm:text-base">
                        {channel.title}
                      </h3>
                      {channel.verified && (
                        <>
                          <BadgeCheck
                            className="h-4 w-4 shrink-0"
                            style={{ color: channel.badgeColor }}
                            aria-hidden="true"
                          />
                          <span className="sr-only">(verified)</span>
                        </>
                      )}
                    </div>
                    <p className="social-faint-text mt-0.5 truncate text-xs">
                      {channel.subtitle}
                    </p>
                    <p className="mt-1.5 flex items-baseline gap-1.5 whitespace-nowrap">
                      <span
                        className="social-count social-title text-xl font-semibold tracking-tight"
                        data-count={channel.count}
                        data-format={channel.countFormat}
                      >
                        {formatCount(channel.count, channel.countFormat)}
                      </span>
                      <span className="social-muted-text text-xs">{channel.countLabel}</span>
                    </p>
                    <p className="social-muted-text mt-0.5 truncate text-xs">
                      {channel.detail}
                    </p>
                  </div>

                  <ArrowUpRight
                    className="social-arrow mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                </div>

                <p className="social-muted-text mt-4 mb-4 line-clamp-2 text-[13px] leading-snug lg:flex-1">
                  {channel.bio}
                </p>

                <div className="social-footer mt-auto flex items-center pt-3.5">
                  <span className="social-cta inline-flex items-center gap-1.5 text-xs font-semibold">
                    {channel.cta}
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </motion.a>
            )
          })}
        </div>

        {/* Collab line */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.5, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-2 text-xs sm:mt-6"
        >
          <span className="social-faint-text">Promotions &amp; collaborations</span>
          <a
            href={`mailto:${PROFILE.collabEmail}`}
            className="social-collab-chip inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c6a87c]"
          >
            <Mail className="h-3.5 w-3.5 text-[#c6a87c]" aria-hidden="true" />
            {PROFILE.collabEmail}
          </a>
        </motion.p>
      </div>
    </section>
  )
}
