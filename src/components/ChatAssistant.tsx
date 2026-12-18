import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Award,
  Briefcase,
  Code2,
  FolderOpen,
  Mail,
  Send,
  Settings,
  User,
  X,
  type LucideIcon,
} from 'lucide-react'
import {
  PROVIDER_PRESETS,
  buildSystemPrompt,
  detectLocalModel,
  localAnswer,
  resolveInitialProvider,
  saveProvider,
  type ProviderCfg,
} from '../chat/portfolioKnowledge'

interface Msg {
  id: string
  role: 'user' | 'assistant'
  text: string
}

const GESTURES = ['wave', 'idle', 'flip', 'look', 'roll', 'idle', 'jump'] as const
type Gesture = (typeof GESTURES)[number]

const SUGGESTIONS: { label: string; icon: LucideIcon }[] = [
  { label: 'Who is Rahul?', icon: User },
  { label: 'His skills', icon: Code2 },
  { label: 'Projects', icon: FolderOpen },
  { label: 'Experience', icon: Briefcase },
  { label: 'Certificate', icon: Award },
  { label: 'Contact info', icon: Mail },
]

function uid() {
  return `m${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

function RobotHead({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 72" className={className} aria-hidden="true">
      <line x1="36" y1="8" x2="36" y2="17" stroke="#a78bfa" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="36" cy="6" r="3.5" fill="#a78bfa" className="bot-antenna" />
      <rect x="3" y="31" width="8" height="14" rx="4" fill="#232327" stroke="#a78bfa" strokeWidth="1.5" />
      <rect x="61" y="31" width="8" height="14" rx="4" fill="#232327" stroke="#a78bfa" strokeWidth="1.5" />
      <rect x="10" y="15" width="52" height="44" rx="15" fill="#232327" stroke="#a78bfa" strokeWidth="2" />
      <rect x="16" y="21" width="40" height="32" rx="10" fill="#141416" />
      <g className="robot-eyes">
        <circle cx="27" cy="35" r="6" fill="#a78bfa" opacity="0.25" />
        <circle cx="45" cy="35" r="6" fill="#a78bfa" opacity="0.25" />
        <circle cx="27" cy="35" r="3.5" fill="#f3e9d2" />
        <circle cx="45" cy="35" r="3.5" fill="#f3e9d2" />
      </g>
      <circle cx="20" cy="45" r="1.8" fill="#a78bfa" opacity="0.85" />
      <circle cx="52" cy="45" r="1.8" fill="#a78bfa" opacity="0.85" />
      <path d="M27 47 Q36 53 45 47" fill="none" stroke="#ddd6fe" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="27" y="59" width="18" height="5" rx="2.5" fill="#3a3a3e" />
      <g className="head-arm">
        <rect x="58" y="36" width="6" height="17" rx="3" fill="#232327" stroke="#a78bfa" strokeWidth="1.5" />
        <circle cx="61" cy="34" r="4.5" fill="#a78bfa" />
      </g>
    </svg>
  )
}

async function callProviderStream(
  cfg: ProviderCfg,
  history: Msg[],
  userText: string,
  onToken: (piece: string) => void,
): Promise<void> {
  const url = `${cfg.baseUrl.replace(/\/$/, '')}/chat/completions`
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (cfg.apiKey) headers.Authorization = `Bearer ${cfg.apiKey}`
  headers['X-Title'] = 'Rahul Portfolio Assistant'
  const messages = [
    { role: 'system', content: buildSystemPrompt(cfg) },
    ...history.slice(-10).map((m) => ({ role: m.role, content: m.text })),
    { role: 'user', content: userText },
  ]
  const ac = new AbortController()
  const timer = window.setTimeout(() => ac.abort(), 60000)
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({ model: cfg.model, messages, stream: true }),
      signal: ac.signal,
    })
    if (!res.ok) {
      const errBody = await res.text().catch(() => '')
      throw new Error(`HTTP ${res.status}. ${errBody.slice(0, 160)}`)
    }
    const contentType = res.headers.get('content-type') ?? ''
    if (res.body && !contentType.includes('application/json')) {
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let full = ''
      let buffer = ''
      let finished = false
      const consumeLine = (raw: string): boolean => {
        const trimmed = raw.trim()
        if (!trimmed.startsWith('data:')) return true
        const data = trimmed.slice(5).trim()
        if (data === '[DONE]') return false
        try {
          const json = JSON.parse(data) as {
            choices?: { delta?: { content?: string } }[]
          }
          const piece = json?.choices?.[0]?.delta?.content ?? ''
          if (piece) {
            full += piece
            onToken(piece)
          }
        } catch {
          // keep-alive / split chunk — ignore
        }
        return true
      }
      while (!finished) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''
        for (const line of lines) {
          if (!consumeLine(line)) {
            finished = true
            break
          }
        }
      }
      if (!finished && buffer.trim()) consumeLine(buffer)
      if (full) return
    }
    const json = (await res.json()) as {
      choices?: { message?: { content?: string } }[]
    }
    const text = json?.choices?.[0]?.message?.content?.trim()
    if (!text) throw new Error('Provider returned an empty reply.')
    onToken(text)
  } finally {
    window.clearTimeout(timer)
  }
}

/* Renders assistant replies with light structure: headings, bold highlights,
   violet bullet/number markers, key:value labels, inline code, and links. */
function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(
    /(\*\*[^*]+\*\*|`[^`]+`|https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.]+)/g,
  )
  return parts.map((part, i) => {
    if (!part) return null
    const key = `${keyPrefix}-${i}`
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={key} className="font-semibold text-stone-50">
          {part.slice(2, -2)}
        </strong>
      )
    }
    if (part.startsWith('`')) {
      return (
        <code
          key={key}
          className="rounded bg-white/10 px-1 py-0.5 font-mono text-[12px]"
        >
          {part.slice(1, -1)}
        </code>
      )
    }
    if (/^(https?:\/\/|[\w.+-]+@)/.test(part)) {
      const href =
        part.includes('@') && !part.startsWith('http') ? `mailto:${part}` : part
      return (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noreferrer"
          className="chat-link"
        >
          {part}
        </a>
      )
    }
    return <span key={key}>{part}</span>
  })
}

function RichText({ text }: { text: string }) {
  const blocks: ReactNode[] = []
  let bullets: string[] = []
  let numbered: { n: string; body: string }[] = []

  const flush = () => {
    if (bullets.length) {
      const items = bullets
      blocks.push(
        <ul key={`ul-${blocks.length}`} className="space-y-1.5">
          {items.map((item, i) => (
            <li key={i} className="flex gap-2">
              <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#8b7cf6]" />
              <span>{renderInline(item, `b-${blocks.length}-${i}`)}</span>
            </li>
          ))}
        </ul>,
      )
      bullets = []
    }
    if (numbered.length) {
      const items = numbered
      blocks.push(
        <div key={`ol-${blocks.length}`} className="space-y-1.5">
          {items.map((item, i) => (
            <div key={i} className="flex items-start gap-2">
              <span className="chat-num-chip flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold">
                {item.n}
              </span>
              <span>{renderInline(item.body, `n-${blocks.length}-${i}`)}</span>
            </div>
          ))}
        </div>,
      )
      numbered = []
    }
  }

  text.split('\n').forEach((raw, idx) => {
    const line = raw.trim()
    if (!line) {
      flush()
      return
    }
    const bullet = /^[-•]\s+(.*)$/.exec(line)
    if (bullet) {
      numbered = []
      bullets.push(bullet[1])
      return
    }
    const num = /^(\d+)[.)]\s+(.*)$/.exec(line)
    if (num) {
      bullets = []
      numbered.push({ n: num[1], body: num[2] })
      return
    }
    flush()
    if (line.startsWith('#')) {
      blocks.push(
        <p key={idx} className="pt-1 font-semibold text-stone-50 first:pt-0">
          {renderInline(line.replace(/^#+\s*/, ''), `h-${idx}`)}
        </p>,
      )
      return
    }
    if (/^[^:]{3,50}:$/.test(line)) {
      blocks.push(
        <p key={idx} className="pt-1 font-semibold text-stone-50 first:pt-0">
          {renderInline(line, `h-${idx}`)}
        </p>,
      )
      return
    }
    const kv = /^([^:]{2,30}):\s+(.*)$/.exec(line)
    if (kv && kv[1].split(/\s+/).length <= 3) {
      blocks.push(
        <p key={idx}>
          <span className="chat-rich-key">{kv[1]}:</span>{' '}
          {renderInline(kv[2], `kv-${idx}`)}
        </p>,
      )
      return
    }
    blocks.push(<p key={idx}>{renderInline(line, `p-${idx}`)}</p>)
  })
  flush()

  return <div className="space-y-2">{blocks}</div>
}

export function ChatAssistant() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: "Hi! I'm VICTUS, Rahul's assistant. Ask me about his skills, projects, or experience — or anything else.",
    },
  ])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [provider, setProvider] = useState<ProviderCfg | null>(() =>
    resolveInitialProvider(),
  )
  const [gestureIdx, setGestureIdx] = useState(0)
  const messagesRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const reducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )
  const gesture: Gesture = open || reducedMotion ? 'idle' : GESTURES[gestureIdx]

  // Cycle head gestures: wave, flip, roll, jump, look around…
  useEffect(() => {
    if (reducedMotion) return
    const id = window.setInterval(() => {
      setGestureIdx((prev) => (prev + 1) % GESTURES.length)
    }, 2600)
    return () => window.clearInterval(id)
  }, [reducedMotion])

  // Auto-detect a local Ollama / LM Studio model when nothing is configured
  useEffect(() => {
    if (provider) return
    let cancelled = false
    detectLocalModel().then((cfg) => {
      if (!cancelled && cfg) setProvider(cfg)
    })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Keep the newest message in view
  useEffect(() => {
    const el = messagesRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, open])

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  const appendAssistant = (text: string) =>
    setMessages((prev) => [...prev, { id: uid(), role: 'assistant', text }])

  const sendMessage = async (raw: string) => {
    const value = raw.trim()
    if (!value || sending) return
    const history = messages
    setMessages((prev) => [...prev, { id: uid(), role: 'user', text: value }])
    setInput('')
    setSending(true)

    const local = localAnswer(value)
    if (local) {
      window.setTimeout(() => {
        appendAssistant(local)
        setSending(false)
      }, 350)
      return
    }

    if (!provider) {
      window.setTimeout(() => {
        appendAssistant(
          'I can answer questions about Rahul and this portfolio right now. For general questions, connect an AI model with the gear icon above (OpenRouter, Groq, Gemini, or a local Ollama model) — your key stays in this browser.',
        )
        setSending(false)
      }, 350)
      return
    }

    const placeholderId = uid()
    setMessages((prev) => [
      ...prev,
      { id: placeholderId, role: 'assistant', text: '' },
    ])
    try {
      await callProviderStream(provider, history, value, (piece) => {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === placeholderId ? { ...m, text: m.text + piece } : m,
          ),
        )
      })
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === placeholderId
            ? {
                ...m,
                text: `Sorry, I couldn't reach the AI model (${provider.providerName}). Please check the connection in the gear-icon settings and try again.`,
              }
            : m,
        ),
      )
    } finally {
      setSending(false)
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    void sendMessage(input)
  }

  // --- settings draft ---
  const [presetId, setPresetId] = useState('openrouter')
  const [draftName, setDraftName] = useState(provider?.providerName ?? 'OpenRouter')
  const [draftBaseUrl, setDraftBaseUrl] = useState(
    provider?.baseUrl ?? 'https://openrouter.ai/api/v1',
  )
  const [draftModel, setDraftModel] = useState(provider?.model ?? 'openai/gpt-4o-mini')
  const [draftKey, setDraftKey] = useState(provider?.apiKey ?? '')

  const applyPreset = (id: string) => {
    setPresetId(id)
    const preset = PROVIDER_PRESETS.find((p) => p.id === id)
    if (preset) {
      setDraftName(preset.name)
      setDraftBaseUrl(preset.baseUrl)
      setDraftModel(preset.defaultModel)
    }
  }

  const saveSettings = (e: FormEvent) => {
    e.preventDefault()
    const baseUrl = draftBaseUrl.trim().replace(/\/$/, '')
    const model = draftModel.trim()
    if (baseUrl && model) {
      const cfg: ProviderCfg = {
        providerName: draftName.trim() || 'Custom',
        baseUrl,
        apiKey: draftKey.trim(),
        model,
        streaming: true,
      }
      setProvider(cfg)
      saveProvider(cfg)
      appendAssistant(
        `Connected to ${cfg.providerName} · ${cfg.model}. You can now ask me general questions too.`,
      )
    } else {
      setProvider(null)
      try {
        window.localStorage.removeItem('rv-assistant.settings')
      } catch {
        // ignore
      }
      appendAssistant(
        'Model disconnected — I\u2019m back in local mode and will keep answering questions about Rahul\u2019s portfolio.',
      )
    }
    setShowSettings(false)
  }

  const inputClass =
    'w-full rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-2 text-sm text-stone-100 placeholder:text-stone-500 focus:border-[#8b7cf6]/60 focus:outline-none'
  const labelClass = 'block text-[11px] font-medium text-stone-400 mb-1'

  return (
    <>
      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.section
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            style={{ height: 'min(560px, calc(100dvh - 8rem))' }}
            className="chat-panel fixed right-4 bottom-24 z-40 flex w-[380px] max-w-[calc(100vw-2rem)] origin-bottom-right flex-col overflow-hidden rounded-3xl sm:right-6"
            role="dialog"
            aria-label="Chat assistant"
          >
            {/* Header */}
            <div
              className="chat-panel-header flex items-center gap-3 border-b px-4 py-3"
              style={{ borderColor: 'var(--header-border)' }}
            >
              <span className="chat-head-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-full">
                <RobotHead className="h-6 w-6" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-stone-100">VICTUS</p>
                <p className="flex items-center gap-1.5 text-[11px] text-stone-500">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      provider ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                  />
                  {provider
                    ? `${provider.providerName} · ${provider.model}`
                    : 'Local mode — answers about Rahul'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSettings((v) => !v)}
                aria-label="Model settings"
                title="Model settings"
                className="header-icon-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
              >
                <Settings className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                title="Close chat"
                className="header-icon-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Model settings */}
            {showSettings && (
              <form
                onSubmit={saveSettings}
                className="space-y-3 border-b px-4 py-3"
                style={{ borderColor: 'var(--header-border)' }}
              >
                <div>
                  <label htmlFor="chat-preset" className={labelClass}>
                    Provider preset
                  </label>
                  <select
                    id="chat-preset"
                    value={presetId}
                    onChange={(e) => applyPreset(e.target.value)}
                    className={inputClass}
                  >
                    {PROVIDER_PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="chat-baseurl" className={labelClass}>
                      Base URL
                    </label>
                    <input
                      id="chat-baseurl"
                      value={draftBaseUrl}
                      onChange={(e) => setDraftBaseUrl(e.target.value)}
                      placeholder="https://openrouter.ai/api/v1"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="chat-model" className={labelClass}>
                      Model
                    </label>
                    <input
                      id="chat-model"
                      value={draftModel}
                      onChange={(e) => setDraftModel(e.target.value)}
                      placeholder="openai/gpt-4o-mini"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="chat-apikey" className={labelClass}>
                    API key (optional for local models)
                  </label>
                  <input
                    id="chat-apikey"
                    type="password"
                    autoComplete="off"
                    value={draftKey}
                    onChange={(e) => setDraftKey(e.target.value)}
                    placeholder="sk-… (stored only in this browser)"
                    className={inputClass}
                  />
                </div>
                <button
                  type="submit"
                  className="chat-send-btn w-full rounded-lg py-2 text-sm font-semibold transition-opacity hover:opacity-90"
                >
                  Save connection
                </button>
                <p className="text-[11px] leading-relaxed text-stone-500">
                  Clear the Base URL and Model to disconnect and return to local mode.
                </p>
              </form>
            )}

            {/* Messages */}
            <div
              ref={messagesRef}
              data-lenis-prevent="true"
              onWheel={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
              className="chat-scroll chat-messages-bg flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4"
            >
              {messages.map((m) =>
                m.role === 'user' ? (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className="flex justify-end"
                  >
                    <div className="chat-user-bubble max-w-[82%] rounded-2xl rounded-br-md px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap">
                      {m.text}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className="flex items-start gap-2"
                  >
                    <span className="chat-head-btn mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full">
                      <RobotHead className="h-5 w-5" />
                    </span>
                    <div className="chat-assistant-bubble max-w-[82%] flex-1 rounded-2xl rounded-bl-md px-3.5 py-2.5 text-sm leading-relaxed text-stone-200 shadow-sm">
                      {m.text ? <RichText text={m.text} /> : '…'}
                    </div>
                  </motion.div>
                ),
              )}
              {sending && messages[messages.length - 1]?.text === '' && (
                <div className="flex justify-start" aria-label="Assistant is typing">
                  <div className="chat-assistant-bubble flex items-center gap-1 rounded-2xl rounded-bl-md px-3.5 py-3">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        animate={{ y: [0, -4, 0] }}
                        transition={{
                          duration: 0.9,
                          repeat: Infinity,
                          delay: i * 0.15,
                          ease: 'easeInOut',
                        }}
                        className="h-1.5 w-1.5 rounded-full bg-[#8b7cf6]"
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Suggestions */}
            {messages.length <= 1 && (
              <div className="grid grid-cols-2 gap-2 px-4 pb-3">
                {SUGGESTIONS.map((s) => {
                  const Icon = s.icon
                  return (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => void sendMessage(s.label)}
                      className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-left text-xs font-medium text-stone-300 transition-colors hover:border-[#8b7cf6]/50 hover:bg-white/[0.06] hover:text-stone-100"
                    >
                      <span className="chat-icon-chip flex h-6 w-6 shrink-0 items-center justify-center rounded-full">
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      {s.label}
                    </button>
                  )
                })}
              </div>
            )}

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t px-3 py-3"
              style={{ borderColor: 'var(--header-border)' }}
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about Rahul or anything…"
                aria-label="Type your message"
                className="min-w-0 flex-1 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2.5 text-base text-stone-100 placeholder:text-stone-500 focus:border-[#8b7cf6]/60 focus:outline-none"
              />
              <motion.button
                type="submit"
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.92 }}
                disabled={sending || !input.trim()}
                aria-label="Send message"
                className="chat-send-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-full disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </motion.button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating animated head */}
      <motion.button
        type="button"
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close assistant chat' : 'Open assistant chat — ask about Rahul'}
        aria-expanded={open}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        style={{ perspective: 500 }}
        className="chat-head-btn fixed right-4 bottom-4 z-40 flex h-16 w-16 items-center justify-center rounded-full sm:right-6 sm:bottom-6"
      >
        <span
          aria-hidden="true"
          className="chat-aura absolute inset-0 rounded-full border border-[#8b7cf6]/70"
        />
        <span className={`chat-gesture gesture-${gesture} relative block h-12 w-12`}>
          <RobotHead className="h-full w-full" />
        </span>
        <span
          aria-hidden="true"
          className="chat-head-shadow absolute -bottom-1 left-1/2 -ml-5 h-2 w-10 rounded-full bg-black/35 blur-[3px]"
        />
        <AnimatePresence>
          {gesture === 'wave' && !open && (
            <motion.span
              key="bubble"
              initial={{ opacity: 0, y: 4, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className="chat-send-btn absolute -top-9 right-0 rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap"
            >
              Ask me anything
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </>
  )
}
