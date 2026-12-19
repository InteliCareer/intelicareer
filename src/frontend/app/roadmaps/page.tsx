'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeftRight, BadgeCheck, Briefcase, Check, Combine, Plus, Sparkles, Target, X } from 'lucide-react'
import { CROSSOVER, ROADMAP_COLORS, useCombos, useProgress, useRoadmaps, useSetPaths, type Combo, type RoadmapSummary } from '@/lib/progress'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export default function RoadmapsPage() {
  const router = useRouter()
  const { t, locale } = useT()
  const { data: roadmaps } = useRoadmaps()
  const { data: progress } = useProgress()
  const { data: combos } = useCombos()
  const setPaths = useSetPaths()

  const paths = progress?.paths ?? []
  const bySlug = new Map((roadmaps ?? []).map((r) => [r.slug, r]))
  const follow = (slug: string) => setPaths.mutate({ paths: paths.includes(slug) ? paths.filter((p) => p !== slug) : [...paths, slug] })
  const studyTogether = (list: string[]) =>
    setPaths.mutate({ paths: list, activeRoadmap: CROSSOVER }, { onSuccess: () => router.push(`/roadmaps/${CROSSOVER}`) })

  // Followed roadmaps first, in the order they were picked.
  const ordered = [...(roadmaps ?? [])].sort((a, b) => {
    const ia = paths.indexOf(a.slug), ib = paths.indexOf(b.slug)
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib)
  })

  return (
    <div className="mx-auto max-w-5xl px-4 pb-28 pt-6 sm:px-8 sm:pt-8">
      <h1 className="page-title">{t('Roadmaps')}</h1>
      <p className="page-sub max-w-2xl">
        {t('Follow one path or several. Each one adapts to you: it skips what your resume shows you know and puts first what employers ask for. Follow two or more and study them together as one plan.')}
      </p>

      {/* Your paths */}
      <section aria-labelledby="your-paths" className="mt-6 rounded-3xl border-2 border-surface-border bg-white p-5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="your-paths" className="mr-1 text-lg font-semibold text-gray-900">{t('Your paths')}</h2>
          {paths.length === 0 && <span className="text-sm font-semibold text-gray-500">{t('None yet. Follow a roadmap below.')}</span>}
          {paths.map((slug) => {
            const r = bySlug.get(slug)
            if (!r) return null
            return (
              <span key={slug} className="inline-flex items-center gap-1.5 rounded-xl border-2 border-surface-border bg-surface py-1 pl-2.5 pr-1 text-sm font-extrabold text-gray-800">
                <span className={cn('h-2.5 w-2.5 rounded-full', ROADMAP_COLORS[r.color].bg)} /> {t(r.title)}
                <button onClick={() => follow(slug)} disabled={setPaths.isPending} className="rounded-lg p-1 text-gray-500 hover:bg-white hover:text-coral-700" aria-label={t('Stop following {name}', { name: t(r.title) })}>
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            )
          })}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {paths.length >= 2 ? (
            <>
              <button onClick={() => studyTogether(paths)} disabled={setPaths.isPending} className="btn-primary">
                <Combine className="h-4 w-4" /> {t('Study them together')}
              </button>
              <p className="text-sm font-semibold text-gray-600">{t('One plan: shared topics once, every path’s basics first, and projects that join them.')}</p>
            </>
          ) : (
            <p className="text-sm font-semibold text-gray-600">{t('Follow two or more roadmaps to combine them into one crossover plan.')}</p>
          )}
        </div>
      </section>

      {/* Combos */}
      {combos && combos.length > 0 && (
        <section aria-labelledby="combos" className="mt-8">
          <h2 id="combos" className="flex items-center gap-2 text-xl font-semibold text-gray-900"><Sparkles className="h-5 w-5 text-brand-500" /> {t('Combinations that work well')}</h2>
          <p className="mt-1 text-sm font-semibold text-gray-600">{t('Two paths that add up to a profile companies hire juniors for.')}</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {combos.slice(0, 4).map((c) => (
              <ComboCard key={c.paths.join('+')} combo={c} bySlug={bySlug} following={c.paths.every((p) => paths.includes(p))}
                busy={setPaths.isPending} onPick={() => studyTogether(Array.from(new Set([...paths, ...c.paths])))} locale={locale} />
            ))}
          </ul>
        </section>
      )}

      {/* All roadmaps */}
      <h2 className="mt-10 text-xl font-semibold text-gray-900">{t('All roadmaps')}</h2>
      <ul className="mt-4 space-y-4">
        {ordered.map((r) => {
          const c = ROADMAP_COLORS[r.color]
          const pct = r.total ? Math.round((r.done / r.total) * 100) : 0
          const followed = paths.includes(r.slug)
          return (
            <li key={r.slug} className="flex items-stretch overflow-hidden rounded-3xl border-2 border-surface-border bg-white">
              <div className={cn('w-3 shrink-0', c.bg)} />
              <div className="flex flex-1 flex-wrap items-center gap-x-8 gap-y-4 p-6">
                <div className="min-w-[16rem] flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-2xl font-semibold text-gray-900">{t(r.title)}</h3>
                    {followed && <span className="badge bg-brand-100 text-brand-700">{t('Following')}</span>}
                  </div>
                  <p className="mt-1 line-clamp-2 text-gray-600">{r.about ? r.about[locale] ?? r.about.en : t(r.tagline)}</p>
                  <PersonalLine r={r} />
                  <div className="mt-4 flex items-center gap-3">
                    <div className="h-3 flex-1 overflow-hidden rounded-full bg-surface-border">
                      <div className={cn('h-full rounded-full', c.bg)} style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-sm font-extrabold text-gray-600 tabular">{t('{a} of {b} topics', { a: r.done, b: r.total })}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => follow(r.slug)} disabled={setPaths.isPending} aria-pressed={followed}
                    className="btn-secondary">
                    {followed ? <><Check className="h-4 w-4 text-mint-600" /> {t('Following')}</> : <><Plus className="h-4 w-4" /> {t('Follow')}</>}
                  </button>
                  <Link href={`/roadmaps/${r.slug}`} className="btn-primary">{t('Open')}</Link>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function ComboCard({ combo, bySlug, following, busy, onPick, locale }: {
  combo: Combo; bySlug: Map<string, RoadmapSummary>; following: boolean; busy: boolean; onPick: () => void; locale: 'en' | 'pt-BR'
}) {
  const { t } = useT()
  return (
    <li className="flex flex-col rounded-3xl border-2 border-surface-border bg-white p-5">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-lg font-semibold text-gray-900">{combo.title[locale] ?? combo.title.en}</h3>
        {combo.apps > 0 && <span className="badge gap-1 bg-coral-100 text-coral-700"><Target className="h-3.5 w-3.5" /> {t('Fits your applications')}</span>}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {combo.paths.map((p, i) => {
          const r = bySlug.get(p)
          return r ? (
            <span key={p} className="inline-flex items-center gap-1.5 text-sm font-extrabold text-gray-700">
              {i > 0 && <span className="text-gray-400">×</span>}
              <span className={cn('h-2.5 w-2.5 rounded-full', ROADMAP_COLORS[r.color].bg)} /> {t(r.title)}
            </span>
          ) : null
        })}
      </div>
      <p className="mt-2 flex-1 text-sm font-semibold text-gray-600">{combo.why[locale] ?? combo.why.en}</p>
      <button onClick={onPick} disabled={busy} className={cn('mt-4 self-start', following ? 'btn-secondary' : 'btn-primary')}>
        <ArrowLeftRight className="h-4 w-4" /> {following ? t('Open the crossover') : t('Follow both and combine')}
      </button>
    </li>
  )
}

function PersonalLine({ r }: { r: RoadmapSummary }) {
  const { t } = useT()
  const { known, focus, applications } = r.personal
  const items: { icon: typeof Check; text: string; cls: string }[] = []
  if (r.slug !== 'job-search' && applications.matching > 0) {
    items.push({ icon: Briefcase, text: t('{n} of your applications fit', { n: applications.matching }), cls: 'text-gray-700' })
  }
  if (known > 0) items.push({ icon: BadgeCheck, text: t('{n} you already know', { n: known }), cls: 'text-mint-700' })
  if (focus > 0) items.push({ icon: Target, text: t('{n} in focus', { n: focus }), cls: 'text-coral-700' })
  if (r.stacks.length > 0) items.push({ icon: ArrowLeftRight, text: r.stacks.map((s) => t(s)).join(', '), cls: 'text-brand-700' })
  if (items.length === 0) return null
  return (
    <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm font-extrabold">
      {items.map(({ icon: Icon, text, cls }) => (
        <li key={text} className={cn('flex items-center gap-1.5', cls)}><Icon className="h-4 w-4" /> {text}</li>
      ))}
    </ul>
  )
}
