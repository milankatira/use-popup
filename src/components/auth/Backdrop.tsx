/** The faint grid and warm glow of the landing page. The parent needs `relative isolate`. */
export function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(rgb(var(--lp-copy)/0.05)_1px,transparent_1px),linear-gradient(90deg,rgb(var(--lp-copy)/0.05)_1px,transparent_1px)] bg-[size:33px_33px] [mask-image:radial-gradient(60%_60%_at_50%_40%,#000,transparent)]" />
      <div className="absolute left-1/2 top-1/2 h-[560px] w-[1100px] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgb(205_98_80/0.18),transparent)]" />
    </div>
  )
}
