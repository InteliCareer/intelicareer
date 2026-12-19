'use client'

/*
THESIS: The landing page is the path. Scrolling walks from Start to Your offer, and every step is a working piece of the product. Refuses hero + three feature cards + testimonials.
OWN-WORLD: sticker notebook: warm paper, plum ink, grape steps on pressable ledges, coral/sun/mint reward colors, Fredoka + Nunito, 2px borders, Pip.
STORY: An anxious junior sees one guided daily path from "where do I start?" to an offer, built around them; believes it adapts and rewards real progress; starts a plan.
FIRST VIEWPORT: headline and Start my plan on the left; on the right Pip beside the glowing Start step, the path winding down off the fold.
FORM: The page is the path, #1 of 7, seed 2af1985d. Signature: the path draws itself on scroll; passed steps turn to mint checks and Pip walks with the current one.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
*/

import Link from 'next/link'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Briefcase, Check, Compass, Kanban, Map, Sparkles, Star, Trophy, UserRound } from 'lucide-react'
import Pip from '@/components/mascot/Pip'
import Flame from '@/components/progress/Flame'
import LanguageSwitch from '@/components/LanguageSwitch'
import { CrossoverDemo, HabitDemo, JobLikeDemo, JobsDemo, OnboardingDemo, PersonalizeDemo, PipelineDemo } from '@/components/landing/Demos'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

const CONTRACT = '<!-- impeccable direction 2af1985d: THESIS the landing page is the path; FORM The page is the path (#1 of 7); signature: path draws on scroll, passed steps turn mint, Pip walks with the current step. -->'

const STATIONS = [
  { id: 'plan', ownPip: true, icon: UserRound, title: 'Answer six quick questions', body: 'Your goal, the role you want, your experience and your pace. Pip turns the answers into a plan, one question per screen.', Demo: OnboardingDemo },
  { id: 'personal', icon: Sparkles, title: 'Your resume skips what you already know', body: 'Upload your resume and the topics you already know are skipped. What your applications ask for comes first, and the stack follows the jobs you want.', Demo: PersonalizeDemo },
  { id: 'paths', icon: Map, title: 'Twelve paths. Follow one, or combine a few.', body: 'From Frontend to Cybersecurity, Blockchain or AI Engineering. Pick two and they merge into one plan: shared topics once, and a project that uses both.', Demo: CrossoverDemo },
  { id: 'job', icon: Compass, title: 'See the job before you choose it', body: 'Every path opens with what the job is really like: a junior’s day, who you work with, and the job titles to search for.', Demo: JobLikeDemo },
  { id: 'jobs', icon: Briefcase, title: 'Jobs that fit you, not every job', body: 'Find jobs ranks postings by your skills, target role and experience, and hides the ones that don’t fit. Save or apply and it lands in your applications.', Demo: JobsDemo },
  { id: 'pipeline', icon: Kanban, title: 'Every interview stage, covered', body: 'Move applications through screening, interviews and offers. Each stage earns XP, and the topics for the stage you’re at come to the front.', Demo: PipelineDemo },
  { id: 'habit', ownPip: true, icon: Star, title: 'Small steps, kept going', body: 'A daily goal you choose, a streak in your own time zone, and Pip, who gets sleepy, never angry, when you miss a day.', Demo: HabitDemo },
]

export default function Landing() {
  const router = useRouter()
  const { t } = useT()

  // Signed-in visitors go straight to their path.
  useEffect(() => {
    if (localStorage.getItem('accessToken')) router.replace('/dashboard')
  }, [router])

  return (
    <div className="min-h-screen overflow-x-hidden bg-surface">
      <div hidden dangerouslySetInnerHTML={{ __html: CONTRACT }} />
      <header className="sticky top-0 z-30 border-b-2 border-surface-border bg-surface/90 backdrop-blur-md">
        <nav className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-8" aria-label={t('Main')}>
          <Link href="/" className="mr-auto flex items-center gap-2">
            <Pip size={34} />
            <span className="font-display text-xl font-semibold text-gray-900">InteliCareer</span>
          </Link>
          <LanguageSwitch className="hidden sm:inline-flex" />
          <Link href="/login" className="btn-ghost text-sm">{t('Sign in')}</Link>
          <Link href="/register" className="btn-primary hidden text-sm sm:inline-flex">{t('Start my plan')}</Link>
        </nav>
      </header>

      <Path t={t} />

      <footer className="border-t-2 border-surface-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-8 text-sm font-bold text-gray-600 sm:px-8">
          <span className="flex items-center gap-2"><Pip size={26} /> InteliCareer</span>
          <span className="mr-auto">{t('A daily path from learning to landing the job.')}</span>
          <LanguageSwitch />
          <Link href="/login" className="hover:text-brand-700">{t('Sign in')}</Link>
        </div>
      </footer>
    </div>
  )
}

type T = ReturnType<typeof useT>['t']

// ── The path ───────────────────────────────────────────────────────────────
// One SVG behind the whole page threads every step circle. A faint dashed
// track shows where the path goes; a solid grape line draws over it as you
// scroll. Steps above the reading line are done (mint), the one at it is
// current (grape, pulsing, with Pip), the rest wait.

function Path({ t }: { t: T }) {
  const wrap = useRef<HTMLDivElement>(null)
  const dots = useRef<(HTMLSpanElement | null)[]>([])
  const drawn = useRef<SVGPathElement>(null)
  const [d, setD] = useState('')
  const [box, setBox] = useState({ w: 0, h: 0 })
  const [active, setActive] = useState(0)
  const points = useRef<{ x: number; y: number }[]>([])

  const measure = useCallback(() => {
    const root = wrap.current
    if (!root) return
    const r = root.getBoundingClientRect()
    const pts = dots.current
      .filter((el): el is HTMLSpanElement => !!el)
      .map((el) => {
        const b = el.getBoundingClientRect()
        return { x: b.left - r.left + b.width / 2, y: b.top - r.top + b.height / 2 }
      })
    points.current = pts
    setBox({ w: r.width, h: r.height })
    if (pts.length < 2) return
    // Smooth S-curves between steps, swinging out and back like a trail.
    let path = `M ${pts[0].x} ${pts[0].y}`
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i]
      const dy = (b.y - a.y) / 2
      // Small swings keep the line in the step column, clear of the text.
      const swing = (i % 2 ? 1 : -1) * Math.min(36, r.width * 0.03)
      path += ` C ${a.x + swing} ${a.y + dy}, ${b.x + swing} ${b.y - dy}, ${b.x} ${b.y}`
    }
    setD(path)
  }, [])

  useLayoutEffect(() => {
    measure()
    const ro = new ResizeObserver(measure)
    if (wrap.current) ro.observe(wrap.current)
    return () => ro.disconnect()
  }, [measure])

  // Scroll: draw the line to the reading line and move "current".
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    const update = () => {
      frame = 0
      const root = wrap.current
      const line = drawn.current
      if (!root) return
      const top = root.getBoundingClientRect().top
      const reading = window.innerHeight * 0.55 - top
      const pts = points.current
      let current = 0
      pts.forEach((p, i) => { if (p.y <= reading) current = i })
      setActive(current)
      if (line) {
        const len = line.getTotalLength()
        if (reduce) { line.style.strokeDashoffset = '0'; return }
        const last = pts[pts.length - 1]?.y ?? 1
        const first = pts[0]?.y ?? 0
        const f = Math.max(0, Math.min(1, (reading - first) / Math.max(1, last - first)))
        line.style.strokeDasharray = `${len}`
        line.style.strokeDashoffset = `${len * (1 - f)}`
      }
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [d])

  const setDot = (i: number) => (el: HTMLSpanElement | null) => { dots.current[i] = el }
  const state = (i: number): StepState => (i < active ? 'done' : i === active ? 'current' : 'next')
  const last = STATIONS.length + 1

  return (
    <main ref={wrap} className="relative">
      <svg aria-hidden className="pointer-events-none absolute inset-0 -z-0" width={box.w} height={box.h} viewBox={`0 0 ${box.w || 1} ${box.h || 1}`}>
        <path d={d} fill="none" stroke="#e3d6c3" strokeWidth={6} strokeLinecap="round" strokeDasharray="2 14" />
        <path ref={drawn} d={d} fill="none" stroke="#7c4dff" strokeWidth={6} strokeLinecap="round" style={{ transition: 'stroke-dashoffset 120ms linear' }} />
      </svg>

      {/* First viewport */}
      <section className="relative mx-auto grid min-h-[calc(100svh-4rem)] max-w-6xl items-center gap-10 px-4 pb-16 pt-10 sm:px-8 md:grid-cols-[1.15fr_1fr]">
        <div className="relative z-10">
          <h1 className="font-display text-[2.6rem] font-semibold leading-[1.05] tracking-[-0.02em] text-gray-900 [text-wrap:balance] sm:text-6xl lg:text-[4.25rem]">
            {t('From “where do I start?” to your first tech job.')}
          </h1>
          <p className="mt-5 max-w-xl text-lg font-semibold leading-relaxed text-gray-700 sm:text-xl">
            {t('One small step a day. InteliCareer builds a path around you: what to learn next, which jobs fit, and where every application stands. Made for juniors and career switchers.')}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/register" className="btn-primary px-6 py-3.5 text-lg">
              {t('Start my plan')} <ArrowRight className="h-5 w-5" />
            </Link>
            <Link href="/login" className="btn-ghost text-base">{t('I already have an account')}</Link>
          </div>
          <p className="mt-4 text-sm font-bold text-gray-500">{t('Six quick questions build your plan. English or Portuguese.')}</p>
        </div>

        <div className="relative z-10 mx-auto flex h-[300px] w-full max-w-sm items-center justify-center md:h-[420px]">
          {/* Stickers from the app's own top bar */}
          <span className="absolute left-2 top-6 flex -rotate-6 items-center gap-1.5 rounded-2xl border-2 border-white bg-coral-50 px-3 py-2 font-display text-lg font-semibold text-coral-600 shadow-lift">
            <Flame size={20} /> {t('{n} days', { n: 5 })}
          </span>
          <span className="absolute right-0 top-20 rotate-[5deg] rounded-2xl border-2 border-white bg-sun-100 px-3 py-2 font-display text-lg font-semibold text-sun-700 shadow-lift">+20 XP</span>
          <span className="absolute bottom-10 left-0 flex rotate-[4deg] items-center gap-1.5 rounded-2xl border-2 border-white bg-mint-50 px-3 py-2 text-sm font-extrabold text-mint-700 shadow-lift">
            <Check className="h-4 w-4" strokeWidth={3} /> {t('You know this')}
          </span>
          <div className="flex flex-col items-center">
            <Pip mood="cheer" size={128} bob />
            <div className="relative mt-6 flex flex-col items-center">
              <span className="mb-2 animate-bob rounded-xl border-2 border-surface-border bg-white px-3 py-1.5 text-sm font-extrabold text-brand-700 shadow-lift">{t('Start')}</span>
              <Step refCb={setDot(0)} state={active === 0 ? 'current' : 'done'} icon={Star} size="lg" label={t('Start')} />
            </div>
          </div>
        </div>
      </section>

      {/* The steps */}
      <ol className="relative mx-auto max-w-6xl px-4 sm:px-8">
        {STATIONS.map((s, i) => {
          const n = i + 1
          const flip = i % 2 === 1
          return (
            <li key={s.id} className="relative grid grid-cols-[56px_1fr] gap-x-5 gap-y-6 py-14 md:grid-cols-[1fr_120px_1fr] md:items-center md:gap-x-6 md:py-20">
              <div className={cn('col-start-2 md:row-start-1', flip ? 'md:col-start-3' : 'md:col-start-1 md:text-right')}>
                <h2 className="font-display text-3xl font-semibold leading-tight tracking-[-0.01em] text-gray-900 [text-wrap:balance] sm:text-4xl">{t(s.title)}</h2>
                <p className={cn('mt-3 max-w-md text-lg font-semibold leading-relaxed text-gray-700', !flip && 'md:ml-auto')}>{t(s.body)}</p>
              </div>
              <div className="col-start-1 row-start-1 flex justify-center pt-1 md:col-start-2 md:items-center md:pt-0">
                <div className="relative">
                  <Step refCb={setDot(n)} state={state(n)} icon={s.icon} label={t(s.title)} />
                  {/* Pip walks with the current step, except where the demo has its own Pip: one Pip per view. */}
                  {state(n) === 'current' && !s.ownPip && (
                    <div className="absolute -top-[68px] left-1/2 hidden -translate-x-1/2 md:block">
                      <Pip mood="happy" size={56} className="animate-rise" />
                    </div>
                  )}
                </div>
              </div>
              <div className={cn('col-start-2 rounded-3xl border-2 border-surface-border bg-white p-5 shadow-lift sm:p-6', flip ? 'md:col-start-1 md:row-start-1' : 'md:col-start-3 md:row-start-1')}>
                <s.Demo />
              </div>
            </li>
          )
        })}

        {/* The offer */}
        <li className="relative flex flex-col items-center py-20 text-center md:py-28">
          <Step refCb={setDot(last)} state={active >= last ? 'goal' : 'next'} icon={Trophy} size="lg" label={t('Your offer')} />
          <h2 className="mt-8 max-w-3xl font-display text-4xl font-semibold leading-tight tracking-[-0.02em] text-gray-900 [text-wrap:balance] sm:text-5xl">
            {t('The last step is the offer. The first one takes two minutes.')}
          </h2>
          <p className="mt-4 max-w-xl text-lg font-semibold text-gray-700">{t('Tell Pip where you’re headed and get your plan today.')}</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/register" className="btn-primary px-6 py-3.5 text-lg">{t('Start my plan')} <ArrowRight className="h-5 w-5" /></Link>
            <Link href="/login" className="btn-ghost text-base">{t('Sign in')}</Link>
          </div>
        </li>
      </ol>
    </main>
  )
}

type StepState = 'done' | 'current' | 'next' | 'goal'

function Step({ refCb, state, icon: Icon, size = 'md', label }: {
  refCb: (el: HTMLSpanElement | null) => void; state: StepState; icon: typeof Star; size?: 'md' | 'lg'; label: string
}) {
  const dim = size === 'lg' ? 'h-24 w-24' : 'h-14 w-14 md:h-[76px] md:w-[76px]'
  const look = {
    done: { cls: 'bg-mint-500 text-white', ledge: '#0f7d65' },
    current: { cls: 'bg-brand-500 text-white', ledge: '#4520a3' },
    next: { cls: 'bg-white text-gray-500 border-2 border-surface-border', ledge: '#ddd0bd' },
    goal: { cls: 'bg-sun-500 text-white', ledge: '#b07a00' },
  }[state]
  return (
    <span ref={refCb} className="relative z-10 inline-flex">
      {state === 'current' && <span aria-hidden className="absolute inset-0 rounded-full animate-pulse-ring" />}
      <span
        role="img"
        aria-label={label}
        style={{ ['--ledge' as string]: look.ledge }}
        className={cn('relative grid place-items-center rounded-full shadow-[0_6px_0_0_var(--ledge)] transition-colors duration-300', dim, look.cls)}
      >
        {state === 'done' ? <Check className={size === 'lg' ? 'h-11 w-11' : 'h-6 w-6 md:h-8 md:w-8'} strokeWidth={3.5} /> : <Icon className={size === 'lg' ? 'h-11 w-11' : 'h-6 w-6 md:h-8 md:w-8'} strokeWidth={2.4} />}
      </span>
    </span>
  )
}
