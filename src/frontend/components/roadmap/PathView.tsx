'use client'

import { BadgeCheck, BookOpen, Check, Combine, Hammer, Layers, SkipForward, Sparkles, Star, Target } from 'lucide-react'
import Pip from '@/components/mascot/Pip'
import { ROADMAP_COLORS, currentNode, focusLabel, type Roadmap, type RoadmapNode, type RoadmapSection } from '@/lib/progress'
import { cn } from '@/lib/utils'
import { useT } from '@/lib/i18n'

// Horizontal offsets (in px) that make the path wind gently left and right.
const WIND = [0, 56, 84, 56, 0, -56, -84, -56]

export default function PathView({
  roadmap,
  onOpen,
}: {
  roadmap: Roadmap
  onOpen: (section: RoadmapSection, node: RoadmapNode) => void
}) {
  const current = currentNode(roadmap)
  const { t, td } = useT()
  const color = ROADMAP_COLORS[roadmap.color]
  let i = 0

  return (
    <div className="space-y-10">
      {roadmap.sections.map((section) => {
        // Optional topics nothing asks for stay on the full roadmap only.
        const nodes = section.nodes.filter((n) => !n.hidden)
        if (nodes.length === 0) return null
        const done = nodes.filter((n) => n.status === 'DONE' || n.known).length
        // Crossover: each section wears the color of the path it comes from.
        const from = section.origin && roadmap.paths?.find((p) => p.slug === section.origin!.roadmap)
        const sc = from ? ROADMAP_COLORS[from.color] : color
        const special = section.personal || section.kind === 'shared' || section.kind === 'bridges'
        return (
          <section key={section.slug} aria-labelledby={`sec-${section.slug}`}>
            <header className={cn(
              'flex items-center justify-between gap-4 rounded-3xl border-2 px-6 py-4',
              special ? 'border-dashed border-brand-300 bg-brand-50' : cn('border-surface-border', sc.soft),
            )}>
              <div>
                {section.origin && (
                  <div className={cn('mb-0.5 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide', sc.text)}>
                    <span className={cn('h-2 w-2 rounded-full', sc.bg)} /> {t(section.origin.title)}
                  </div>
                )}
                <h3 id={`sec-${section.slug}`} className="flex items-center gap-2 text-xl font-semibold text-gray-900">
                  {section.personal && <Sparkles className="h-5 w-5 text-brand-500" />}
                  {section.kind === 'shared' && <Layers className="h-5 w-5 text-brand-500" />}
                  {section.kind === 'bridges' && <Combine className="h-5 w-5 text-brand-500" />}
                  {t(section.title)}
                </h3>
                <p className="mt-0.5 text-sm font-semibold text-gray-700">{td(section.blurb)}</p>
              </div>
              <span className={cn('shrink-0 rounded-xl bg-white px-2.5 py-1 text-sm font-extrabold tabular', sc.text)}>
                {done}/{nodes.length}
              </span>
            </header>

            <ol className="mt-14 flex flex-col items-center gap-14">
              {nodes.map((node) => {
                const offset = WIND[i++ % WIND.length]
                const isCurrent = current?.node.slug === node.slug
                return (
                  <li key={node.slug} className="relative flex flex-col items-center" style={{ transform: `translateX(${offset}px)` }}>
                    {isCurrent && (
                      <>
                        <span className="absolute -top-11 z-10 animate-bob whitespace-nowrap rounded-xl border-2 border-surface-border bg-white px-3 py-1.5 text-sm font-extrabold text-brand-700 shadow-lift">
                          {node.status === 'IN_PROGRESS' ? t('Keep going') : t('Start')}
                          <span className="absolute -bottom-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-surface-border bg-white" />
                        </span>
                        <div className={cn('absolute top-0 hidden sm:block', offset > 0 ? '-left-32' : '-right-32')}>
                          <Pip size={84} bob />
                        </div>
                      </>
                    )}
                    <PathStep node={node} isCurrent={isCurrent} ledge={sc.ledge} bg={sc.bg} onClick={() => onOpen(section, node)} />
                    <span className={cn('mt-2.5 max-w-[11rem] text-center text-sm font-extrabold leading-tight', node.status === 'DONE' || node.known ? 'text-gray-500' : 'text-gray-800')}>
                      {t(node.title)}
                    </span>
                    {(node.refs?.length ?? 0) > 1 && (
                      <span className="mt-1 flex items-center gap-1 text-xs font-extrabold text-brand-700">
                        <Layers className="h-3.5 w-3.5" /> {t('Counts for {n} paths', { n: node.refs!.length })}
                      </span>
                    )}
                    {node.status !== 'DONE' && (node.known || (node.focus && !node.extra)) && (
                      <span className={cn('mt-1 flex items-center gap-1 text-xs font-extrabold', node.known ? 'text-mint-700' : 'text-coral-700')}>
                        {node.known ? <><BadgeCheck className="h-3.5 w-3.5" /> {t('You know this')}</> : <><Target className="h-3.5 w-3.5" /> {t(focusLabel(node))}</>}
                      </span>
                    )}
                  </li>
                )
              })}
            </ol>
          </section>
        )
      })}
    </div>
  )
}

function PathStep({
  node, isCurrent, ledge, bg, onClick,
}: {
  node: RoadmapNode
  isCurrent: boolean
  ledge: string
  bg: string
  onClick: () => void
}) {
  const size = node.optional ? 'h-16 w-16' : 'h-[76px] w-[76px]'
  let cls = 'bg-white border-2 border-surface-border text-gray-400'
  let style: React.CSSProperties = { ['--ledge' as string]: '#ddd0bd' }
  let icon = node.bridge ? <Hammer className="h-7 w-7" strokeWidth={2.4} /> : <BookOpen className="h-7 w-7" strokeWidth={2.4} />

  if (node.status === 'DONE') {
    cls = 'bg-mint-500 text-white'
    style = { ['--ledge' as string]: '#0f7d65' }
    icon = <Check className="h-8 w-8" strokeWidth={3.5} />
  } else if (node.known) {
    cls = 'bg-white border-2 border-dashed border-mint-400 text-mint-600'
    style = { ['--ledge' as string]: '#c9f2e6' }
    icon = <BadgeCheck className="h-8 w-8" strokeWidth={2.4} />
  } else if (node.status === 'SKIPPED') {
    cls = 'bg-surface-elevated border-2 border-surface-border text-gray-500'
    icon = <SkipForward className="h-6 w-6" strokeWidth={2.4} />
  } else if (isCurrent) {
    cls = cn(bg, 'text-white')
    style = { ['--ledge' as string]: ledge }
    icon = <Star className="h-8 w-8 fill-current" strokeWidth={2} />
  } else if (node.status === 'IN_PROGRESS') {
    cls = 'bg-sun-500 text-white'
    style = { ['--ledge' as string]: '#b07a00' }
  }

  const { t } = useT()
  const label = `${t(node.title)}${node.status === 'DONE' ? t(', done') : node.known ? t(', you already know this') : node.status === 'SKIPPED' ? t(', skipped') : isCurrent ? t(', next up') : ''}`

  return (
    <span className="relative">
      {isCurrent && <span aria-hidden className="absolute inset-0 rounded-full animate-pulse-ring" />}
    <button
      onClick={onClick}
      aria-label={label}
      style={style}
      className={cn(
        'relative grid place-items-center rounded-full shadow-[0_6px_0_0_var(--ledge)] transition-[transform,box-shadow] duration-100',
        'hover:brightness-105 active:translate-y-[5px] active:shadow-[0_1px_0_0_var(--ledge)]',
        size, cls,
      )}
    >
      {icon}
    </button>
    </span>
  )
}
