'use client'

import { useState } from 'react'
import { Bell, CalendarDays, Clock, Newspaper, ShoppingBag, Tag, Truck } from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

const ICONS = [Clock, ShoppingBag, CalendarDays, Bell, Tag, Truck, Newspaper]

/** One icon at a time lifts out of the row. The pointer can pick it. */
export function Dock() {
  const [active, setActive] = useState(3)

  return (
    <div data-watch aria-hidden className="relative mx-auto flex w-fit rounded-full border border-rule bg-surface p-2 sm:p-3">
      <span className="loop metronome" style={{ animationDuration: '2s' }} onAnimationIteration={() => setActive((n) => (n + 1) % ICONS.length)} />
      {ICONS.map((Icon, i) => (
        <span key={i} onPointerEnter={() => setActive(i)} className="px-0.5 sm:px-1.5">
          <motion.span
            initial={false}
            animate={{ y: i === active ? -18 : 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className={cn(
              'flex h-10 w-10 items-center justify-center rounded-full border transition-colors duration-300 sm:h-16 sm:w-16',
              i === active ? 'border-brand bg-brand text-white shadow-[0_14px_36px_-8px_rgba(205,98,80,0.5)]' : 'border-rule bg-raised/60 text-quiet'
            )}
          >
            <Icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.75} />
          </motion.span>
        </span>
      ))}
    </div>
  )
}
