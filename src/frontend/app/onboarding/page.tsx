'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft, Building2, Check, Coffee, Dumbbell, Footprints, GraduationCap, Home, Leaf,
  Mountain, RefreshCcw, Rocket, Shuffle, Sprout, TreeDeciduous, TrendingUp, Trees, Globe,
} from 'lucide-react'
import { progressApi, userApi } from '@/lib/api'
import { suggestRoadmap, useRoadmap, useRoadmaps, ROADMAP_COLORS } from '@/lib/progress'
import { cn } from '@/lib/utils'
import { useT } from '@/lib/i18n'
import { CROSSOVER } from '@/lib/progress'
import Pip, { type PipMood } from '@/components/mascot/Pip'

type Goal = 'first-job' | 'switch' | 'level-up' | 'return'
type WorkMode = 'remote' | 'office' | 'any'

interface Answers {
  goal?: Goal
  role: string
  years?: number
  workMode?: WorkMode
  location: string
  // Every path picked; two or more become one crossover plan.
  paths: string[]
  dailyGoal?: number
}

const GOALS: { id: Goal; title: string; desc: string; icon: typeof Home }[] = [
  { id: 'first-job', title: 'Land my first tech job', desc: 'Fresh out of school, a bootcamp, or teaching myself', icon: GraduationCap },
  { id: 'switch', title: 'Switch into tech', desc: 'Moving over from another career', icon: Shuffle },
  { id: 'level-up', title: 'Get a better role', desc: 'Already in tech, aiming higher', icon: TrendingUp },
  { id: 'return', title: 'Get back to work', desc: 'Returning after a break', icon: RefreshCcw },
]

const ROLES = ['Frontend Engineer', 'Backend Engineer', 'Full Stack Engineer', 'Data Analyst', 'Data Scientist', 'ML Engineer', 'DevOps Engineer']

const YEARS: { value: number; title: string; desc: string; icon: typeof Home }[] = [
  { value: 0, title: 'Just starting', desc: 'Less than a year', icon: Sprout },
  { value: 1, title: 'A little', desc: '1 to 2 years', icon: Leaf },
  { value: 3, title: 'Some', desc: '3 to 5 years', icon: TreeDeciduous },
  { value: 6, title: 'Plenty', desc: '6 to 9 years', icon: Trees },
  { value: 10, title: 'A lot', desc: '10 years or more', icon: Mountain },
]

const MODES: { id: WorkMode; title: string; desc: string; icon: typeof Home }[] = [
  { id: 'remote', title: 'Remote', desc: 'Work from anywhere', icon: Home },
  { id: 'office', title: 'Hybrid or office', desc: 'Some days with the team', icon: Building2 },
  { id: 'any', title: 'Open to anything', desc: 'The right role matters more', icon: Globe },
]

const PACES: { value: number; title: string; desc: string; icon: typeof Home }[] = [
  { value: 10, title: 'Casual', desc: '10 XP a day · about 5 minutes', icon: Coffee },
  { value: 30, title: 'Regular', desc: '30 XP a day · about 15 minutes', icon: Footprints },
  { value: 50, title: 'Serious', desc: '50 XP a day · about 30 minutes', icon: Dumbbell },
  { value: 100, title: 'Intense', desc: '100 XP a day · an hour or more', icon: Rocket },
]

// Steps 1–6 are questions and drive the progress bar.
const QUESTION_STEPS = 6

export default function OnboardingPage() {
  const { t } = useT()
  const router = useRouter()
  const qc = useQueryClient()
  const [step, setStep] = useState(0)
  const [a, setA] = useState<Answers>({ role: '', location: '', paths: [] })
  const [error, setError] = useState('')

  const { data: me } = useQuery({ queryKey: ['me'], queryFn: () => userApi.me().then((r) => r.data) })
  const { data: roadmaps } = useRoadmaps()
  const combined = a.paths.length >= 2
  const { data: chosen } = useRoadmap(step === 8 ? (combined ? CROSSOVER : a.paths[0]) : null, combined ? a.paths : undefined)

  // Existing accounts: start from what the profile already knows.
  const prefilled = useRef(false)
  useEffect(() => {
    if (!me || prefilled.current) return
    prefilled.current = true
    const p = me.profile
    if (!p) return
    setA((s) => ({
      ...s,
      role: p.targetRole ?? s.role,
      location: p.targetLocation ?? s.location,
      years: p.yearsExperience ?? s.years,
    }))
  }, [me])

  const firstName = (me?.name ?? '').split(' ')[0]
  const suggested = useMemo(() => (roadmaps ? suggestRoadmap(roadmaps, a.role) : undefined), [roadmaps, a.role])

  const next = () => setStep((s) => s + 1)
  const back = () => setStep((s) => Math.max(0, s - 1))
  const pickAndNext = (patch: Partial<Answers>) => {
    setA((s) => ({ ...s, ...patch }))
    // A short beat so the selection registers before the screen moves on.
    setTimeout(next, 220)
  }

  async function submit() {
    setError('')
    setStep(7)
    const started = Date.now()
    try {
      const { data } = await progressApi.onboarding({
        careerGoal: a.goal,
        targetRole: a.role.trim(),
        yearsExperience: a.years ?? 0,
        isRemotePreferred: a.workMode === 'remote',
        targetLocation: a.location.trim() || undefined,
        dailyGoal: a.dailyGoal,
        paths: a.paths,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      })
      qc.setQueryData(['progress'], data)
      // Let the "building your plan" moment land instead of flashing by.
      await new Promise((r) => setTimeout(r, Math.max(0, 1900 - (Date.now() - started))))
      setStep(8)
    } catch {
      setError(t('We could not save your plan. Check your connection and try again.'))
      setStep(6)
    }
  }

  const [mood, say]: [PipMood, string] = (() => {
    switch (step) {
      case 0: return ['cheer', firstName ? t('Hi {name}! I’m Pip.', { name: firstName }) : t('Hi! I’m Pip.')]
      case 1: return ['happy', t('What brings you here?')]
      case 2: return ['thinking', t('Which role are you aiming for?')]
      case 3: return ['happy', t('How much experience do you have in tech?')]
      case 4: return ['happy', t('Where would you like to work?')]
      case 5: return ['thinking', t('Which paths interest you? Pick one, or a few to combine.')]
      case 6: return ['happy', t('How much time can you give it each day?')]
      case 7: return ['thinking', t('Building your plan…')]
      default: return ['cheer', t('Your plan is ready!')]
    }
  })()

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col px-6 pb-10 pt-6">
      {/* Progress */}
      <div className="flex h-12 items-center gap-4">
        {step >= 1 && step <= QUESTION_STEPS ? (
          <>
            <button onClick={back} className="btn-ghost -ml-3 p-2" aria-label={t('Back')}>
              <ArrowLeft className="h-5 w-5" strokeWidth={2.6} />
            </button>
            <div
              className="h-4 flex-1 overflow-hidden rounded-full bg-surface-border"
              role="progressbar" aria-valuemin={0} aria-valuemax={QUESTION_STEPS} aria-valuenow={step}
              aria-label={t('Question {a} of {b}', { a: step, b: QUESTION_STEPS })}
            >
              <div className="h-full rounded-full bg-mint-500 transition-[width] duration-500 ease-out" style={{ width: `${(step / QUESTION_STEPS) * 100}%` }} />
            </div>
          </>
        ) : <div />}
      </div>

      {/* Pip asks */}
      <div key={step} className="mt-6 flex animate-rise items-end gap-4">
        <Pip mood={mood} size={step === 0 || step === 8 ? 132 : 92} bob />
        <h1 className="mb-5 rounded-3xl rounded-bl-md border-2 border-surface-border bg-white px-5 py-3.5 font-display text-2xl font-semibold leading-snug text-gray-900 shadow-lift">
          {say}
        </h1>
      </div>

      <div key={`body-${step}`} className="mt-8 flex flex-1 animate-rise flex-col [animation-delay:60ms]">
        {step === 0 && (
          <>
            <p className="text-lg leading-relaxed text-gray-700">
              {t('I’ll help you get from where you are to a job offer, one small step a day. Answer six quick questions and I’ll build your plan.')}
            </p>
            <div className="mt-auto pt-10"><button onClick={next} className="btn-primary w-full py-3.5 text-lg">{t('Let’s go')}</button></div>
          </>
        )}

        {step === 1 && (
          <Options>
            {GOALS.map((g) => (
              <Option key={g.id} icon={g.icon} title={g.title} desc={g.desc} selected={a.goal === g.id} onClick={() => pickAndNext({ goal: g.id })} />
            ))}
          </Options>
        )}

        {step === 2 && (
          <form
            className="flex flex-1 flex-col"
            onSubmit={(e) => { e.preventDefault(); if (a.role.trim().length >= 2) next() }}
          >
            <label htmlFor="role" className="label">{t('Target role')}</label>
            <input
              id="role" autoFocus className="input py-3.5 text-lg" placeholder="e.g. Junior Frontend Engineer"
              value={a.role} onChange={(e) => setA({ ...a, role: e.target.value })} maxLength={120}
            />
            <div className="mt-4 flex flex-wrap gap-2">
              {ROLES.map((r) => (
                <button
                  type="button" key={r} onClick={() => setA({ ...a, role: r })}
                  className={cn(
                    'rounded-2xl border-2 px-3.5 py-2 text-sm font-extrabold transition-colors',
                    a.role === r ? 'border-brand-300 bg-brand-50 text-brand-700' : 'border-surface-border bg-white text-gray-700 hover:border-brand-200',
                  )}
                >{r}</button>
              ))}
            </div>
            <div className="mt-auto pt-10">
              <button type="submit" disabled={a.role.trim().length < 2} className="btn-primary w-full py-3.5 text-lg">{t('Continue')}</button>
            </div>
          </form>
        )}

        {step === 3 && (
          <Options>
            {YEARS.map((y) => (
              <Option key={y.value} icon={y.icon} title={y.title} desc={y.desc} selected={a.years === y.value} onClick={() => pickAndNext({ years: y.value })} />
            ))}
          </Options>
        )}

        {step === 4 && (
          <div className="flex flex-1 flex-col">
            <Options>
              {MODES.map((m) => (
                <Option key={m.id} icon={m.icon} title={m.title} desc={m.desc} selected={a.workMode === m.id} onClick={() => setA({ ...a, workMode: m.id })} />
              ))}
            </Options>
            <label htmlFor="loc" className="label mt-6">{t('City or country')} <span className="font-semibold text-gray-500">{t('(optional)')}</span></label>
            <input id="loc" className="input" placeholder={t('e.g. Lisbon, or Europe')} value={a.location} onChange={(e) => setA({ ...a, location: e.target.value })} maxLength={120} />
            <div className="mt-auto pt-10">
              <button onClick={next} disabled={!a.workMode} className="btn-primary w-full py-3.5 text-lg">{t('Continue')}</button>
            </div>
          </div>
        )}

        {step === 5 && (
          <Options>
            {(roadmaps ?? [])
              .slice()
              .sort((x, y) => (x.slug === suggested ? -1 : y.slug === suggested ? 1 : 0))
              .map((r) => (
                <Option
                  key={r.slug}
                  swatch={ROADMAP_COLORS[r.color].bg}
                  title={r.title}
                  desc={`${t(r.tagline)} ${t('{n} topics.', { n: r.total })}`}
                  tag={r.slug === suggested ? t('Best fit for you') : undefined}
                  selected={a.paths.includes(r.slug)}
                  onClick={() => setA({ ...a, paths: a.paths.includes(r.slug) ? a.paths.filter((p) => p !== r.slug) : [...a.paths, r.slug] })}
                />
              ))}
          </Options>
        )}
        {step === 5 && (
          <div className="sticky bottom-0 -mx-6 mt-6 bg-surface/95 px-6 pb-2 pt-4 backdrop-blur">
            {a.paths.length >= 2 && (
              <p className="mb-3 text-sm font-semibold text-gray-600">{t('We’ll combine them into one plan: shared topics once, and projects that join them.')}</p>
            )}
            <button onClick={next} disabled={a.paths.length === 0} className="btn-primary w-full py-3.5 text-lg">
              {a.paths.length >= 2 ? t('Continue with {n} paths', { n: a.paths.length }) : t('Continue')}
            </button>
          </div>
        )}

        {step === 6 && (
          <div className="flex flex-1 flex-col">
            <Options>
              {PACES.map((p) => (
                <Option key={p.value} icon={p.icon} title={p.title} desc={p.desc} tag={p.value === 30 ? t('Most people pick this') : undefined}
                  selected={a.dailyGoal === p.value} onClick={() => setA({ ...a, dailyGoal: p.value })} />
              ))}
            </Options>
            <p className="mt-4 text-sm font-semibold text-gray-600">{t('You can change this any time. Missing a day is fine; your plan waits for you.')}</p>
            {error && <p role="alert" className="mt-3 text-sm font-bold text-coral-700">{error}</p>}
            <div className="mt-auto pt-10">
              <button onClick={submit} disabled={!a.dailyGoal} className="btn-primary w-full py-3.5 text-lg">{t('Build my plan')}</button>
            </div>
          </div>
        )}

        {step === 7 && <Building />}

        {step === 8 && (
          <div className="flex flex-1 flex-col">
            <dl className="divide-y-2 divide-surface-border overflow-hidden rounded-3xl border-2 border-surface-border bg-white">
              <Row label={t('Aiming for')} value={a.role} />
              <Row label={a.paths.length >= 2 ? t('Your paths') : t('Your path')} value={a.paths.map((p) => t(roadmaps?.find((r) => r.slug === p)?.title ?? p)).join(' × ')} />
              <Row label={t('Daily goal')} value={`${a.dailyGoal} XP · ${t(PACES.find((p) => p.value === a.dailyGoal)?.title ?? '')}`} />
            </dl>
            {chosen && (
              <div className="mt-7">
                <h2 className="text-xl font-semibold text-gray-900">{t('Your first steps')}</h2>
                <ol className="mt-3 space-y-2.5">
                  {chosen.sections.flatMap((s) => s.nodes).filter((n) => !n.hidden && !n.known).slice(0, 3).map((n, i) => (
                    <li key={n.slug} className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 ring-2 ring-surface-border">
                      <span className={cn('grid h-8 w-8 place-items-center rounded-full font-display font-semibold', i === 0 ? 'bg-brand-500 text-white' : 'bg-surface-elevated text-gray-600')}>{i + 1}</span>
                      <span className="flex-1 font-extrabold text-gray-800">{t(n.title)}</span>
                      <span className="text-sm font-bold text-sun-700">+{n.xp} XP</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            <div className="mt-auto pt-10">
              <button onClick={() => router.push('/dashboard')} className="btn-primary w-full py-3.5 text-lg">{t('Start my first step')}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function Options({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-3">{children}</div>
}

function Option({
  icon: Icon, swatch, title, desc, tag, selected, onClick,
}: {
  icon?: typeof Home
  swatch?: string
  title: string
  desc: string
  tag?: string
  selected: boolean
  onClick: () => void
}) {
  const { t } = useT()
  return (
    <button
      onClick={onClick}
      aria-pressed={selected}
      style={{ ['--ledge' as string]: selected ? '#9a76ff' : '#eadfce' }}
      className={cn(
        'flex items-center gap-4 rounded-3xl border-2 px-5 py-4 text-left shadow-ledge transition-[transform,box-shadow,background-color,border-color] duration-100 active:translate-y-[3px] active:shadow-none',
        selected ? 'border-brand-400 bg-brand-50' : 'border-surface-border bg-white hover:bg-surface-elevated',
      )}
    >
      {Icon && (
        <span className={cn('grid h-12 w-12 shrink-0 place-items-center rounded-2xl', selected ? 'bg-brand-500 text-white' : 'bg-surface-elevated text-brand-600')}>
          <Icon className="h-6 w-6" strokeWidth={2.4} />
        </span>
      )}
      {swatch && <span className={cn('h-12 w-3 shrink-0 rounded-full', swatch)} />}
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-lg font-extrabold text-gray-900">{t(title)}</span>
          {tag && <span className="badge bg-mint-100 text-mint-700">{tag}</span>}
        </span>
        <span className="mt-0.5 block text-[15px] font-semibold text-gray-600">{t(desc)}</span>
      </span>
      {selected && <Check className="h-6 w-6 shrink-0 text-brand-600" strokeWidth={3} />}
    </button>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-4">
      <dt className="font-bold text-gray-500">{label}</dt>
      <dd className="text-right font-extrabold text-gray-900">{value}</dd>
    </div>
  )
}

const BUILD_STEPS = ['Matching your role to a roadmap', 'Setting your daily goal', 'Picking your first step']

function Building() {
  const [n, setN] = useState(0)
  const { t } = useT()
  useEffect(() => {
    const id = setInterval(() => setN((x) => Math.min(x + 1, BUILD_STEPS.length)), 550)
    return () => clearInterval(id)
  }, [])
  return (
    <ul className="space-y-3" aria-live="polite">
      {BUILD_STEPS.map((s, i) => (
        <li key={s} className={cn('flex items-center gap-3 text-lg font-extrabold transition-colors', i < n ? 'text-gray-900' : 'text-gray-400')}>
          <span className={cn('grid h-8 w-8 place-items-center rounded-full transition-colors', i < n ? 'bg-mint-500 text-white' : 'bg-surface-border')}>
            {i < n && <Check className="h-5 w-5 animate-pop" strokeWidth={3.5} />}
          </span>
          {t(s)}
        </li>
      ))}
    </ul>
  )
}
