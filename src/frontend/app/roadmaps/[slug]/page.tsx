'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowLeft, ArrowLeftRight, BadgeCheck, Check, Clock, SkipForward, Sparkles, Target } from 'lucide-react'
import { findTopic, topicKey, useRoadmap, ROADMAP_COLORS, type Roadmap, type RoadmapNode, type RoadmapSection } from '@/lib/progress'
import PersonalBar from '@/components/roadmap/PersonalBar'
import RoleAbout from '@/components/roadmap/RoleAbout'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import NodeDrawer from '@/components/roadmap/NodeDrawer'

export default function RoadmapPage({ params }: { params: { slug: string } }) {
  const { data: roadmap, isError } = useRoadmap(params.slug)
  const [open, setOpen] = useState<string | null>(null)
  const { t } = useT()

  if (isError) {
    return (
      <div className="mx-auto max-w-3xl px-8 pt-10">
        <h1 className="page-title">{t('We could not find that roadmap')}</h1>
        <Link href="/roadmaps" className="btn-primary mt-6">{t('Back to roadmaps')}</Link>
      </div>
    )
  }
  if (!roadmap) return <div className="p-8 text-gray-500">{t('Loading roadmap…')}</div>

  const c = ROADMAP_COLORS[roadmap.color]
  const nodes = roadmap.sections.flatMap((s) => s.nodes)
  const done = nodes.filter((n) => n.status === 'DONE').length
  const pct = Math.round((done / nodes.length) * 100)
  const opened = open ? findTopic(roadmap, open) : null

  return (
    <div className="mx-auto max-w-5xl px-4 pb-28 pt-6 sm:px-8">
      <Link href="/roadmaps" className="btn-ghost -ml-3 text-sm"><ArrowLeft className="h-4 w-4" /> {t('All roadmaps')}</Link>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-6">
        <div>
          {roadmap.paths ? (
            <>
              <h1 className="font-display text-4xl font-semibold text-gray-900">{t('Your crossover plan')}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {roadmap.paths.map((p, i) => (
                  <span key={p.slug} className="inline-flex items-center gap-2 font-extrabold text-gray-700">
                    {i > 0 && <span className="text-gray-400">×</span>}
                    <Link href={`/roadmaps/${p.slug}`} className="inline-flex items-center gap-1.5 rounded-xl border-2 border-surface-border bg-white px-2.5 py-1 hover:border-brand-200">
                      <span className={cn('h-2.5 w-2.5 rounded-full', ROADMAP_COLORS[p.color].bg)} /> {t(p.title)}
                    </Link>
                  </span>
                ))}
              </div>
              <p className="page-sub">{roadmap.tagline}</p>
            </>
          ) : (
            <>
              <h1 className="font-display text-4xl font-semibold text-gray-900">{t('{title} roadmap', { title: t(roadmap.title) })}</h1>
              <p className="page-sub">{t(roadmap.tagline)}</p>
            </>
          )}
        </div>
        <div className="w-full max-w-xs">
          <div className="flex justify-between text-sm font-extrabold text-gray-600">
            <span>{t('{n}% done', { n: pct })}</span>
            <span className="tabular">{done}/{nodes.length}</span>
          </div>
          <div className="mt-1.5 h-3.5 overflow-hidden rounded-full bg-surface-border">
            <div className={cn('h-full rounded-full transition-[width] duration-700', c.bg)} style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      {roadmap.about && <RoleAbout about={roadmap.about} title={roadmap.title} className="mt-6" />}
      <PersonalBar roadmap={roadmap} className="mt-6" />

      <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-bold text-gray-600" aria-label={t('Legend')}>
        <li className="flex items-center gap-2"><span className="h-4 w-4 rounded-md border-2 border-mint-400 bg-mint-50" /> {t('Done')}</li>
        <li className="flex items-center gap-2"><span className="h-4 w-4 rounded-md border-2 border-sun-500 bg-sun-50" /> {t('In progress')}</li>
        <li className="flex items-center gap-2"><span className="h-4 w-4 rounded-md border-2 border-surface-border bg-surface-elevated" /> {t('Skipped')}</li>
        <li className="flex items-center gap-2"><span className="h-4 w-4 rounded-md border-2 border-dashed border-gray-400 bg-white" /> {t('Optional')}</li>
        <li className="flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-mint-600" /> {t('You know this')}</li>
        <li className="flex items-center gap-2"><Target className="h-4 w-4 text-coral-600" /> {t('Focus for you')}</li>
        <li className="flex items-center gap-2"><ArrowLeftRight className="h-4 w-4 text-brand-600" /> {t('Stack you can switch')}</li>
      </ul>

      {/* The tree: a spine down the middle, each section on it, topics branching left and right. */}
      <div className="relative mt-10">
        <div aria-hidden className="absolute bottom-0 left-1/2 top-0 hidden w-1 -translate-x-1/2 rounded-full md:block" style={{ background: c.hex, opacity: 0.35 }} />
        {roadmap.sections.map((section) => {
          const left = section.nodes.filter((_, i) => i % 2 === 0)
          const right = section.nodes.filter((_, i) => i % 2 === 1)
          const pick = (node: RoadmapNode) => setOpen(topicKey(node))
          return (
            <section key={section.slug} className="relative grid grid-cols-1 items-center gap-3 py-6 md:grid-cols-[1fr_220px_1fr] md:gap-0">
              <div className="relative order-2 flex flex-col gap-3 md:order-1 md:items-end md:before:absolute md:before:bottom-[23px] md:before:right-0 md:before:top-[23px] md:before:border-r-2 md:before:border-dashed md:before:border-gray-300">
                {left.map((n) => (
                  <div key={n.slug} className="flex items-center">
                    <TopicPill node={n} onClick={() => pick(n)} />
                    <span aria-hidden className="hidden w-10 border-t-2 border-dashed border-gray-300 md:block" />
                  </div>
                ))}
              </div>
              <SectionBox section={section} {...sectionColor(roadmap, section)} />
              <div className="relative order-3 flex flex-col gap-3 md:items-start md:before:absolute md:before:bottom-[23px] md:before:left-0 md:before:top-[23px] md:before:border-l-2 md:before:border-dashed md:before:border-gray-300">
                {right.map((n) => (
                  <div key={n.slug} className="flex items-center">
                    <span aria-hidden className="hidden w-10 border-t-2 border-dashed border-gray-300 md:block" />
                    <TopicPill node={n} onClick={() => pick(n)} />
                  </div>
                ))}
              </div>
            </section>
          )
        })}
      </div>

      {opened && (
        <NodeDrawer roadmap={roadmap} section={opened.section} node={opened.node} onClose={() => setOpen(null)} />
      )}
    </div>
  )
}

// Crossover sections take the color of the roadmap they come from.
function sectionColor(roadmap: Roadmap, section: RoadmapSection) {
  if (section.personal || section.kind === 'shared' || section.kind === 'bridges') return { hex: '#7c4dff', ledge: '#4520a3' }
  const from = section.origin && roadmap.paths?.find((p) => p.slug === section.origin!.roadmap)
  const c = ROADMAP_COLORS[from ? from.color : roadmap.color]
  return { hex: c.hex, ledge: c.ledge }
}

function SectionBox({ section, hex, ledge }: { section: RoadmapSection; hex: string; ledge: string }) {
  const { t } = useT()
  const done = section.nodes.filter((n) => n.status === 'DONE').length
  const complete = done === section.nodes.length
  return (
    <div
      className="relative z-10 order-1 rounded-2xl border-2 bg-white px-4 py-3 text-center shadow-ledge md:order-2"
      style={{ borderColor: hex, ['--ledge' as string]: ledge }}
    >
      {section.origin && <div className="text-xs font-extrabold uppercase tracking-wide" style={{ color: hex }}>{t(section.origin.title)}</div>}
      <h2 className="flex items-center justify-center gap-1.5 text-lg font-semibold leading-tight text-gray-900">
        {section.personal && <Sparkles className="h-4 w-4 text-brand-500" />}
        {t(section.title)}
      </h2>
      <div className="mt-1 text-xs font-extrabold text-gray-500 tabular">
        {complete ? t('Complete') : t('{a} of {b}', { a: done, b: section.nodes.length })}
      </div>
    </div>
  )
}

function TopicPill({ node, onClick }: { node: RoadmapNode; onClick: () => void }) {
  const { t } = useT()
  const styles = {
    TODO: 'bg-white border-surface-border text-gray-800 hover:border-brand-300',
    IN_PROGRESS: 'bg-sun-50 border-sun-500 text-gray-900',
    DONE: 'bg-mint-50 border-mint-400 text-gray-500',
    SKIPPED: 'bg-surface-elevated border-surface-border text-gray-500',
  }[node.status]
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2.5 rounded-2xl border-2 px-4 py-2.5 text-left font-extrabold transition-colors md:w-64',
        styles,
        node.optional && node.status === 'TODO' && 'border-dashed border-gray-400',
        node.hidden && 'opacity-70',
        node.known && node.status === 'TODO' && 'border-mint-400 border-dashed bg-white text-gray-600',
      )}
    >
      {node.status === 'DONE' && <Check className="h-4 w-4 shrink-0 text-mint-600" strokeWidth={3.5} />}
      {node.status === 'TODO' && node.known && <BadgeCheck className="h-4 w-4 shrink-0 text-mint-600" strokeWidth={2.6} />}
      {node.status === 'TODO' && !node.known && node.focus && <Target className="h-4 w-4 shrink-0 text-coral-600" strokeWidth={2.6} />}
      {node.status === 'IN_PROGRESS' && <Clock className="h-4 w-4 shrink-0 text-sun-700" strokeWidth={3} />}
      {node.status === 'SKIPPED' && <SkipForward className="h-4 w-4 shrink-0" strokeWidth={2.6} />}
      <span className={cn('flex-1', node.status === 'DONE' && 'line-through decoration-2')}>{t(node.title)}</span>
      {node.choice && node.choice.options.length > 1 && <ArrowLeftRight className="h-4 w-4 shrink-0 text-brand-500" aria-label={t('Stack you can switch')} />}
      <span className="text-xs font-bold text-gray-500 tabular">+{node.xp}</span>
    </button>
  )
}
