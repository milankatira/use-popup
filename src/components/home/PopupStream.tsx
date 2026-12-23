'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { POPUPS, PopupCard } from './PopupCard'

/** Popups keep arriving: the new one drops in on top, and the oldest leaves. */
export function PopupStream() {
  const [count, setCount] = useState(1)
  const visible = [count, count - 1]

  return (
    <div className="flex flex-col gap-2">
      <span aria-hidden className="loop metronome" style={{ animationDuration: '3.4s' }} onAnimationIteration={() => setCount((n) => n + 1)} />
      <AnimatePresence initial={false} mode="popLayout">
        {visible.map((n) => (
          <motion.div
            key={n}
            layout
            initial={{ opacity: 0, y: -40, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          >
            <PopupCard popup={{ ...POPUPS[n % POPUPS.length], time: n === count ? 'now' : '2m' }} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
