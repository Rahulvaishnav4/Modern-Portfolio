import {
  CERTIFICATIONS,
  EXPERIENCES,
  PROFILE,
  PROJECTS,
  SKILL_CATEGORIES,
} from '../data/portfolio'

export interface ProviderCfg {
  providerName: string
  baseUrl: string
  apiKey: string
  model: string
  streaming: boolean
}

export interface ProviderPreset {
  id: string
  name: string
  baseUrl: string
  defaultModel: string
}

export const PROVIDER_PRESETS: ProviderPreset[] = [
  { id: 'openrouter', name: 'OpenRouter', baseUrl: 'https://openrouter.ai/api/v1', defaultModel: 'openai/gpt-4o-mini' },
  { id: 'openai', name: 'OpenAI', baseUrl: 'https://api.openai.com/v1', defaultModel: 'gpt-4o-mini' },
  { id: 'groq', name: 'Groq', baseUrl: 'https://api.groq.com/groq/openai/v1', defaultModel: 'llama-3.3-70b-versatile' },
  { id: 'gemini', name: 'Google Gemini', baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai/', defaultModel: 'gemini-2.0-flash' },
  { id: 'ollama', name: 'Ollama (local)', baseUrl: 'http://localhost:11434/v1', defaultModel: 'llama3.1' },
  { id: 'custom', name: 'Custom endpoint', baseUrl: '', defaultModel: '' },
]

const SETTINGS_KEY = 'rv-assistant.settings'
const VICTUS_SETTINGS_KEY = 'victus.v1.settings'

function readJson(key: string): Record<string, unknown> | null {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Record<string, unknown>
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

function normalize(cfg: Record<string, unknown>): ProviderCfg | null {
  const baseUrl = typeof cfg.baseUrl === 'string' ? cfg.baseUrl.trim() : ''
  const model = typeof cfg.model === 'string' ? cfg.model.trim() : ''
  if (!baseUrl || !model) return null
  return {
    providerName: typeof cfg.providerName === 'string' && cfg.providerName ? cfg.providerName : 'Custom',
    baseUrl,
    apiKey: typeof cfg.apiKey === 'string' ? cfg.apiKey : '',
    model,
    streaming: cfg.streaming !== false,
  }
}

/**
 * Provider resolution, mirroring VICTUS:
 * 1) this widget's own saved settings, 2) VICTUS settings from the same browser,
 * 3) VITE_VICTUS_* env vars. Returns null = local mode.
 */
export function resolveInitialProvider(): ProviderCfg | null {
  if (typeof window === 'undefined') return null

  const own = readJson(SETTINGS_KEY)
  if (own) {
    const cfg = normalize(own)
    if (cfg) return cfg
  }

  const victus = readJson(VICTUS_SETTINGS_KEY)
  if (victus && victus.configured) {
    const cfg = normalize(victus)
    if (cfg) return cfg
  }

  const env = import.meta.env as Record<string, string | undefined>
  const envCfg = normalize({
    baseUrl: env.VITE_VICTUS_BASE_URL,
    model: env.VITE_VICTUS_MODEL,
    apiKey: env.VITE_VICTUS_API_KEY ?? '',
    providerName: env.VITE_VICTUS_PROVIDER_NAME,
    streaming: true,
  })
  return envCfg
}

export function saveProvider(cfg: ProviderCfg): void {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(cfg))
  } catch {
    // storage unavailable — provider applies for this visit only
  }
}

/** Auto-detect a local Ollama / LM Studio server (same as VICTUS). */
export async function detectLocalModel(): Promise<ProviderCfg | null> {
  try {
    const r = await fetch('http://localhost:11434/api/tags', {
      signal: AbortSignal.timeout(2000),
    })
    if (r.ok) {
      const j = (await r.json()) as { models?: { name: string }[] }
      const name = j?.models?.[0]?.name
      if (name) {
        return {
          providerName: 'Ollama (local)',
          baseUrl: 'http://localhost:11434/v1',
          apiKey: '',
          model: name,
          streaming: true,
        }
      }
    }
  } catch {
    // Ollama not running
  }
  try {
    const r = await fetch('http://localhost:1234/v1/models', {
      signal: AbortSignal.timeout(2000),
    })
    if (r.ok) {
      const j = (await r.json()) as { data?: { id: string }[] }
      const id = j?.data?.[0]?.id
      if (id) {
        return {
          providerName: 'LM Studio (local)',
          baseUrl: 'http://localhost:1234/v1',
          apiKey: '',
          model: id,
          streaming: true,
        }
      }
    }
  } catch {
    // LM Studio not running
  }
  return null
}

const orderedProjects = [...PROJECTS].sort((a, b) => a.number.localeCompare(b.number))

export function buildSystemPrompt(cfg: ProviderCfg | null): string {
  const skills = SKILL_CATEGORIES.map(
    (c) => `- ${c.title}: ${c.items.join(', ')}`,
  ).join('\n')
  const projects = orderedProjects
    .map(
      (p) =>
        `- ${p.number} ${p.title}${p.role ? ` (Role: ${p.role})` : ''} — ${p.tagline}\n  ${p.description}\n  Features: ${p.features.join('; ')}\n  Tech: ${p.tools.join(', ')}`,
    )
    .join('\n')
  const experience = EXPERIENCES.map(
    (e) =>
      `- ${e.period}: ${e.role} at ${e.company}, ${e.location}. ${e.summary} Highlights: ${e.achievements.join(' ')}`,
  ).join('\n')
  const certs = CERTIFICATIONS.map(
    (c) => `- ${c.title} — issued by ${c.issuer}. ${c.summary}`,
  ).join('\n')

  return [
    "You are VICTUS, the AI assistant embedded in Rahul Vaishnav's portfolio website. You answer two kinds of questions: (1) questions about Rahul and his portfolio — answer ONLY from the facts below; (2) general knowledge questions — answer normally and helpfully.",
    'Keep answers concise and friendly. Use short paragraphs or bullets when they help. Never invent facts about Rahul (no invented stats, dates, pricing, or metrics). If a personal detail is not listed below, say it is not mentioned in his portfolio rather than guessing.',
    cfg
      ? `Runtime: connected to ${cfg.providerName} · ${cfg.model}.`
      : 'Runtime: local mode.',
    `ABOUT RAHUL\nName: ${PROFILE.firstName} ${PROFILE.lastName}\nTitle: ${PROFILE.professionalTitle}\n${PROFILE.aboutParagraphs.join(' ')}`,
    `SKILLS\n${skills}`,
    `PROJECTS\n${projects}`,
    `EXPERIENCE\n${experience}`,
    `CERTIFICATIONS\n${certs}`,
    `CONTACT\nEmail: ${PROFILE.email}\nPhone: ${PROFILE.phone}\nGitHub: https://github.com/rahulvaishnav4\nLinkedIn: https://linkedin.com/in/rahulvaishnav78`,
    'If asked about education, mention only his professional training: MERN Stack at AU Skill Academy, Jaipur (certification), and his current internship learning. Do not add degree/college details that are not listed here.',
  ].join('\n\n')
}

/* ------------------------------- calculator ------------------------------- */
/* Safe recursive-descent evaluator — no eval(). (Ported from VICTUS engine.) */

export function evaluateExpression(exprRaw: string): number {
  const expr = exprRaw
    .replace(/[×*]/g, '*')
    .replace(/[÷]/g, '/')
    .replace(/[−-]/g, '-')
    .replace(/,/g, '')
    .replace(/\s+/g, '')
  if (!expr || !/^[0-9+\-*/().%^eE]+$/.test(expr)) {
    throw new Error('Expression contains unsupported characters.')
  }
  let pos = 0
  const peek = () => expr[pos]
  const eat = (c: string) => {
    if (expr[pos] === c) {
      pos++
      return true
    }
    return false
  }
  function parseExpr(): number {
    let v = parseTerm()
    while (peek() === '+' || peek() === '-') {
      const op = expr[pos++]
      const r = parseTerm()
      v = op === '+' ? v + r : v - r
    }
    return v
  }
  function parseTerm(): number {
    let v = parseFactor()
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = expr[pos++]
      const r = parseFactor()
      v = op === '*' ? v * r : op === '/' ? v / r : v % r
    }
    return v
  }
  function parseFactor(): number {
    let v = parseUnary()
    while (peek() === '^') {
      pos++
      v = Math.pow(v, parseUnary())
    }
    return v
  }
  function parseUnary(): number {
    if (eat('-')) return -parseUnary()
    if (eat('+')) return parseUnary()
    return parseAtom()
  }
  function parseAtom(): number {
    if (eat('(')) {
      const v = parseExpr()
      if (!eat(')')) throw new Error('Missing closing parenthesis.')
      return v
    }
    const m = /^[0-9]*\.?[0-9]+(?:[eE][+-]?[0-9]+)?/.exec(expr.slice(pos))
    if (!m) throw new Error(`Unexpected character at "${expr.slice(pos, pos + 8)}".`)
    pos += m[0].length
    return parseFloat(m[0])
  }
  const v = parseExpr()
  if (pos !== expr.length) throw new Error('Could not parse the whole expression.')
  if (!Number.isFinite(v)) throw new Error('Result is not finite (division by zero?).')
  return v
}

/* ------------------------------ local answers ----------------------------- */

function projectAnswer(idHint: string): string | null {
  const find = (fn: (p: (typeof PROJECTS)[number]) => boolean) => PROJECTS.find(fn)
  const p =
    find((x) => x.id === idHint) ??
    find((x) => x.title.toLowerCase().includes(idHint))
  if (!p) return null
  return [
    `${p.number} — ${p.title}${p.role ? ` (Role: ${p.role})` : ''}`,
    p.description,
    `Tech: ${p.tools.join(', ')}`,
    ...(p.repoUrl ? [`GitHub: ${p.repoUrl}`] : []),
  ].join('\n\n')
}

export function localAnswer(raw: string): string | null {
  const text = raw.trim()
  const t = text.toLowerCase()
  if (!text) return null

  if (/^(hi|hello|hey|namaste|hii+)\b/.test(t) && text.length < 40) {
    return `Hi there! I'm VICTUS, Rahul's assistant on this portfolio. Ask me about his skills, projects, experience, or contact details — or anything else you'd like help with.`
  }

  if (/\b(who are you|your name|introduce yourself|who built you|who created you|what can you do|how can you help)\b/.test(t) && !t.includes('rahul')) {
    return `I'm VICTUS — Rahul Vaishnav's AI assistant, now living right here in his portfolio. I can answer questions about Rahul (skills, projects, experience, contact) from this website's content, help with general questions and calculations, and chat about most topics.`
  }

  if (/\bwho is rahul\b|\babout rahul\b|\babout him\b|\bwho am i\b/.test(t)) {
    const current = EXPERIENCES[0]
    return [
      `Rahul Vaishnav is a ${PROFILE.professionalTitle}.`,
      PROFILE.aboutParagraphs.join(' '),
      current
        ? `He is currently ${current.role} at ${current.company}, ${current.location} (${current.period}).`
        : '',
    ]
      .filter(Boolean)
      .join('\n\n')
  }

  // Specific projects first (aliases from the projects' own screenshots/names)
  if (/webaddicted|careerpilot|job finder|resume analyzer|ats score|career platform/.test(t)) {
    return projectAnswer('webaddicted-ai')
  }
  if (/codeclash|quiz/.test(t)) {
    return projectAnswer('quiz-application')
  }
  if (/\bvictus\b|ai assistant|personal assistant|chatbot/.test(t)) {
    return projectAnswer('personal-ai-assistant')
  }
  if (/smart interview|campus2career|interview portal/.test(t)) {
    return projectAnswer('smart-interview-portal')
  }
  if (/personal portfolio|this portfolio|his portfolio|your portfolio|this website|this site/.test(t) && /\b(project|built|made|created|website|site)\b/.test(t)) {
    return projectAnswer('personal-portfolio')
  }

  if (/\bprojects?\b/.test(t)) {
    return (
      'Rahul\u2019s featured projects:\n\n' +
      orderedProjects
        .map((p) => `${p.number}. ${p.title} — ${p.tagline}${p.isFlagship ? ' (Flagship)' : ''}`)
        .join('\n') +
      '\n\nAsk about any one by name for details.'
    )
  }

  if (/\bskills?\b|tech stack|technologies|what.*know|programming/.test(t)) {
    return (
      'Rahul\u2019s skills, by area:\n\n' +
      SKILL_CATEGORIES.map((c) => `• ${c.title}: ${c.items.join(', ')}`).join('\n')
    )
  }

  if (/\bexperience\b|internship|intern\b|work history|\bjob\b/.test(t)) {
    return (
      'Rahul\u2019s experience:\n\n' +
      EXPERIENCES.map(
        (e) => `• ${e.period} — ${e.role} at ${e.company}, ${e.location}\n  ${e.summary}`,
      ).join('\n\n')
    )
  }

  if (/certificat/.test(t)) {
    return (
      'Rahul\u2019s certification:\n\n' +
      CERTIFICATIONS.map((c) => `• ${c.title} — issued by ${c.issuer}\n  ${c.summary}`).join('\n')
    )
  }

  if (/education|study|studied|college|university|degree/.test(t)) {
    return 'Rahul\u2019s portfolio focuses on his professional training: he completed MERN Stack training at AU Skill Academy, Jaipur (see the Certificate section), and he is currently interning at Digital Hammerr, Udaipur, learning AI tools, web development, automation, and digital marketing.'
  }

  if (/resume|\bcv\b/.test(t)) {
    return `There isn\u2019t a downloadable resume linked here yet — his skills, projects, and experience are all in this portfolio. You can reach him at ${PROFILE.email} or on GitHub (${PROFILE.socials[0].handle}).`
  }

  if (/contact|email|phone|number|github|linkedin|hire|reach|call/.test(t)) {
    return [
      'You can reach Rahul here:',
      `• Email: ${PROFILE.email}`,
      `• Phone: ${PROFILE.phone}`,
      `• GitHub: ${PROFILE.socials[0].href}`,
      `• LinkedIn: ${PROFILE.socials[1].href}`,
    ].join('\n')
  }

  const calcMatch = /(?:calculate|compute|solve|what is)\s+([0-9][0-9\s+\-*/().%^×÷,eE]*)/i.exec(text)
  if (calcMatch && /[+\-*/%^]/.test(calcMatch[1])) {
    try {
      const v = evaluateExpression(calcMatch[1])
      const pretty = Number.isInteger(v)
        ? v.toLocaleString('en-IN')
        : String(Math.round(v * 1e10) / 1e10)
      return `${calcMatch[1].trim()} = ${pretty}`
    } catch {
      return 'I couldn\u2019t finish that calculation — try an expression like “Calculate 234 * 17 + 9”.'
    }
  }

  if (/\b(thank|thanks|shukriya)\b/.test(t)) return 'Anytime! Glad to help.'
  if (/\b(bye|goodbye|see you)\b/.test(t)) return 'Goodbye! Thanks for visiting Rahul\u2019s portfolio.'

  return null
}
