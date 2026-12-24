import type { CSSProperties, ReactNode } from 'react'
import Link from 'next/link'
import localFont from 'next/font/local'
import { Check, ChevronDown, Code, Layers, PenLine } from 'lucide-react'
import { Dock } from '@/components/home/Dock'
import { IdeaList, PictureRows } from '@/components/home/FeatureTiles'
import { HeroDashboard } from '@/components/home/HeroDashboard'
import { InstallTabs } from '@/components/home/InstallTabs'
import { LiveEdit } from '@/components/home/LiveEdit'
import { MotionRoot } from '@/components/home/MotionRoot'
import { PopupEditor } from '@/components/home/PopupEditor'
import { Arrow, CreateLink, SignInLink, ThemeToggle, plainButton } from '@/components/home/buttons'

const onest = localFont({ src: './fonts/onest-latin.woff2', weight: '100 900', display: 'swap' })

const wrap = 'mx-auto w-full max-w-[1112px] px-5'
const wideWrap = 'mx-auto w-full max-w-[1256px] px-5'
const section = 'py-20 lg:py-[120px]'
const split = `${wrap} grid items-center gap-12 lg:grid-cols-[480fr_520fr] lg:gap-[72px]`
const h2 = 'text-balance text-[34px] font-medium leading-[1.2] tracking-[-0.025em] sm:text-[48px]'
const body = 'text-pretty text-base leading-7 text-quiet'
const card = 'rounded-2xl border border-rule bg-surface shadow-[inset_0_1px_0_rgb(255_255_255/0.05)]'
const cardTitle = 'text-2xl font-medium tracking-[-0.02em]'
const link = 'inline-flex min-h-[44px] items-center text-quiet transition-colors duration-150 hover:text-copy focus-visible:outline focus-visible:outline-2 focus-visible:outline-flame'
const after = (ms: number) => ({ '--delay': `${ms}ms` }) as CSSProperties

const HIGHLIGHTS = [
  { icon: PenLine, text: 'Write a title and a message, then add a picture.' },
  { icon: Code, text: 'Paste two lines of HTML into your website.' },
  { icon: Layers, text: 'Change your popups any time from the dashboard.' },
]

const WEBSITES = [
  { label: 'Coffee shop: 3', place: 'left-[3%] top-2' },
  { label: 'Online store: 5', place: 'left-[52%] top-0' },
  { label: 'Company blog: 2', place: 'left-[24%] top-[60px]' },
  { label: 'Portfolio: 1', place: 'left-[70%] top-[66px]' },
]

const QUESTIONS = [
  { q: 'Is usePopup free?', a: 'Yes. The free plan does not expire, and you can sign up without a credit card.' },
  { q: 'Do I paste the code again after a change?', a: 'No. The code loads your latest popups each time someone opens the page.' },
  { q: 'Can visitors close a popup?', a: 'Not yet. Popups leave by themselves, and you choose how long they stay.' },
  { q: 'Does it count views and clicks?', a: 'Not yet. Analytics for each popup is planned.' },
]

const LIT_CELLS = ['left-[297px] top-[198px]', 'left-[231px] top-[264px]', 'left-[264px] top-[396px]', 'right-[297px] top-[198px]', 'right-[231px] top-[264px]', 'right-[264px] top-[396px]']

function Logo() {
  return (
    <span className="inline-flex items-center gap-2 text-xl font-medium tracking-[-0.03em]">
      usePopup
      <svg viewBox="0 0 24 24" className="h-5 w-5 text-brand" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" fill="none" />
      </svg>
    </span>
  )
}

function Pill({ children }: { children: ReactNode }) {
  return <span className="mb-4 inline-flex h-8 items-center rounded-full border border-rule bg-surface px-3 text-[13px] font-medium">{children}</span>
}

function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="mt-7 space-y-4">
      {items.map((item, i) => (
        <li key={item} data-reveal style={after(150 + i * 90)} className="flex items-center gap-4"><Check className="h-4 w-4 shrink-0 text-flame" aria-hidden />{item}</li>
      ))}
    </ul>
  )
}

function Framed({ children }: { children: ReactNode }) {
  return (
    <div className="fade-frame p-3 sm:p-8">
      <div className="rounded-[10px] border border-rule bg-surface p-5 sm:p-8">{children}</div>
    </div>
  )
}

/** The lit line and soft glow at the top of a centred section. */
function TopLight() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 mx-auto h-[360px] max-w-[760px] bg-[radial-gradient(50%_100%_at_50%_0%,rgba(205,98,80,0.16),transparent)]">
      <div className="h-px bg-gradient-to-r from-transparent via-brand/70 to-transparent" />
    </div>
  )
}

export default function LandingPage() {
  return (
    <div className={`${onest.className} landing overflow-x-clip bg-page text-base text-copy`}>
      <MotionRoot />
      <a href="#main" className="sr-only z-50 rounded-lg bg-brand px-5 py-3 font-medium text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>

      <div className="relative isolate">
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[1000px] overflow-hidden">
          <div className="absolute inset-y-0 left-1/2 w-[1440px] -translate-x-1/2 [mask-image:radial-gradient(55%_60%_at_50%_28%,#000,transparent)]">
            <div className="absolute inset-0 bg-[linear-gradient(rgb(var(--lp-copy)/0.06)_1px,transparent_1px),linear-gradient(90deg,rgb(var(--lp-copy)/0.06)_1px,transparent_1px)] bg-[size:33px_33px]" />
            {LIT_CELLS.map((place, i) => <span key={place} className={`beam absolute hidden h-[33px] w-[33px] bg-copy/[0.07] lg:block ${place}`} style={{ animationDelay: `${600 + i * 160}ms` }} />)}
          </div>
          <div className="beam absolute -left-[180px] -top-[260px] h-[760px] w-[300px] rotate-[38deg] bg-[linear-gradient(rgb(var(--lp-beam)/0.16),transparent)] blur-[50px]" />
          <div className="beam absolute -right-[180px] -top-[260px] h-[760px] w-[300px] -rotate-[38deg] bg-[linear-gradient(rgb(var(--lp-beam)/0.16),transparent)] blur-[50px]" />
          <div className="beam absolute left-1/2 top-[430px] h-[480px] w-[1200px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(205,98,80,0.26),transparent)] [animation-delay:300ms]" />
        </div>

        <header className={`${wideWrap} pt-2.5`}>
          <p className="relative flex h-[42px] items-center justify-center rounded-md border border-rule bg-gradient-to-r from-raised/70 via-surface to-raised/70 text-[13px] text-quiet">
            <span aria-hidden className="absolute left-4 hidden gap-2 sm:flex">{[0, 1, 2].map((dot) => <span key={dot} className="h-2.5 w-2.5 rounded-full bg-quiet/50" />)}</span>
            usePopup is free to use on all your websites
          </p>
          <div className="grid h-[116px] grid-cols-[1fr_auto] items-center md:grid-cols-[1fr_auto_1fr]">
            <Link href="/" aria-label="usePopup home" className="inline-flex justify-self-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-flame"><Logo /></Link>
            <nav aria-label="Main" className="hidden gap-11 text-[15px] font-medium md:flex">
              <a href="#features" className={link}>Features</a>
              <a href="#install" className={link}>Install</a>
              <a href="#questions" className={link}>Questions</a>
            </nav>
            <div className="flex items-center gap-2 justify-self-end">
              <ThemeToggle />
              <SignInLink />
            </div>
          </div>
        </header>

        <main id="main">
          <section className="pb-20 pt-6 sm:pt-[54px] lg:pb-[136px]">
            <div className={`${wrap} text-center`}>
              <h1 className="hero-in mx-auto max-w-[16ch] text-balance text-[42px] font-medium leading-[1.15] tracking-[-0.03em] sm:text-[64px] sm:leading-[1.2] lg:text-[72px]">
                <span className="fade-text">Popup notifications for your website</span>
              </h1>
              <div className="hero-in mt-8 flex flex-col justify-center gap-3 [animation-delay:120ms] sm:flex-row">
                <CreateLink />
                <a href="#try" className={plainButton}>Try it on this page<Arrow /></a>
              </div>
              <p className="hero-in mt-6 text-sm text-quiet [animation-delay:220ms]">Installs with two lines of HTML <span aria-hidden className="mx-1.5 text-copy">✤</span> Free to use</p>
              <div className="hero-in mt-12 [animation-delay:320ms]"><HeroDashboard /></div>
            </div>
          </section>

          <section aria-label="How usePopup works" className="pb-20 lg:pb-[120px]">
            <ul className={`${wrap} grid gap-12 text-center md:grid-cols-3`}>
              {HIGHLIGHTS.map(({ icon: Icon, text }, i) => (
                <li key={text} data-reveal style={after(i * 120)} className="group">
                  <span className="mx-auto flex h-[88px] w-[88px] items-center justify-center rounded-full bg-gradient-to-t from-raised/30 to-copy/[0.05]">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full border border-rule bg-surface text-flame transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:scale-105"><Icon className="h-6 w-6" strokeWidth={1.75} aria-hidden /></span>
                  </span>
                  <p className="mx-auto mt-6 max-w-[28ch] text-balance leading-7">{text}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className={section}>
            <div className={split}>
              <div data-reveal className="order-2 min-w-0 lg:order-1"><Framed><LiveEdit /></Framed></div>
              <div data-reveal style={after(100)} className="order-1 lg:order-2">
                <Pill>Editing</Pill>
                <h2 className={h2}><span className="fade-text">Change a popup without touching your code</span></h2>
                <p className={`${body} mt-3 max-w-[52ch]`}>Save it in the dashboard, and the next page load shows the new version.</p>
                <CheckList items={['Edit the text and picture any time', 'Install the code only once']} />
              </div>
            </div>
          </section>

          <section id="try" className={section}>
            <div className={`${split} lg:!grid-cols-[520fr_480fr]`}>
              <div data-reveal>
                <Pill>Live demo</Pill>
                <h2 className={h2}><span className="fade-text">Write a popup and see it on this page</span></h2>
                <p className={`${body} mt-3 max-w-[52ch]`}>It appears in the top right corner, the same place your visitors would see it.</p>
                <CheckList items={['Only the title is required', 'Nothing to design']} />
              </div>
              {/* No reveal on this one: its transform would trap the editor's fixed popup inside the panel. */}
              <Framed><PopupEditor /></Framed>
            </div>
          </section>

          <section id="features" className={`relative isolate ${section}`}>
            <TopLight />
            <div className={wrap}>
              <div data-reveal className="text-center">
                <Pill>Features</Pill>
                <h2 className={`${h2} mx-auto max-w-[15ch]`}><span className="fade-text">Run every popup from one dashboard</span></h2>
              </div>
              <div className="mt-12 grid gap-8 lg:grid-cols-2">
                <div data-reveal className={`${card} flex min-w-0 flex-col justify-between gap-12 overflow-hidden pb-9`}>
                  <div className="px-6 pt-8 sm:px-10 sm:pt-10">
                    <h3 className={cardTitle}>Add pictures from anywhere</h3>
                    <p className={`${body} mt-3`}>Upload a file, take a photo, open Google Drive or paste a link.</p>
                  </div>
                  <PictureRows />
                </div>
                <div data-reveal style={after(120)} className={`${card} flex flex-col gap-10 overflow-hidden px-3 pt-8 sm:px-6 sm:pt-10 lg:row-span-2`}>
                  <div className="px-3 sm:px-4">
                    <h3 className={cardTitle}>Share any kind of news</h3>
                    <p className={`${body} mt-3`}>If it fits in a title and a short message, it fits in a popup.</p>
                  </div>
                  <div className="flex-1"><IdeaList /></div>
                </div>
                <div data-reveal style={after(60)} className={`${card} flex flex-col justify-between gap-10 px-6 pb-9 pt-8 sm:px-10 sm:pt-10`}>
                  <div>
                    <h3 className={cardTitle}>Keep each website separate</h3>
                    <p className={`${body} mt-3`}>Every site has its own popups and its own code.</p>
                  </div>
                  <ul data-watch className="relative h-[108px]">
                    {WEBSITES.map(({ label, place }, i) => (
                      <li key={label} data-reveal="chip" style={after(300 + i * 140)} className={`absolute ${place}`}>
                        <span className="loop hover-gently block whitespace-nowrap rounded-full border-4 border-raised bg-page px-3.5 py-1.5 text-[13px] font-medium" style={{ animationDelay: `${i * -1.3}s` }}>{label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>

          <section className={section}>
            <div data-reveal className={`${wrap} text-center`}>
              <Dock />
              <h2 className="mx-auto mt-10 max-w-[17ch] text-balance text-[36px] font-medium leading-[1.2] tracking-[-0.025em] sm:text-[56px]"><span className="fade-text">Tell visitors while they are still on your site</span></h2>
              <p className={`${body} mt-4`}>Popups show on every page that has your code.</p>
              <CreateLink arrow className="mt-9" />
            </div>
          </section>

          <section id="install" className={section}>
            <div className={wrap}>
              <h2 data-reveal className={`${h2} mx-auto max-w-[14ch] text-center`}><span className="fade-text">Install it with two lines of HTML</span></h2>
              <div data-reveal className="mt-12"><InstallTabs /></div>
            </div>
          </section>

          <section id="questions" className={section}>
            <div className={`${wrap} grid gap-10 lg:grid-cols-2 lg:gap-8`}>
              <div data-reveal>
                <Pill>FAQ</Pill>
                <h2 className={h2}><span className="fade-text">Questions about usePopup</span></h2>
              </div>
              <div className="space-y-4">
                {QUESTIONS.map(({ q, a }, i) => (
                  <details key={q} data-reveal style={after(i * 80)} className="group rounded-[10px] border border-rule bg-surface">
                    <summary className="flex min-h-[106px] cursor-pointer list-none items-center justify-between gap-6 rounded-[10px] px-8 py-6 text-base font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-flame max-sm:min-h-[80px] max-sm:px-5 [&::-webkit-details-marker]:hidden">
                      {q}
                      <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-rule bg-raised/60 transition-colors duration-200 group-hover:text-flame">
                        <ChevronDown className="h-4 w-4 transition-transform duration-300 group-open:rotate-180" />
                      </span>
                    </summary>
                    <p className="max-w-[56ch] px-8 pb-8 leading-7 text-quiet max-sm:px-5">{a}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>

          <section className={`${wrap} pb-20 pt-6 lg:pb-[120px]`}>
            <div data-reveal data-watch className="relative isolate overflow-hidden rounded-2xl border border-white/40 bg-brand px-6 py-16 text-center text-white shadow-[inset_0_0_14px_rgba(255,255,255,0.28)] sm:py-20">
              <div aria-hidden className="absolute inset-0 -z-10">
                <div className="loop drift absolute -left-[4%] -top-[30%] h-[170%] w-[24%] rotate-[38deg] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.17),transparent)] blur-xl" />
                <div className="loop drift absolute -right-[2%] -top-[40%] h-[170%] w-[20%] rotate-[38deg] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.15),transparent)] blur-xl [animation-delay:-6s]" />
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.12)_1px,transparent_1px)] bg-[size:41px_41px] [mask-image:linear-gradient(transparent_35%,#000)]" />
              </div>
              <h2 className="mx-auto max-w-[14ch] text-balance text-[36px] font-medium leading-[1.15] tracking-[-0.02em] sm:text-[48px] sm:leading-[1.2]">Put your first popup on your site</h2>
              <p className="mx-auto mt-4 max-w-[44ch] text-balance leading-7">Write it in the dashboard, paste two lines, and your visitors see it.</p>
              <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-3">
                {['Free to use', 'No credit card needed'].map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <span aria-hidden className="flex h-4 w-4 items-center justify-center rounded-full bg-white text-brand"><Check className="h-2.5 w-2.5" strokeWidth={4} /></span>
                    {item}
                  </li>
                ))}
              </ul>
              <CreateLink arrow className="mt-8 border border-white/80 bg-white/10 px-7 shadow-[inset_0_2px_8px_rgba(255,255,255,0.2)] hover:bg-black/15 hover:shadow-none focus-visible:outline-white" />
            </div>
          </section>
        </main>
      </div>

      <footer className={wrap}>
        <div className="grid gap-4 border-t border-rule py-10 text-sm sm:grid-cols-3 sm:items-center">
          <p className="text-quiet max-sm:order-2">© {new Date().getFullYear()} usePopup</p>
          <div className="sm:justify-self-center"><Logo /></div>
          <nav aria-label="Footer" className="flex gap-6 sm:justify-self-end">
            <Link href="/sign-in" className={link}>Sign in</Link>
            <Link href="/sign-up" className={link}>Create an account</Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
