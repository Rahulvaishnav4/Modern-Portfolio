import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PROFILE } from '../data/portfolio'

interface PreloaderProps {
  sceneReady: boolean
  onComplete: () => void
}

export function Preloader({ sceneReady, onComplete }: PreloaderProps) {
  const [progress, setProgress] = useState(0)
  const [visible, setVisible] = useState(true)

  const sceneReadyRef = useRef(sceneReady)
  sceneReadyRef.current = sceneReady
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  useEffect(() => {
    const startTime = performance.now()
    let rafId = 0
    let timeoutId = 0
    let finished = false
    const minDuration = 700

    const tick = (now: number) => {
      if (finished) return
      const elapsed = now - startTime
      const timeProgress = Math.min(1, elapsed / minDuration)
      // Failsafe: never block UI if WebGL fails or stalls on constrained devices
      const ready = sceneReadyRef.current || elapsed > 3200
      const target = ready ? timeProgress * 100 : Math.min(92, timeProgress * 92)
      setProgress(Math.round(target))

      if (ready && timeProgress >= 1) {
        finished = true
        setProgress(100)
        timeoutId = window.setTimeout(() => {
          setVisible(false)
          onCompleteRef.current()
        }, 160)
        return
      }
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(rafId)
      window.clearTimeout(timeoutId)
    }
  }, [])

  const marqueeText = `${PROFILE.roles[0]}  •  ${PROFILE.roles[1]}  •  ${PROFILE.roles[2]}  •  `

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{
            clipPath: 'inset(0% 0% 100% 0%)',
            transition: { duration: 0.75, ease: [0.76, 0, 0.24, 1] },
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#0b0b0c] text-stone-100"
          aria-label="Loading 3D portfolio experience"
        >
          {/* Top bar info */}
          <div className="absolute top-6 left-6 right-6 flex items-center justify-between text-xs font-mono uppercase tracking-[0.2em] text-stone-500">
            <span>{PROFILE.handle}</span>
            <span>Initializing WebGL Stage</span>
          </div>

          {/* Kinetic oversized marquee */}
          <div className="w-full overflow-hidden py-8 select-none">
            <div className="animate-marquee whitespace-nowrap">
              <span className="font-display text-5xl sm:text-7xl md:text-8xl font-extrabold tracking-tight text-stone-100/90">
                {marqueeText}
                {marqueeText}
              </span>
              <span className="font-display text-5xl sm:text-7xl md:text-8xl font-extrabold tracking-tight text-stone-100/90">
                {marqueeText}
                {marqueeText}
              </span>
            </div>
          </div>

          {/* Centered glowing magnetic pill */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative z-10 flex items-center gap-4 rounded-full bg-stone-100 px-7 py-3.5 text-stone-900"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-[#8a6d3b]" />
            <span className="font-mono text-xs sm:text-sm tracking-[0.22em] uppercase">
              {progress < 100 ? 'Loading Scene' : 'Welcome'}
            </span>
            <span className="font-mono text-xs sm:text-sm font-semibold text-stone-600 tabular-nums">
              {progress}%
            </span>
          </motion.div>

          {/* Subtle progress underline */}
          <div className="mt-6 h-[2px] w-48 overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full bg-[#c6a87c]"
              animate={{ width: `${progress}%` }}
              transition={{ ease: 'easeOut', duration: 0.15 }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
