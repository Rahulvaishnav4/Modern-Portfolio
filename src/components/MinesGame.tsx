import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import { motion } from 'framer-motion'
import { Bomb, Flag, Frown, RotateCcw, Smile, Timer, Trophy, X } from 'lucide-react'

interface Cell {
  mine: boolean
  revealed: boolean
  flagged: boolean
  count: number
}

type Status = 'ready' | 'playing' | 'won' | 'lost'

// One board size only — keeps the panel compact at every screen width
const ROWS = 9
const COLS = 9
const MINES = 10

// Neighbour counts stay internal (flood-fill/chording) — revealed safe
// cells show no number, just the pressed-in highlight.
function emptyBoard(rows: number, cols: number): Cell[] {
  return Array.from({ length: rows * cols }, () => ({
    mine: false,
    revealed: false,
    flagged: false,
    count: 0,
  }))
}

function neighborsOf(idx: number, rows: number, cols: number): number[] {
  const r = Math.floor(idx / cols)
  const c = idx % cols
  const out: number[] = []
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue
      const nr = r + dr
      const nc = c + dc
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) out.push(nr * cols + nc)
    }
  }
  return out
}

function plantMines(board: Cell[], safeIdx: number, mines: number, rows: number, cols: number): Cell[] {
  const next = board.map((cell) => ({ ...cell }))
  const excluded = new Set([safeIdx, ...neighborsOf(safeIdx, rows, cols)])
  const candidates = next
    .map((_, i) => i)
    .filter((i) => !excluded.has(i))
  // Partial Fisher–Yates shuffle, then take the first `mines` candidates
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[candidates[i], candidates[j]] = [candidates[j], candidates[i]]
  }
  for (const idx of candidates.slice(0, mines)) next[idx].mine = true
  next.forEach((cell, i) => {
    if (!cell.mine) {
      cell.count = neighborsOf(i, rows, cols).filter((n) => next[n].mine).length
    }
  })
  return next
}

function revealFrom(
  board: Cell[],
  startIdx: number,
  rows: number,
  cols: number,
): { board: Cell[]; exploded: boolean } {
  const next = board.map((cell) => ({ ...cell }))
  if (next[startIdx].mine) {
    next[startIdx].revealed = true
    return { board: next, exploded: true }
  }
  const stack = [startIdx]
  while (stack.length > 0) {
    const idx = stack.pop() as number
    const cell = next[idx]
    if (cell.revealed || cell.flagged || cell.mine) continue
    cell.revealed = true
    if (cell.count === 0) {
      for (const n of neighborsOf(idx, rows, cols)) {
        if (!next[n].revealed && !next[n].flagged && !next[n].mine) stack.push(n)
      }
    }
  }
  return { board: next, exploded: false }
}

function pad3(n: number) {
  return String(Math.max(0, Math.min(999, n))).padStart(3, '0')
}

export function MinesGameModal({ onClose }: { onClose: () => void }) {
  const rows = ROWS
  const cols = COLS
  const mines = MINES

  const [board, setBoard] = useState<Cell[]>(() => emptyBoard(9, 9))
  const [started, setStarted] = useState(false)
  const [status, setStatus] = useState<Status>('ready')
  const [time, setTime] = useState(0)
  const [flagMode, setFlagMode] = useState(false)
  const [explodedIdx, setExplodedIdx] = useState<number | null>(null)

  const closeRef = useRef(onClose)
  closeRef.current = onClose

  // Long-press (touch) flags a cell after 500ms; the click that follows is swallowed
  const longPressTimer = useRef<number | null>(null)
  const suppressClickRef = useRef(false)
  const cancelLongPress = () => {
    if (longPressTimer.current !== null) {
      window.clearTimeout(longPressTimer.current)
      longPressTimer.current = null
    }
  }
  useEffect(() => cancelLongPress, [])

  const initGame = () => {
    setBoard(emptyBoard(ROWS, COLS))
    setStarted(false)
    setStatus('ready')
    setTime(0)
    setFlagMode(false)
    setExplodedIdx(null)
  }

  // Timer runs only while a game is in progress
  useEffect(() => {
    if (status !== 'playing') return
    const id = window.setInterval(() => setTime((t) => Math.min(999, t + 1)), 1000)
    return () => window.clearInterval(id)
  }, [status])

  // Escape to close + lock page scroll while the game is open
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current()
    }
    window.addEventListener('keydown', onKey)
    const prevBody = document.body.style.overflow
    const prevHtml = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevBody
      document.documentElement.style.overflow = prevHtml
    }
  }, [])

  const flagsUsed = board.filter((c) => c.flagged).length
  const remaining = mines - flagsUsed

  const finishWin = (next: Cell[]) => {
    const done = next.map((cell) => (cell.mine ? { ...cell, flagged: true } : cell))
    setBoard(done)
    setStatus('won')
  }

  const finishLose = (next: Cell[], exploded: number) => {
    const done = next.map((cell) => (cell.mine ? { ...cell, revealed: true } : cell))
    setBoard(done)
    setExplodedIdx(exploded)
    setStatus('lost')
  }

  const afterReveal = (next: Cell[], exploded: boolean, explodedAt: number) => {
    if (exploded) {
      finishLose(next, explodedAt)
      return
    }
    const safeTotal = rows * cols - mines
    const revealedSafe = next.filter((c) => c.revealed && !c.mine).length
    if (revealedSafe === safeTotal) finishWin(next)
    else setBoard(next)
  }

  const toggleFlag = (idx: number) => {
    if (status === 'won' || status === 'lost') return
    const cell = board[idx]
    if (cell.revealed) return
    if (!cell.flagged && flagsUsed >= mines) return
    const next = board.map((c, i) => (i === idx ? { ...c, flagged: !c.flagged } : c))
    setBoard(next)
  }

  const handlePointerDown = (e: ReactPointerEvent, idx: number) => {
    if (e.pointerType === 'mouse') return
    cancelLongPress()
    longPressTimer.current = window.setTimeout(() => {
      suppressClickRef.current = true
      toggleFlag(idx)
    }, 500)
  }

  const handleCellClick = (idx: number) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false
      return
    }
    if (status === 'won' || status === 'lost') return
    if (flagMode) {
      toggleFlag(idx)
      return
    }
    const cell = board[idx]
    if (cell.revealed || cell.flagged) return

    let working = board
    if (!started) {
      working = plantMines(board, idx, mines, rows, cols)
      setStarted(true)
      setStatus('playing')
    }
    const { board: next, exploded } = revealFrom(working, idx, rows, cols)
    afterReveal(next, exploded, idx)
  }

  const handleChord = (idx: number) => {
    if (status !== 'playing') return
    const cell = board[idx]
    if (!cell.revealed || cell.count === 0) return
    const around = neighborsOf(idx, rows, cols)
    const flaggedAround = around.filter((n) => board[n].flagged).length
    if (flaggedAround !== cell.count) return

    let working = board
    for (const n of around) {
      if (working[n].revealed || working[n].flagged) continue
      const { board: next, exploded } = revealFrom(working, n, rows, cols)
      if (exploded) {
        finishLose(next, n)
        return
      }
      working = next
    }
    const safeTotal = rows * cols - mines
    if (working.filter((c) => c.revealed && !c.mine).length === safeTotal) finishWin(working)
    else setBoard(working)
  }

  const handleCellContextMenu = (e: ReactMouseEvent, idx: number) => {
    e.preventDefault()
    toggleFlag(idx)
  }

  const StatusIcon = status === 'won' ? Trophy : status === 'lost' ? Frown : Smile

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="mines-backdrop fixed inset-0 z-[70] flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Mines game"
    >
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.98 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="mines-panel max-h-[94dvh] overflow-x-hidden overflow-y-auto rounded-3xl p-5"
        style={{ width: 'min(calc(100vw - 2rem), 360px)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Title + close */}
        <div className="flex items-center gap-3">
          <span className="mines-raised flex h-10 w-10 items-center justify-center rounded-xl text-[#c6a87c]">
            <Bomb className="h-[18px] w-[18px]" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-lg leading-tight font-bold text-white">Mines</h3>
            <p className="text-[11px] leading-tight text-stone-500">
              {rows} × {cols} · {mines} mines
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close game"
            className="mines-raised flex h-9 w-9 items-center justify-center rounded-full text-stone-300 transition-colors hover:text-[#d8c49c] focus-visible:ring-2 focus-visible:ring-[#c6a87c]/70 focus-visible:outline-none"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Counters + restart */}
        <div className="mt-5 flex items-center justify-between gap-2">
          <span className="mines-inset flex items-center gap-1.5 rounded-xl px-3 py-2 font-mono text-xs font-medium text-stone-200 tabular-nums">
            <Bomb className="h-3.5 w-3.5 text-red-400" />
            {pad3(remaining)}
          </span>
          <motion.button
            type="button"
            onClick={initGame}
            aria-label="Restart game"
            title="Restart game"
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.88 }}
            className="mines-raised flex h-11 w-11 items-center justify-center rounded-full text-stone-100 transition-colors hover:text-[#d8c49c] focus-visible:ring-2 focus-visible:ring-[#c6a87c]/70 focus-visible:outline-none"
          >
            <StatusIcon className="h-5 w-5" />
          </motion.button>
          <span className="mines-inset flex items-center gap-1.5 rounded-xl px-3 py-2 font-mono text-xs font-medium text-stone-200 tabular-nums">
            <Timer className="h-3.5 w-3.5 text-stone-400" />
            {pad3(time)}
          </span>
        </div>

        {/* Board — shakes when a mine goes off */}
        <motion.div
          animate={status === 'lost' ? { x: [0, -10, 9, -7, 5, -3, 2, 0] } : { x: 0 }}
          transition={{ duration: 0.45 }}
        >
          <div
            className="mt-5 grid gap-1"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
            aria-label="Mines board"
          >
            {board.map((cell, idx) => {
              const r = Math.floor(idx / cols)
              const c = idx % cols
              const isExploded = idx === explodedIdx
              let content: ReactNode = null
              if (cell.revealed && cell.mine) {
                if (cell.flagged && !isExploded) {
                  content = <Flag className="h-4 w-4 text-[#c6a87c]" fill="currentColor" />
                } else {
                  const cascadeDelay =
                    explodedIdx === null
                      ? 0
                      : Math.min(0.45, Math.abs(idx - explodedIdx) * 0.03)
                  content = (
                    <>
                      {isExploded && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 animate-ping rounded-[8px] bg-red-500/40"
                        />
                      )}
                      <motion.span
                        initial={{ scale: 0.3, rotate: -40 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{
                          type: 'spring',
                          stiffness: 260,
                          damping: 11,
                          delay: cascadeDelay,
                        }}
                        className="relative flex"
                      >
                        <Bomb
                          className={`h-5 w-5 ${isExploded ? 'text-red-100' : 'text-stone-300'}`}
                          fill="currentColor"
                        />
                      </motion.span>
                    </>
                  )
                }
              } else if (cell.flagged) {
                content = <Flag className="h-4 w-4 text-[#c6a87c]" fill="currentColor" />
              } else if (cell.revealed) {
                // No numbers — a small dot marks the pressed-in safe cell clearly
                content = (
                  <span
                    aria-hidden="true"
                    className="block h-1.5 w-1.5 rounded-full bg-stone-400/80"
                  />
                )
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleCellClick(idx)}
                  onDoubleClick={() => handleChord(idx)}
                  onContextMenu={(e) => handleCellContextMenu(e, idx)}
                  onPointerDown={(e) => handlePointerDown(e, idx)}
                  onPointerUp={cancelLongPress}
                  onPointerCancel={cancelLongPress}
                  onPointerLeave={cancelLongPress}
                  aria-label={`Row ${r + 1}, column ${c + 1}: ${
                    cell.revealed
                      ? cell.mine
                        ? 'mine'
                        : 'revealed'
                      : cell.flagged
                        ? 'flagged'
                        : 'unrevealed'
                  }`}
                  className={`mines-cell relative flex aspect-square w-full items-center justify-center rounded-[8px] transition-[background-color] duration-150 focus-visible:ring-2 focus-visible:ring-[#c6a87c]/70 focus-visible:outline-none ${
                    cell.revealed ? 'revealed-cell' : 'hover:brightness-125'
                  } ${isExploded ? 'is-exploded' : ''}`}
                >
                  {content}
                </button>
              )
            })}
          </div>
        </motion.div>

        {/* Flag mode row, then a full-width status row on win/lose (no overflow) */}
        <div className="mt-4 space-y-2.5">
          <div className="flex min-h-10 items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setFlagMode((v) => !v)}
              aria-pressed={flagMode}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-[#c6a87c]/70 focus-visible:outline-none ${
                flagMode
                  ? 'on-brass bg-[#c6a87c]'
                  : 'mines-raised text-stone-200 hover:text-[#d8c49c]'
              }`}
            >
              <Flag className="h-3.5 w-3.5" fill="currentColor" />
              Flag mode
            </button>

            {status !== 'won' && status !== 'lost' && (
              <span className="hidden text-right text-[11px] text-stone-500 sm:block">
                {flagMode ? 'Tap a cell to flag it' : 'Right-click or long-press to flag'}
              </span>
            )}
          </div>

          {status === 'won' && (
            <div className="flex items-center justify-center gap-2 text-sm font-medium text-[#d8c49c]">
              <Trophy className="h-4 w-4 shrink-0" />
              <motion.span
                initial={{ scale: 0.6 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 12 }}
                className="inline-block font-bold whitespace-nowrap"
              >
                You win!
              </motion.span>
              <button
                type="button"
                onClick={initGame}
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#c6a87c] px-3 py-1.5 text-xs font-semibold whitespace-nowrap on-brass transition hover:opacity-90"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Play again
              </button>
            </div>
          )}

          {status === 'lost' && (
            <div className="flex items-center justify-center gap-2.5 text-sm">
              <motion.span
                animate={{
                  rotate: [0, -6, 5, -4, 3, 0],
                  scale: [1, 1.22, 0.9, 1.14, 1],
                }}
                transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 0.5 }}
                className="inline-block font-extrabold tracking-wide whitespace-nowrap text-red-400 uppercase"
              >
                Boom — game over
              </motion.span>
              <button
                type="button"
                onClick={initGame}
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#c6a87c] px-3 py-1.5 text-xs font-semibold whitespace-nowrap on-brass transition hover:opacity-90"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Try again
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
