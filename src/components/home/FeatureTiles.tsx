'use client'

import { useState } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { CalendarDays, Camera, Clock, HardDrive, Image as ImageIcon, Link2, Monitor, Newspaper, ShoppingBag, Tag, Truck, Upload, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

const PHOTOS = ['/landing/latte.jpg', '/landing/beans.jpg', '/landing/espresso.jpg']
const ROWS: (LucideIcon | string)[][] = [
  [Monitor, PHOTOS[0], Camera, Link2, PHOTOS[1], HardDrive, ImageIcon, PHOTOS[2], Upload],
  [PHOTOS[2], HardDrive, Upload, PHOTOS[0], Monitor, ImageIcon, PHOTOS[1], Camera, Link2],
]

/** Two rows of pictures and their sources, sliding in opposite directions. */
export function PictureRows() {
  return (
    <div data-watch aria-hidden className="space-y-4 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
      {ROWS.map((row, r) => (
        <div key={r} className="loop slide-row flex w-max" style={{ animationDirection: r ? 'reverse' : 'normal' }}>
          {[...row, ...row].map((Item, i) => (
            <span key={i} className="mr-4 flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-rule bg-raised/60 text-copy">
              {typeof Item === 'string' ? <Image src={Item} alt="" width={56} height={56} className="h-full w-full object-cover" /> : <Item className="h-5 w-5" strokeWidth={1.75} />}
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}

const IDEAS: { icon: LucideIcon; label: string }[] = [
  { icon: Clock, label: 'Opening hours' },
  { icon: ShoppingBag, label: 'New products' },
  { icon: CalendarDays, label: 'Events and classes' },
  { icon: Tag, label: 'Weekend offers' },
  { icon: Truck, label: 'Delivery news' },
  { icon: Newspaper, label: 'New articles' },
]

/** The highlight walks down the list, and follows the pointer when there is one. */
export function IdeaList() {
  const [active, setActive] = useState(0)

  return (
    <div data-watch className="flex h-full flex-col rounded-t-[14px] border border-b-0 border-rule bg-raised/40 px-2 pt-3 [mask-image:linear-gradient(#000_62%,transparent)]">
      <span aria-hidden className="loop metronome" style={{ animationDuration: '1.8s' }} onAnimationIteration={() => setActive((n) => (n + 1) % IDEAS.length)} />
      <p className="px-6 py-4 text-quiet">What do you want to say?</p>
      <ul className="flex flex-1 flex-col">
        {IDEAS.map(({ icon: Icon, label }, i) => (
          <li key={label} onPointerEnter={() => setActive(i)} className="relative flex min-h-[56px] flex-1 items-center gap-4 px-6">
            {i === active && <motion.span layoutId="idea" className="absolute inset-0 rounded-lg bg-copy/[0.08]" transition={{ type: 'spring', stiffness: 380, damping: 34 }} />}
            <Icon className={cn('relative h-5 w-5 transition-colors duration-300', i === active ? 'text-flame' : 'text-quiet')} strokeWidth={1.75} aria-hidden />
            <span className={cn('relative transition-colors duration-300', i !== active && 'text-quiet')}>{label}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
