'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, ChevronRight, Combine, Plus, Target } from 'lucide-react'
import { appsApi } from '@/lib/api'
import { useAuthStore } from '@/store/auth'
import {
  CROSSOVER, currentNode, findTopic, topicKey, useProgress, useRoadmap, useRoadmaps, useSetPaths, ROADMAP_COLORS,
  type Progress, type Roadmap, type RoadmapNode,
} from '@/lib/progress'
import PersonalBar from '@/components/roadmap/PersonalBar'
import { rich, useT, type Vars } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { PipSays, type PipMood } from '@/components/mascot/Pip'
import PathView from '@/components/roadmap/PathView'
import NodeDrawer from '@/components/roadmap/NodeDrawer'
import Flame from '@/components/progress/Flame'
import WeekStrip from '@/components/progress/WeekStrip'
import QuestList from '@/components/progress/QuestList'

const PIPELINE = [
  { stage: 'APPLIED', label: 'Applied' },
  { stage: 'SCREENING', label: 'Screening' },
  { stage: 'INTERVIEWING', label: 'Interviews' },
  { stage: 'OFFER', label: 'Offers' },
]

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning, {name}' : h < 18 ? 'Good afternoon, {name}' : 'Good evening, {name}'
}

type T = (s: string, vars?: Vars) => string

function pipLine(t: T, p: Progress, name: string, roadmap: Roadmap | undefined, next: RoadmapNode | undefined): [PipMood, React.ReactNode] {
  if (roadmap && !next) return ['cheer', rich(t('You finished the whole <b>{title}</b> roadmap. Pick a new one below.', { title: t(roadmap.title) }))]
  if (p.streakAtRisk) return ['sleepy', rich(t('Your <b>{n}-day streak</b> ends at midnight. One small step keeps it going.', { n: p.streak }))]
  if (p.todayXp >= p.dailyGoal) return ['cheer', t('Daily goal done! Anything more today is a bonus.')]
  if (p.xp === 0 && next) return ['happy', rich(t('Welcome, {name}! Your first step is <b>{title}</b>. Tap the star to start.', { name, title: t(next.title) }))]
  if (next) return ['happy', rich(t('Next up: <b>{title}</b>. {n} XP to your daily goal.', { title: t(next.title), n: p.dailyGoal - p.todayXp }))]
  return ['thinking', t('Let’s pick a roadmap for you.')]
}

export default function HomePage() {
  const { user } = useAuthStore()
  const { t, tn, td } = useT()
  const { data: progress } = useProgress()
  const { data: roadmaps } = useRoadmaps()
  const activeSlug = progress?.activeRoadmap ?? 'job-search'
  const { data: roadmap } = useRoadmap(progress ? activeSlug : null)
  // Keyed by topic so the drawer follows a stack switch and fresh status.
  const [open, setOpen] = useState<string | null>(null)

  const setPaths = useSetPaths()
  // Home shows the roadmaps the user follows, and their crossover.
  const followed = (roadmaps ?? []).filter((r) => progress?.paths.includes(r.slug))

  const { data: stats } = useQuery({
    queryKey: ['app-stats'],
    queryFn: () => appsApi.stats().then((r) => r.data),
  })

  const opened = open ? findTopic(roadmap, open) : null

  if (!progress) return <div className="p-8 text-gray-500">{t('Loading your path…')}</div>

  const next = currentNode(roadmap)
  const firstName = (user?.name ?? '').split(' ')[0] || t('friend')
  const [mood, line] = pipLine(t, progress, firstName, roadmap, next?.node)

  return (
    <div className="mx-auto flex max-w-6xl gap-10 px-4 pb-28 pt-6 sm:px-8 sm:pt-8">
      <div className="min-w-0 flex-1">
        <h1 className="page-title">{t(greeting(), { name: firstName })}</h1>
        <PipSays mood={mood} className="mt-5">{line}</PipSays>

        {next && roadmap && (
          <button
            onClick={() => setOpen(topicKey(next.node))}
            className="group mt-6 flex w-full flex-col items-stretch gap-4 rounded-3xl sm:flex-row sm:items-center sm:gap-5 border-2 border-surface-border bg-white p-5 text-left transition-colors hover:border-brand-200"
          >
            <div className="min-w-0 flex-1">
              <div className="text-sm font-extrabold text-gray-500">{next.section.origin ? `${t(next.section.origin.title)} · ` : roadmap.paths ? '' : `${t(roadmap.title)} · `}{t(next.section.title)}</div>
              <div className="mt-1 font-display text-2xl font-semibold text-gray-900">{t(next.node.title)}</div>
              <p className="mt-1 line-clamp-2 text-gray-600">{next.node.summary}</p>
              {next.node.reason && (
                <p className="mt-2 flex items-center gap-1.5 text-sm font-extrabold text-coral-700">
                  <Target className="h-4 w-4" /> {td(next.node.reason)}
                </p>
              )}
            </div>
            <span className="btn-primary shrink-0 justify-center">
              {next.node.status === 'IN_PROGRESS' ? t('Continue') : t('Start')} · +{next.node.xp} XP
            </span>
          </button>
        )}

        {roadmaps && (
          <div className="mt-8 flex flex-wrap items-center gap-2" role="group" aria-label={t('Choose your path')}>
            {followed.length >= 2 && (
              <button
                onClick={() => activeSlug !== CROSSOVER && setPaths.mutate({ activeRoadmap: CROSSOVER })}
                aria-pressed={activeSlug === CROSSOVER}
                className={cn(
                  'flex items-center gap-2 rounded-2xl border-2 px-3.5 py-2 text-sm font-extrabold transition-colors',
                  activeSlug === CROSSOVER ? 'border-brand-300 bg-brand-50 text-brand-700' : 'border-surface-border bg-white text-gray-600 hover:text-gray-900',
                )}
              >
                <Combine className="h-4 w-4" /> {t('Crossover')}
              </button>
            )}
            {followed.map((r) => {
              const active = r.slug === activeSlug
              return (
                <button
                  key={r.slug}
                  onClick={() => !active && setPaths.mutate({ activeRoadmap: r.slug })}
                  aria-pressed={active}
                  className={cn(
                    'flex items-center gap-2 rounded-2xl border-2 px-3.5 py-2 text-sm font-extrabold transition-colors',
                    active ? 'border-brand-300 bg-brand-50 text-brand-700' : 'border-surface-border bg-white text-gray-600 hover:text-gray-900',
                  )}
                >
                  <span className={cn('h-2.5 w-2.5 rounded-full', ROADMAP_COLORS[r.color].bg)} />
                  {t(r.title)}
                  <span className="font-bold text-gray-500 tabular">{r.done}/{r.total}</span>
                </button>
              )
            })}
            <Link href="/roadmaps" className="flex items-center gap-1.5 rounded-2xl border-2 border-dashed border-brand-300 px-3.5 py-2 text-sm font-extrabold text-brand-700 hover:bg-brand-50">
              <Plus className="h-4 w-4" /> {t('Add a path')}
            </Link>
            <Link href={`/roadmaps/${activeSlug}`} className="btn-ghost text-sm sm:ml-auto">
              {t('See as roadmap')} <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        <div className="mt-8">
          {roadmap ? (
            <>
              <PersonalBar roadmap={roadmap} className="mb-8" />
              <PathView roadmap={roadmap} onOpen={(_, node) => setOpen(topicKey(node))} />
            </>
          ) : (
            <div className="h-64 animate-pulse rounded-3xl bg-surface-elevated" />
          )}
        </div>
      </div>

      <aside className="sticky top-24 hidden w-[340px] shrink-0 space-y-5 self-start lg:block">
        <section id="streak" className="card p-5">
          <div className="flex items-center gap-3">
            <Flame lit={progress.activeToday} size={40} className={cn(progress.activeToday && 'animate-flicker')} />
            <div>
              <h2 className="text-2xl font-semibold text-gray-900 tabular">
                {tn(progress.streak, '{n} day', '{n} days')}
              </h2>
              <p className="text-sm font-bold text-gray-500">
                {progress.activeToday
                  ? t('Streak lit for today')
                  : progress.streakAtRisk ? t('Do one thing today to keep it') : t('Do one thing today to start one')}
              </p>
            </div>
          </div>
          <div className="mt-5"><WeekStrip week={progress.week} /></div>
          {progress.longestStreak > 0 && (
            <p className="mt-4 text-sm font-semibold text-gray-500">{tn(progress.longestStreak, 'Longest streak: {n} day', 'Longest streak: {n} days')}</p>
          )}
        </section>

        <section className="card p-5">
          <h2 className="text-xl font-semibold text-gray-900">{t('Daily quests')}</h2>
          <div className="mt-4"><QuestList quests={progress.quests} /></div>
        </section>

        <section className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">{t('Your pipeline')}</h2>
            <Link href="/tracker" className="text-sm font-extrabold text-brand-600 hover:text-brand-700">{t('Open')}</Link>
          </div>
          <ol className="mt-4 flex items-center">
            {PIPELINE.map((s, idx) => {
              const n = stats?.byStage?.[s.stage] ?? 0
              return (
                <li key={s.stage} className="flex flex-1 items-center">
                  <div className="flex flex-1 flex-col items-center">
                    <span className={cn(
                      'grid h-11 w-11 place-items-center rounded-full font-display text-lg font-semibold tabular',
                      n > 0 ? 'bg-brand-500 text-white' : 'bg-surface-elevated text-gray-500 ring-2 ring-surface-border',
                    )}>{n}</span>
                    <span className="mt-1.5 text-xs font-extrabold text-gray-600">{t(s.label)}</span>
                  </div>
                  {idx < PIPELINE.length - 1 && <ArrowRight className="mb-5 h-4 w-4 shrink-0 text-gray-300" />}
                </li>
              )
            })}
          </ol>
          <p className="mt-4 text-sm font-semibold text-gray-600">
            {t('Every stage an application reaches earns XP, up to 100 for an accepted offer.')}
          </p>
        </section>
      </aside>

      {opened && roadmap && (
        <NodeDrawer roadmap={roadmap} section={opened.section} node={opened.node} onClose={() => setOpen(null)} />
      )}
    </div>
  )
}
