'use client'

// Small working pieces of the product for the landing page path. Each one
// shows the real mechanism with sample content; anything that looks like
// personal data is labelled as an example.

import { useState } from 'react'
import { ArrowLeftRight, BadgeCheck, Bookmark, Check, CheckCircle2, Combine, GraduationCap, Layers, RefreshCcw, Rocket, Shuffle, Target, TrendingUp } from 'lucide-react'
import Pip from '@/components/mascot/Pip'
import Flame from '@/components/progress/Flame'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

function Example() {
  const { t } = useT()
  return <span className="rounded-lg bg-surface-elevated px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-gray-500">{t('Example')}</span>
}

// ── 1. Onboarding ──────────────────────────────────────────────────────────

const GOALS = [
  { id: 'first', label: 'Land my first tech job', icon: GraduationCap },
  { id: 'switch', label: 'Switch into tech', icon: Shuffle },
  { id: 'better', label: 'Get a better role', icon: TrendingUp },
  { id: 'back', label: 'Get back to work', icon: RefreshCcw },
]

export function OnboardingDemo() {
  const { t } = useT()
  const [pick, setPick] = useState<string | null>(null)
  return (
    <div>
      <div className="flex items-end gap-3">
        <Pip mood={pick ? 'cheer' : 'thinking'} size={56} />
        <p className="mb-2 rounded-2xl rounded-bl-md border-2 border-surface-border bg-white px-3.5 py-2 font-display text-lg font-semibold text-gray-900">
          {pick ? t('Nice. Let’s build your plan.') : t('What brings you here?')}
        </p>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {GOALS.map(({ id, label, icon: Icon }) => {
          const on = pick === id
          return (
            <button
              key={id}
              onClick={() => setPick(id)}
              aria-pressed={on}
              style={{ ['--ledge' as string]: on ? '#9a76ff' : '#eadfce' }}
              className={cn(
                'flex items-center gap-3 rounded-2xl border-2 px-3.5 py-3 text-left font-extrabold shadow-[0_4px_0_0_var(--ledge)] transition-[transform,box-shadow,background-color] duration-100 active:translate-y-[3px] active:shadow-none',
                on ? 'border-brand-400 bg-brand-50 text-brand-700' : 'border-surface-border bg-white text-gray-800 hover:bg-surface-elevated',
              )}
            >
              <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-xl', on ? 'bg-brand-500 text-white' : 'bg-surface-elevated text-brand-600')}>
                <Icon className="h-5 w-5" strokeWidth={2.4} />
              </span>
              {t(label)}
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ── 2. Personalized roadmap ────────────────────────────────────────────────

export function PersonalizeDemo() {
  const { t } = useT()
  const rows = [
    { title: 'Git', tag: t('You know this · from your resume'), tone: 'known' },
    { title: 'Python', tag: t('Stack picked from your applications'), tone: 'stack' },
    { title: 'Docker', tag: t('In your applications'), tone: 'focus' },
    { title: 'Kubernetes', tag: t('Optional, left off your path'), tone: 'hidden' },
  ] as const
  return (
    <div>
      <div className="mb-3 flex items-center justify-between"><span className="text-sm font-extrabold text-gray-500">{t('Backend roadmap')}</span><Example /></div>
      <ul className="space-y-2">
        {rows.map((r) => (
          <li
            key={r.title}
            className={cn(
              'flex items-center gap-3 rounded-2xl border-2 px-3.5 py-2.5',
              r.tone === 'known' && 'border-dashed border-mint-400 bg-white',
              r.tone === 'stack' && 'border-brand-200 bg-brand-50',
              r.tone === 'focus' && 'border-coral-100 bg-coral-50',
              r.tone === 'hidden' && 'border-dashed border-gray-300 bg-white opacity-70',
            )}
          >
            {r.tone === 'known' && <BadgeCheck className="h-5 w-5 shrink-0 text-mint-600" />}
            {r.tone === 'stack' && <ArrowLeftRight className="h-5 w-5 shrink-0 text-brand-600" />}
            {r.tone === 'focus' && <Target className="h-5 w-5 shrink-0 text-coral-600" />}
            {r.tone === 'hidden' && <span className="h-5 w-5 shrink-0 rounded-full border-2 border-dashed border-gray-400" />}
            <span className="font-extrabold text-gray-900">{r.title}</span>
            <span className={cn('ml-auto text-right text-xs font-extrabold', r.tone === 'known' ? 'text-mint-700' : r.tone === 'stack' ? 'text-brand-700' : r.tone === 'focus' ? 'text-coral-700' : 'text-gray-500')}>
              {r.tag}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ── 3. Paths and crossover ─────────────────────────────────────────────────

const PATHS: { slug: string; title: string; dot: string; subjects: string[] }[] = [
  { slug: 'frontend', title: 'Frontend', dot: 'bg-brand-500', subjects: ['Git', 'HTTP', 'Accessibility', 'JavaScript', 'TypeScript', 'Testing'] },
  { slug: 'backend', title: 'Backend', dot: 'bg-mint-500', subjects: ['Git', 'Linux', 'HTTP', 'Authentication', 'OWASP Top 10', 'Docker', 'SQL', 'Testing'] },
  { slug: 'data-ml', title: 'Data & ML', dot: 'bg-sun-500', subjects: ['Python', 'Git', 'SQL', 'Statistics'] },
  { slug: 'qa', title: 'QA & Test Automation', dot: 'bg-sky-500', subjects: ['Git', 'HTTP', 'JavaScript', 'CI/CD'] },
  { slug: 'devops', title: 'DevOps & Cloud', dot: 'bg-indigo-500', subjects: ['Linux', 'Git', 'Docker', 'CI/CD', 'Networking'] },
  { slug: 'cybersecurity', title: 'Cybersecurity', dot: 'bg-rose-500', subjects: ['Networking', 'Linux', 'Python', 'OWASP Top 10', 'Authentication'] },
  { slug: 'blockchain', title: 'Blockchain & Web3', dot: 'bg-lime-500', subjects: ['Testing', 'TypeScript'] },
  { slug: 'mobile', title: 'Mobile', dot: 'bg-sky-500', subjects: ['Git', 'HTTP', 'Authentication', 'Accessibility', 'Testing'] },
  { slug: 'data-analyst', title: 'Data Analyst', dot: 'bg-mint-500', subjects: ['SQL', 'Statistics', 'Python'] },
  { slug: 'ux-ui', title: 'UX/UI Design', dot: 'bg-rose-500', subjects: ['Accessibility', 'CSS'] },
  { slug: 'ai-engineering', title: 'AI Engineering', dot: 'bg-brand-500', subjects: ['Python', 'HTTP', 'Git'] },
  { slug: 'job-search', title: 'Job Search', dot: 'bg-coral-500', subjects: [] },
]

// A few of the bridge projects the app proposes for a pair of paths.
const BRIDGES: Record<string, string> = {
  'backend+cybersecurity': 'Secure your own API',
  'backend+blockchain': 'An API that indexes on-chain events',
  'blockchain+cybersecurity': 'Audit a smart contract',
  'frontend+ux-ui': 'Design and build a component library',
  'backend+devops': 'Ship your API like production',
  'devops+qa': 'Tests that gate every deploy',
  'ai-engineering+data-analyst': 'Ask your data in plain language',
  'backend+frontend': 'A full stack app',
  'frontend+mobile': 'One product on web and phone',
  'ai-engineering+backend': 'Add an AI feature to your API',
  'cybersecurity+devops': 'Harden a cloud deployment',
  'frontend+qa': 'End-to-end tests for your own app',
}

export function CrossoverDemo() {
  const { t } = useT()
  const [picked, setPicked] = useState<string[]>(['backend', 'cybersecurity'])
  const toggle = (slug: string) =>
    setPicked((p) => (p.includes(slug) ? p.filter((x) => x !== slug) : [...p, slug].slice(-3)))

  const chosen = PATHS.filter((p) => picked.includes(p.slug))
  const counts = new Map<string, number>()
  for (const p of chosen) for (const s of p.subjects) counts.set(s, (counts.get(s) ?? 0) + 1)
  const shared = Array.from(counts).filter(([, n]) => n >= 2).map(([s]) => s)
  const technical = chosen.filter((p) => p.slug !== 'job-search')
  const pairs: string[] = []
  for (let i = 0; i < technical.length; i++) {
    for (let j = i + 1; j < technical.length; j++) {
      const key = [technical[i].slug, technical[j].slug].sort().join('+')
      pairs.push(BRIDGES[key] ? t(BRIDGES[key]) : t('A {a} × {b} project', { a: t(technical[i].title), b: t(technical[j].title) }))
    }
  }

  return (
    <div>
      <ul className="flex flex-wrap gap-1.5" aria-label={t('Roadmaps')}>
        {PATHS.map((p) => {
          const on = picked.includes(p.slug)
          return (
            <li key={p.slug}>
              <button
                onClick={() => toggle(p.slug)}
                aria-pressed={on}
                className={cn(
                  'flex items-center gap-1.5 rounded-xl border-2 px-2.5 py-1.5 text-sm font-extrabold transition-colors',
                  on ? 'border-brand-300 bg-brand-50 text-brand-700' : 'border-surface-border bg-white text-gray-700 hover:border-brand-200',
                )}
              >
                <span className={cn('h-2.5 w-2.5 rounded-full', p.dot)} />
                {t(p.title)}
                {on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
              </button>
            </li>
          )
        })}
      </ul>

      <div className="mt-4 rounded-2xl border-2 border-dashed border-brand-300 bg-brand-50 p-4" aria-live="polite">
        {chosen.length < 2 ? (
          <p className="font-semibold text-gray-700">{t('Pick two or three paths to see them combined.')}</p>
        ) : (
          <>
            <div className="flex items-center gap-2 font-display text-lg font-semibold text-gray-900">
              <Combine className="h-5 w-5 text-brand-600" /> {chosen.map((p) => t(p.title)).join(' × ')}
            </div>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div>
                <dt className="flex items-center gap-1.5 font-extrabold text-brand-700"><Layers className="h-4 w-4" /> {t('Learn once, counts for all')}</dt>
                <dd className="mt-1 font-semibold text-gray-800">{shared.length ? shared.map((s) => t(s)).join(', ') : t('Nothing in common: every topic is new.')}</dd>
              </div>
              {pairs.length > 0 && (
                <div>
                  <dt className="flex items-center gap-1.5 font-extrabold text-brand-700"><Combine className="h-4 w-4" /> {t('Crossover projects')}</dt>
                  <dd className="mt-1 font-semibold text-gray-800">{pairs.join(' · ')}</dd>
                </div>
              )}
            </dl>
          </>
        )}
      </div>
    </div>
  )
}

// ── 4. What the job is like ────────────────────────────────────────────────

export function JobLikeDemo() {
  const { t } = useT()
  const day = [
    { when: 'Morning', what: 'Shift handover, then triage the alert queue: a login from an unusual country.' },
    { when: 'Late morning', what: 'Investigate in the SIEM: it was a VPN, close it with notes.' },
    { when: 'Afternoon', what: 'Tune a noisy detection rule that fires too often.' },
  ]
  return (
    <div>
      <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-rose-500" /><span className="font-display text-lg font-semibold text-gray-900">{t('Cybersecurity, as a junior')}</span></div>
      <ol className="mt-4 space-y-3 border-l-2 border-dashed border-surface-border pl-5">
        {day.map((d) => (
          <li key={d.when} className="relative">
            <span aria-hidden className="absolute -left-[27px] top-1 h-3 w-3 rounded-full bg-brand-400 ring-4 ring-white" />
            <div className="text-xs font-extrabold uppercase tracking-wide text-brand-600">{t(d.when)}</div>
            <p className="font-semibold text-gray-800">{t(d.what)}</p>
          </li>
        ))}
      </ol>
      <div className="mt-4 text-sm font-extrabold text-gray-900">{t('Job titles to search for')}</div>
      <ul className="mt-2 flex flex-wrap gap-1.5">
        {['SOC Analyst I', 'Junior Security Analyst', 'Junior Pentester'].map((x) => (
          <li key={x} className="rounded-xl bg-sun-50 px-2.5 py-1 text-sm font-bold text-gray-900 ring-2 ring-sun-100">{x}</li>
        ))}
      </ul>
    </div>
  )
}

// ── 5. Jobs that fit ───────────────────────────────────────────────────────

export function JobsDemo() {
  const { t } = useT()
  const [state, setState] = useState<'none' | 'saved' | 'applied'>('none')
  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-extrabold text-gray-900">{t('Junior Backend Developer')}</div>
          <div className="text-sm font-semibold text-gray-500">{t('Example Company · Remote')}</div>
        </div>
        <Example />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <span className="rounded-lg bg-mint-100 px-2 py-0.5 font-extrabold text-mint-700">84% · {t('Great fit')}</span>
        <span className="font-semibold text-gray-600">{t('You have 5 of 6 skills it asks for')} · {t('Entry-level role')} · {t('Remote, like you wanted')}</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-1">
        {['Node.js', 'TypeScript', 'PostgreSQL', 'REST APIs', 'Git'].map((s) => <span key={s} className="rounded bg-mint-100 px-1.5 py-0.5 text-[11px] font-bold text-mint-700">{s}</span>)}
        <span className="rounded bg-coral-100 px-1.5 py-0.5 text-[11px] font-bold text-coral-700">Docker</span>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button onClick={() => setState(state === 'saved' ? 'none' : 'saved')} disabled={state === 'applied'} className="btn-secondary text-sm">
          <Bookmark className={cn('h-4 w-4', state === 'saved' && 'fill-current text-sun-600')} /> {state === 'saved' ? t('Saved') : t('Save for later')}
        </button>
        <button onClick={() => setState('applied')} disabled={state === 'applied'} className="btn-primary text-sm">
          <Rocket className="h-4 w-4" /> {t('Apply')}
        </button>
      </div>
      {state !== 'none' && (
        <p role="status" className="mt-3 flex items-center gap-2 rounded-2xl bg-mint-50 px-3 py-2 text-sm font-bold text-gray-800 ring-2 ring-mint-100">
          <CheckCircle2 className="h-4 w-4 text-mint-600" />
          {state === 'saved' ? t('In Applications as Bookmarked.') : t('In Applications as Applied. Move it along as you hear back.')}
        </p>
      )}
    </div>
  )
}

// ── 6. The pipeline ────────────────────────────────────────────────────────

export function PipelineDemo() {
  const { t } = useT()
  const stages = [
    { label: 'Applied', n: 4, xp: 10 },
    { label: 'Screening', n: 2, xp: 15 },
    { label: 'Interviews', n: 1, xp: 25 },
    { label: 'Offers', n: 0, xp: 50 },
  ]
  return (
    <div>
      <div className="mb-3 flex justify-end"><Example /></div>
      <ol className="grid grid-cols-4 gap-2">
        {stages.map((s) => (
          <li key={s.label} className="flex flex-col items-center gap-1.5 text-center">
            <span className={cn('grid h-12 w-12 place-items-center rounded-full font-display text-xl font-semibold tabular', s.n > 0 ? 'bg-brand-500 text-white' : 'bg-surface-elevated text-gray-500 ring-2 ring-surface-border')}>{s.n}</span>
            <span className="text-xs font-extrabold text-gray-700">{t(s.label)}</span>
            <span className="rounded-lg bg-sun-100 px-1.5 py-0.5 text-[11px] font-extrabold text-sun-700">+{s.xp} XP</span>
          </li>
        ))}
      </ol>
      <p className="mt-4 rounded-2xl bg-coral-50 px-3 py-2 text-sm font-bold text-gray-800 ring-2 ring-coral-100">
        <Target className="mr-1.5 inline h-4 w-4 text-coral-600" />
        {t('You have 1 application in interviews')}: {t('Technical interview')}, {t('Behavioral round')}
      </p>
    </div>
  )
}

// ── 7. Habit ───────────────────────────────────────────────────────────────

export function HabitDemo() {
  const { t, locale } = useT()
  const days = [true, true, false, true, true, true, false]
  const fmt = new Intl.DateTimeFormat(locale, { weekday: 'narrow', timeZone: 'UTC' })
  return (
    <div>
      <div className="flex items-center gap-3">
        <Flame size={34} className="animate-flicker" />
        <div>
          <div className="font-display text-2xl font-semibold text-gray-900">{t('{n} days', { n: 5 })}</div>
          <div className="text-sm font-bold text-gray-500">{t('Your goal: 30 XP a day, about 15 minutes')}</div>
        </div>
      </div>
      <ol className="mt-4 grid grid-cols-7 gap-1.5">
        {days.map((lit, i) => (
          <li key={i} className="flex flex-col items-center gap-1">
            <span className="text-xs font-extrabold text-gray-500">{fmt.format(new Date(Date.UTC(2026, 0, 4 + i, 12)))}</span>
            <span className={cn('grid h-9 w-9 place-items-center rounded-full border-2', lit ? 'border-coral-100 bg-coral-50' : 'border-surface-border bg-surface-elevated')}>
              <Flame lit={lit} size={16} />
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-4 flex items-end gap-3">
        <Pip mood="sleepy" size={52} />
        <p className="mb-2 rounded-2xl rounded-bl-md border-2 border-surface-border bg-white px-3.5 py-2 text-sm font-semibold text-gray-800">
          {t('Missed a day? That’s normal. One small step today and we keep going.')}
        </p>
      </div>
    </div>
  )
}
