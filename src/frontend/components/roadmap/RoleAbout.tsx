'use client'

import { useState } from 'react'
import { Briefcase, ChevronDown, Hammer, Heart, Search, Users } from 'lucide-react'
import type { RoleAbout as About } from '@/lib/progress'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

// What the job behind a roadmap is really like: the role, a junior's day,
// who you work with, titles to search for, signs it fits, a first project.
export default function RoleAbout({ about, title, className }: { about: Record<'en' | 'pt-BR', About>; title: string; className?: string }) {
  const { t, locale } = useT()
  const [open, setOpen] = useState(true)
  const a = about[locale] ?? about.en

  return (
    <section aria-labelledby="role-about" className={cn('rounded-3xl border-2 border-surface-border bg-white p-5 sm:p-6', className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-sun-100 text-sun-700"><Briefcase className="h-5 w-5" /></span>
          <div>
            <h2 id="role-about" className="text-xl font-semibold text-gray-900">{t('What the job is like')}</h2>
            <p className="text-sm font-semibold text-gray-500">{t('{title}, as a junior', { title: t(title) })}</p>
          </div>
        </div>
        <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="btn-ghost -mr-2 shrink-0 whitespace-nowrap text-sm">
          {open ? t('Show less') : t('Show more')}
          <ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} />
        </button>
      </div>

      <p className="mt-4 max-w-3xl text-[17px] leading-relaxed text-gray-800">{a.role}</p>

      {open && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h3 className="font-extrabold text-gray-900">{t('A day in the job')}</h3>
            <ol className="mt-3 space-y-3 border-l-2 border-dashed border-surface-border pl-5">
              {a.day.map((d) => (
                <li key={d.when} className="relative">
                  <span aria-hidden className="absolute -left-[27px] top-1 h-3 w-3 rounded-full bg-brand-400 ring-4 ring-white" />
                  <div className="text-xs font-extrabold uppercase tracking-wide text-brand-600">{d.when}</div>
                  <p className="font-semibold text-gray-800">{d.what}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-5">
            <Block icon={Users} title={t('You’ll work with')}>
              <Chips items={a.workWith} />
            </Block>
            <Block icon={Search} title={t('Job titles to search for')}>
              <Chips items={a.titles} strong />
            </Block>
            <Block icon={Heart} title={t('A good fit if')}>
              <ul className="space-y-1.5">
                {a.fit.map((f) => <li key={f} className="flex gap-2 font-semibold text-gray-800"><span aria-hidden className="text-mint-600">✓</span>{f}</li>)}
              </ul>
            </Block>
            <div className="rounded-2xl bg-brand-50 p-4 ring-2 ring-brand-100">
              <div className="flex items-center gap-2 font-extrabold text-brand-700"><Hammer className="h-4 w-4" /> {t('A first project')}</div>
              <p className="mt-1 font-semibold text-gray-800">{a.firstProject}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

function Block({ icon: Icon, title, children }: { icon: typeof Users; title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-2 flex items-center gap-2 font-extrabold text-gray-900"><Icon className="h-4 w-4 text-gray-500" /> {title}</h3>
      {children}
    </div>
  )
}

function Chips({ items, strong }: { items: string[]; strong?: boolean }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((x) => (
        <li key={x} className={cn('rounded-xl px-2.5 py-1 text-sm font-bold', strong ? 'bg-sun-50 text-gray-900 ring-2 ring-sun-100' : 'bg-surface text-gray-700 ring-2 ring-surface-border')}>{x}</li>
      ))}
    </ul>
  )
}
