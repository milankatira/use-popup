'use client'

import { useEffect } from 'react'

/**
 * Drives the scroll motion for the whole page. Everything is visible in the
 * server HTML; only elements still below the fold are hidden until they arrive.
 */
export function MotionRoot() {
  useEffect(() => {
    const watched = new IntersectionObserver(
      (entries) => entries.forEach(({ target, isIntersecting }) => target.toggleAttribute('data-onscreen', isIntersecting)),
      { threshold: 0.2 }
    )
    document.querySelectorAll('[data-watch]').forEach((element) => watched.observe(element))

    const arriving = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting, boundingClientRect }) => {
          // Also reveal anything already scrolled past, such as after a jump.
          if (!isIntersecting && boundingClientRect.top > 0) return
          target.removeAttribute('data-waiting')
          arriving.unobserve(target)
        }),
      { threshold: 0.12 }
    )
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelectorAll('[data-reveal]').forEach((element) => {
        if (element.getBoundingClientRect().top < window.innerHeight) return
        element.setAttribute('data-waiting', '')
        arriving.observe(element)
      })
    }

    return () => {
      watched.disconnect()
      arriving.disconnect()
      document.querySelectorAll('[data-waiting]').forEach((element) => element.removeAttribute('data-waiting'))
    }
  }, [])

  return null
}
