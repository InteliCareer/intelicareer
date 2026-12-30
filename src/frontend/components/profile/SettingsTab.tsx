'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bell, Briefcase, CheckCircle2, Flame, Globe2, Gauge, Send, UserRound } from 'lucide-react'
import { alertsApi, progressApi, userApi } from '@/lib/api'
import { ROADMAP_COLORS, useProgress, useRoadmaps } from '@/lib/progress'
import { LOCALES, useLocaleStore, useT, type Locale } from '@/lib/i18n'
import { useAuthStore } from '@/store/auth'
import { cn } from '@/lib/utils'

interface Me {
  name: string
  email: string
  profile: {
    targetRole: string | null
    targetLocation: string | null
    yearsExperience: number | null
    isRemotePreferred: boolean
    linkedinUrl: string | null
    githubUrl: string | null
    locale: Locale
  } | null
}

interface Alerts { jobAlerts: 'off' | 'daily' | 'weekly'; streakReminder: boolean; reminderHour: number }

const PACES = [
  { value: 10, title: 'Casual', desc: 'About 5 minutes a day' },
  { value: 30, title: 'Regular', desc: 'About 15 minutes a day' },
  { value: 50, title: 'Serious', desc: 'About 30 minutes a day' },
  { value: 100, title: 'Intense', desc: 'An hour or more' },
]

export default function SettingsTab() {
  return (
    <div className="space-y-6">
      <AboutYou />
      <Pace />
      <Language />
      <AlertsCard />
    </div>
  )
}

function Card({ icon: Icon, title, sub, children }: { icon: typeof Bell; title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="card p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Icon className="h-5 w-5" /></span>
        <div>
          <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
          {sub && <p className="text-sm font-semibold text-gray-600">{sub}</p>}
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  )
}

function Saved({ show }: { show: boolean }) {
  const { t } = useT()
  if (!show) return null
  return <span role="status" className="flex items-center gap-1.5 text-sm font-extrabold text-mint-700"><CheckCircle2 className="h-4 w-4" /> {t('Saved')}</span>
}

function useFlash() {
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (!on) return
    const id = setTimeout(() => setOn(false), 2500)
    return () => clearTimeout(id)
  }, [on])
  return [on, () => setOn(true)] as const
}

// ── About you ──────────────────────────────────────────────────────────────

function AboutYou() {
  const qc = useQueryClient()
  const { t } = useT()
  const setUser = useAuthStore((s) => s.setUser)
  const [saved, flash] = useFlash()
  const { data: me } = useQuery<Me>({ queryKey: ['user-profile'], queryFn: () => userApi.me().then((r) => r.data) })

  const [form, setForm] = useState({ name: '', targetRole: '', targetLocation: '', yearsExperience: '', isRemotePreferred: false, linkedinUrl: '', githubUrl: '' })
  // Fill the form once the profile arrives.
  useEffect(() => {
    if (!me) return
    setForm({
      name: me.name ?? '',
      targetRole: me.profile?.targetRole ?? '',
      targetLocation: me.profile?.targetLocation ?? '',
      yearsExperience: me.profile?.yearsExperience?.toString() ?? '',
      isRemotePreferred: me.profile?.isRemotePreferred ?? false,
      linkedinUrl: me.profile?.linkedinUrl ?? '',
      githubUrl: me.profile?.githubUrl ?? '',
    })
  }, [me])

  const save = useMutation({
    mutationFn: () => userApi.update({
      name: form.name,
      targetRole: form.targetRole,
      targetLocation: form.targetLocation,
      yearsExperience: form.yearsExperience ? parseInt(form.yearsExperience, 10) : undefined,
      isRemotePreferred: form.isRemotePreferred,
      linkedinUrl: form.linkedinUrl,
      githubUrl: form.githubUrl,
    }).then((r) => r.data),
    onSuccess: (data) => {
      setUser({ id: data.id, email: data.email, name: data.name })
      // Target role, experience and remote shape job matches and roadmaps.
      for (const key of [['user-profile'], ['roadmap'], ['roadmaps']]) qc.invalidateQueries({ queryKey: key })
      flash()
    },
  })
  const set = (k: keyof typeof form, v: string | boolean) => setForm((f) => ({ ...f, [k]: v }))

  return (
    <Card icon={UserRound} title={t('About you')} sub={t('Your target role, experience and where you want to work shape your job matches.')}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="name" label={t('Name')}><input id="name" className="input" value={form.name} onChange={(e) => set('name', e.target.value)} /></Field>
        <Field id="role" label={t('Target role')}><input id="role" className="input" placeholder={t('e.g. Junior Frontend Developer')} value={form.targetRole} onChange={(e) => set('targetRole', e.target.value)} /></Field>
        <Field id="years" label={t('Years of experience')}><input id="years" type="number" min={0} className="input" value={form.yearsExperience} onChange={(e) => set('yearsExperience', e.target.value)} /></Field>
        <Field id="loc" label={t('Where you want to work')}><input id="loc" className="input" placeholder={t('e.g. São Paulo, or Remote')} value={form.targetLocation} onChange={(e) => set('targetLocation', e.target.value)} /></Field>
        <Field id="li" label="LinkedIn"><input id="li" className="input" placeholder="https://linkedin.com/in/…" value={form.linkedinUrl} onChange={(e) => set('linkedinUrl', e.target.value)} /></Field>
        <Field id="gh" label="GitHub"><input id="gh" className="input" placeholder="https://github.com/…" value={form.githubUrl} onChange={(e) => set('githubUrl', e.target.value)} /></Field>
      </div>
      <Toggle className="mt-4" checked={form.isRemotePreferred} onChange={(v) => set('isRemotePreferred', v)} label={t('I prefer remote jobs')} />
      {save.isError && <p role="alert" className="mt-3 text-sm font-bold text-coral-700">{t('Could not save. Check the links are full URLs and try again.')}</p>}
      <div className="mt-5 flex items-center gap-3">
        <button onClick={() => save.mutate()} disabled={save.isPending || form.name.trim().length < 2} className="btn-primary">
          {save.isPending ? t('Saving…') : t('Save changes')}
        </button>
        <Saved show={saved} />
      </div>
    </Card>
  )
}

// ── Pace ───────────────────────────────────────────────────────────────────

function Pace() {
  const qc = useQueryClient()
  const { t } = useT()
  const [saved, flash] = useFlash()
  const { data: progress } = useProgress()
  const { data: roadmaps } = useRoadmaps()
  const zones = useMemo(() => {
    try { return Intl.supportedValuesOf('timeZone') } catch { return [] as string[] }
  }, [])
  const deviceZone = typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'UTC'

  const save = useMutation({
    mutationFn: (data: { dailyGoal?: number; activeRoadmap?: string; timezone?: string }) => progressApi.settings(data).then((r) => r.data),
    onSuccess: (data) => { qc.setQueryData(['progress'], data); flash() },
  })

  if (!progress) return null
  return (
    <Card icon={Gauge} title={t('Your pace')} sub={t('Change your daily goal or path any time. Your streak and XP stay.')}>
      <div className="label">{t('Daily goal')}</div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label={t('Daily goal')}>
        {PACES.map((p) => (
          <button key={p.value} role="radio" aria-checked={progress.dailyGoal === p.value} onClick={() => save.mutate({ dailyGoal: p.value })}
            className={cn('rounded-2xl border-2 px-3 py-2.5 text-left transition-colors', progress.dailyGoal === p.value ? 'border-brand-400 bg-brand-50' : 'border-surface-border bg-white hover:border-brand-200')}>
            <span className={cn('block font-extrabold', progress.dailyGoal === p.value ? 'text-brand-700' : 'text-gray-900')}>{t(p.title)} · {p.value} XP</span>
            <span className="block text-xs font-bold text-gray-500">{t(p.desc)}</span>
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <div className="label">{t('Your paths')}</div>
          <div className="flex flex-wrap items-center gap-2">
            {(roadmaps ?? []).filter((r) => progress.paths.includes(r.slug)).map((r) => (
              <span key={r.slug} className="inline-flex items-center gap-1.5 rounded-xl border-2 border-surface-border bg-white px-2.5 py-1 text-sm font-extrabold text-gray-800">
                <span className={cn('h-2.5 w-2.5 rounded-full', ROADMAP_COLORS[r.color].bg)} /> {t(r.title)}
              </span>
            ))}
            <Link href="/roadmaps" className="text-sm font-extrabold text-brand-600 hover:text-brand-700">{t('Manage paths')}</Link>
          </div>
        </div>
        <Field id="tz" label={t('Time zone (your streak day ends at midnight here)')}>
          <div className="flex gap-2">
            <select id="tz" className="input" value={progress.timezone} onChange={(e) => save.mutate({ timezone: e.target.value })}>
              {(zones.includes(progress.timezone) ? zones : [progress.timezone, ...zones]).map((z) => <option key={z} value={z}>{z.replace(/_/g, ' ')}</option>)}
            </select>
            {deviceZone !== progress.timezone && (
              <button onClick={() => save.mutate({ timezone: deviceZone })} className="btn-secondary shrink-0 text-sm">{t('Use this device’s')}</button>
            )}
          </div>
        </Field>
      </div>
      <div className="mt-3 h-5"><Saved show={saved} /></div>
    </Card>
  )
}

// ── Language ───────────────────────────────────────────────────────────────

function Language() {
  const qc = useQueryClient()
  const { t, locale } = useT()
  const setLocale = useLocaleStore((s) => s.setLocale)
  const save = useMutation({
    mutationFn: (l: Locale) => userApi.update({ locale: l }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['user-profile'] }),
  })
  return (
    <Card icon={Globe2} title={t('Language')} sub={t('For the app and the emails we send you. Roadmap lessons stay in English for now.')}>
      <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label={t('Language')}>
        {LOCALES.map((l) => (
          <button key={l.code} role="radio" aria-checked={locale === l.code} lang={l.code}
            onClick={() => { setLocale(l.code); save.mutate(l.code) }}
            className={cn('flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left font-extrabold transition-colors',
              locale === l.code ? 'border-brand-400 bg-brand-50 text-brand-700' : 'border-surface-border bg-white text-gray-800 hover:border-brand-200')}>
            <span className="text-2xl" aria-hidden>{l.flag}</span> {l.label}
          </button>
        ))}
      </div>
    </Card>
  )
}

// ── Alerts ─────────────────────────────────────────────────────────────────

function AlertsCard() {
  const qc = useQueryClient()
  const { t } = useT()
  const [saved, flash] = useFlash()
  const [sent, setSent] = useState<string | null>(null)
  const { data: alerts } = useQuery<Alerts>({ queryKey: ['alerts'], queryFn: () => alertsApi.get().then((r) => r.data) })
  const { data: me } = useQuery<Me>({ queryKey: ['user-profile'], queryFn: () => userApi.me().then((r) => r.data) })

  const save = useMutation({
    mutationFn: (data: Partial<Alerts>) => alertsApi.update(data).then((r) => r.data),
    onSuccess: (data) => { qc.setQueryData(['alerts'], data); flash() },
  })
  const test = useMutation({
    mutationFn: (type: 'jobs' | 'streak') => alertsApi.test(type).then((r) => ({ type, ...r.data })),
    onSuccess: (r) => setSent(r.sent
      ? t('Sent to {email}. Check your inbox.', { email: me?.email ?? '' })
      : r.type === 'jobs' ? t('No jobs fit you right now, so there was nothing to send.') : t('Nothing to send.')),
  })

  if (!alerts) return null
  const freq = [
    { v: 'off', label: 'Off' },
    { v: 'daily', label: 'Daily' },
    { v: 'weekly', label: 'Weekly' },
  ] as const

  return (
    <Card icon={Bell} title={t('Alerts')} sub={t('Emails to {email}. Off until you turn them on.', { email: me?.email ?? '' })}>
      <div className="space-y-5">
        <div className="rounded-2xl bg-white p-4 ring-2 ring-surface-border">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <Briefcase className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
              <div>
                <div className="font-extrabold text-gray-900">{t('New jobs that fit me')}</div>
                <div className="text-sm font-semibold text-gray-600">{t('Great and good matches for your resume and target role, in the morning.')}</div>
              </div>
            </div>
            <div className="flex rounded-2xl bg-surface p-1 ring-2 ring-surface-border" role="radiogroup" aria-label={t('New jobs that fit me')}>
              {freq.map((f) => (
                <button key={f.v} role="radio" aria-checked={alerts.jobAlerts === f.v} onClick={() => save.mutate({ jobAlerts: f.v })}
                  className={cn('rounded-xl px-3 py-1.5 text-sm font-extrabold', alerts.jobAlerts === f.v ? 'bg-brand-500 text-white' : 'text-gray-600 hover:text-gray-900')}>
                  {t(f.label)}
                </button>
              ))}
            </div>
          </div>
          <button onClick={() => test.mutate('jobs')} disabled={test.isPending} className="btn-ghost mt-2 -ml-3 text-sm">
            <Send className="h-4 w-4" /> {t('Send me one now')}
          </button>
        </div>

        <div className="rounded-2xl bg-white p-4 ring-2 ring-surface-border">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <Flame className="mt-0.5 h-5 w-5 shrink-0 text-coral-500" />
              <div>
                <div className="font-extrabold text-gray-900">{t('Streak reminder')}</div>
                <div className="text-sm font-semibold text-gray-600">{t('Only on days you haven’t done anything yet and your streak would end at midnight.')}</div>
              </div>
            </div>
            <Toggle checked={alerts.streakReminder} onChange={(v) => save.mutate({ streakReminder: v })} label={t('Streak reminder')} hideLabel />
          </div>
          {alerts.streakReminder && (
            <div className="mt-3 flex items-center gap-2 text-sm font-bold text-gray-700">
              <label htmlFor="hour">{t('Remind me at')}</label>
              <select id="hour" className="input w-auto py-1.5" value={alerts.reminderHour} onChange={(e) => save.mutate({ reminderHour: Number(e.target.value) })}>
                {Array.from({ length: 18 }, (_, i) => i + 6).map((h) => <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>)}
              </select>
            </div>
          )}
          <button onClick={() => test.mutate('streak')} disabled={test.isPending} className="btn-ghost mt-2 -ml-3 text-sm">
            <Send className="h-4 w-4" /> {t('Send me one now')}
          </button>
        </div>
      </div>
      <div className="mt-3 flex min-h-5 flex-wrap items-center gap-3">
        <Saved show={saved} />
        {test.isPending && <span className="text-sm font-bold text-gray-600">{t('Sending…')}</span>}
        {sent && !test.isPending && <span role="status" className="text-sm font-bold text-gray-700">{sent}</span>}
        {test.isError && <span role="alert" className="text-sm font-bold text-coral-700">{t('Could not send the email. Try again later.')}</span>}
      </div>
    </Card>
  )
}

// ── Bits ───────────────────────────────────────────────────────────────────

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return <div><label className="label" htmlFor={id}>{label}</label>{children}</div>
}

function Toggle({ checked, onChange, label, hideLabel, className }: { checked: boolean; onChange: (v: boolean) => void; label: string; hideLabel?: boolean; className?: string }) {
  return (
    <label className={cn('flex cursor-pointer items-center gap-3', className)}>
      <button type="button" role="switch" aria-checked={checked} aria-label={hideLabel ? label : undefined} onClick={() => onChange(!checked)}
        className={cn('relative h-7 w-12 shrink-0 rounded-full transition-colors', checked ? 'bg-mint-500' : 'bg-surface-border')}>
        <span className={cn('absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-[left]', checked ? 'left-6' : 'left-1')} />
      </button>
      {!hideLabel && <span className="font-bold text-gray-800">{label}</span>}
    </label>
  )
}
