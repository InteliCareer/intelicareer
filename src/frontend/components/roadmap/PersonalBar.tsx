'use client'

import Link from 'next/link'
import { BarChart3, Briefcase, FileText, Plus } from 'lucide-react'
import type { Roadmap } from '@/lib/progress'
import { cn } from '@/lib/utils'
import { useT } from '@/lib/i18n'

// What this roadmap was shaped by, with a way to add whatever is missing.
export default function PersonalBar({ roadmap, className }: { roadmap: Roadmap; className?: string }) {
  const { t, tn } = useT()
  const { resume, applications, market, known, focus, hidden } = roadmap.personal
  const technical = roadmap.slug !== 'job-search'

  const summary: string[] = []
  if (known > 0) summary.push(tn(known, 'You already know {n} topic, so your path skips it.', 'You already know {n} topics, so your path skips them.'))
  if (focus > 0) {
    summary.push(technical
      ? tn(focus, '{n} topic is in focus because your applications or the market ask for it.', '{n} topics are in focus because your applications or the market ask for them.')
      : tn(focus, '{n} topic is in focus because your applications are at that stage.', '{n} topics are in focus because your applications are at that stage.'))
  }
  if (hidden > 0) summary.push(tn(hidden, '{n} optional topic nothing asks for is left off the path.', '{n} optional topics nothing asks for are left off the path.'))

  return (
    <section aria-label={t('How this roadmap is personalized')} className={cn('rounded-3xl border-2 border-surface-border bg-white p-5', className)}>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-1 text-lg font-semibold text-gray-900">{t('Shaped by you')}</h2>

        {technical && (resume.readable ? (
          <Chip href="/profile?tab=resume" icon={FileText}>{tn(resume.skills, 'Resume · {n} skill', 'Resume · {n} skills')}</Chip>
        ) : resume.uploaded ? (
          <Chip href="/profile?tab=resume" icon={FileText} missing>{t('We couldn’t read your resume')}</Chip>
        ) : (
          <Chip href="/profile?tab=resume" icon={Plus} missing>{t('Add your resume')}</Chip>
        ))}

        {applications.total > 0 ? (
          <Chip href="/tracker" icon={Briefcase}>{tn(applications.total, '{n} application', '{n} applications')}</Chip>
        ) : (
          <Chip href="/tracker" icon={Plus} missing>{t('Log an application')}</Chip>
        )}

        {technical && market.jobs > 0 && (
          <Chip href="/market" icon={BarChart3}>{roadmap.paths ? t('{n} jobs for your paths', { n: market.jobs }) : t('{n} {area} jobs', { n: market.jobs, area: t(roadmap.title) })}</Chip>
        )}
      </div>

      <p className="mt-3 text-sm font-semibold text-gray-600">
        {summary.length ? summary.join(' ') : technical
          ? t('Add your resume and applications and this roadmap adapts: it skips what you know and puts what employers ask for first.')
          : t('Log your applications and the topics for the stage you’re at come to the front.')}
        {technical && applications.total > 0 && applications.withSkills < applications.total && (
          <> {t('Paste the job description into an application for sharper picks.')}</>
        )}
      </p>
    </section>
  )
}

function Chip({ href, icon: Icon, missing, children }: { href: string; icon: typeof FileText; missing?: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-xl border-2 px-2.5 py-1 text-sm font-extrabold transition-colors',
        missing
          ? 'border-dashed border-brand-300 text-brand-700 hover:bg-brand-50'
          : 'border-surface-border bg-surface text-gray-700 hover:border-brand-200 hover:text-brand-700',
      )}
    >
      <Icon className="h-4 w-4" /> {children}
    </Link>
  )
}
