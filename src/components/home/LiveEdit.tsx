'use client'

import { useState } from 'react'
import { PopupCard } from './PopupCard'

const TITLES = ['Open until 8 tonight', 'Closed on Monday', 'Free coffee before 9']
const HOLD = 16

/** A title being typed in the dashboard while the popup below follows along. */
export function LiveEdit() {
  const [step, setStep] = useState(TITLES[0].length)
  const [index, setIndex] = useState(0)
  const title = TITLES[index]

  const tick = () => {
    if (step < title.length + HOLD) return setStep(step + 1)
    setIndex((index + 1) % TITLES.length)
    setStep(1)
  }

  return (
    <div data-watch role="img" aria-label="Typing a new popup title, with the popup changing at the same time">
      <span className="loop metronome" style={{ animationDuration: '110ms' }} onAnimationIteration={tick} />
      <p className="fade-text text-[22px] font-medium tracking-[-0.02em]">Edit popup</p>
      <p className="mb-2 mt-6 text-sm text-quiet">Title</p>
      <p className="flex h-12 items-center rounded-[10px] border border-brand bg-page px-4 text-base">
        {title.slice(0, step)}
        <span className="loop caret ml-0.5 h-5 w-px bg-copy" />
      </p>
      <p className="mb-2 mt-5 text-sm text-quiet">On your website</p>
      <div className="rounded-[10px] border border-rule bg-[radial-gradient(90%_120%_at_50%_120%,rgba(205,98,80,0.35),transparent)] px-4 py-9 sm:px-6">
        <PopupCard popup={{ title: title.slice(0, step), message: 'See you at the counter.', time: 'now', image: '/landing/espresso.jpg' }} className="mx-auto" />
      </div>
    </div>
  )
}
