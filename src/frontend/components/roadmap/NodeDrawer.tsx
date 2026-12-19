'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { ArrowUpRight, BadgeCheck, Check, Clock, Combine, Layers, RotateCcw, SkipForward, Sparkles, Target, X } from 'lucide-react'
import {
  useChooseStack, useSetNodeStatus, KNOWN_LABEL, ROADMAP_COLORS,
  type ChoiceOption, type NodeStatus, type Roadmap, type RoadmapNode, type RoadmapSection,
} from '@/lib/progress'
import { cn } from '@/lib/utils'
import { useT } from '@/lib/i18n'

export default function NodeDrawer({
  roadmap,
  section,
  node,
  onClose,
}: {
  roadmap: Roadmap
  section: RoadmapSection
  node: RoadmapNode
  onClose: () => void
}) {
  const setStatus = useSetNodeStatus(roadmap.slug)
  // In a crossover, stack choices are saved on the roadmap the topic is from.
  const choose = useChooseStack(node.origin?.roadmap ?? roadmap.slug)
  const { t, td } = useT()
  const closeRef = useRef<HTMLButtonElement>(null)
  const color = ROADMAP_COLORS[roadmap.color]

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function mark(status: NodeStatus) {
    setStatus.mutate({ node: node.slug, status }, {
      onSuccess: () => { if (status === 'DONE') onClose() },
    })
  }

  const done = node.status === 'DONE'

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <button aria-label={t('Close')} className="absolute inset-0 bg-ink/25 backdrop-blur-[2px]" onClick={onClose} tabIndex={-1} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="node-title"
        className="relative flex h-full w-full max-w-md animate-rise flex-col overflow-y-auto border-l-2 border-surface-border bg-surface"
      >
        <div className={cn('h-2 shrink-0', color.bg)} />
        <div className="flex-1 p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="node-title" className="text-3xl font-semibold leading-tight text-gray-900">{t(node.title)}</h2>
              <p className="mt-1.5 text-sm font-bold text-gray-500">
                {section.origin ? t(section.origin.title) : t(roadmap.title)} · {t(section.title)}
              </p>
            </div>
            <button ref={closeRef} onClick={onClose} className="btn-ghost -mr-2 -mt-1 p-2" aria-label={t('Close topic')}>
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="badge bg-sun-100 px-2.5 py-1 text-sun-700">+{node.xp} XP</span>
            {node.bridge && <span className="badge gap-1 bg-brand-100 px-2.5 py-1 text-brand-700"><Combine className="h-3.5 w-3.5" /> {t('Crossover project')}</span>}
            {(node.refs?.length ?? 0) > 1 && <span className="badge gap-1 bg-brand-100 px-2.5 py-1 text-brand-700"><Layers className="h-3.5 w-3.5" /> {t('Counts for {n} paths', { n: node.refs!.length })}</span>}
            {node.extra && <span className="badge gap-1 bg-brand-100 px-2.5 py-1 text-brand-700"><Sparkles className="h-3.5 w-3.5" /> {t('Picked for you')}</span>}
            {node.focus && !done && !node.extra && <span className="badge gap-1 bg-coral-100 px-2.5 py-1 text-coral-700"><Target className="h-3.5 w-3.5" /> {t('Focus')}</span>}
            {node.known && <span className="badge gap-1 bg-mint-100 px-2.5 py-1 text-mint-700"><BadgeCheck className="h-3.5 w-3.5" /> {t('You know this')}</span>}
            {node.optional && <span className="badge bg-surface-elevated px-2.5 py-1 text-gray-600">{t('Optional')}</span>}
            {node.status === 'IN_PROGRESS' && <span className="badge bg-brand-100 px-2.5 py-1 text-brand-700">{t('In progress')}</span>}
            {node.status === 'SKIPPED' && <span className="badge bg-surface-elevated px-2.5 py-1 text-gray-600">{t('Skipped')}</span>}
            {done && <span className="badge bg-mint-100 px-2.5 py-1 text-mint-700">{t('Done')}</span>}
          </div>

          <p className="mt-6 text-[17px] leading-relaxed text-gray-800">{node.summary}</p>

          {(node.refs?.length ?? 0) > 1 && (
            <div className="mt-5 flex gap-3 rounded-2xl bg-brand-50 px-4 py-3 ring-2 ring-brand-100">
              <Layers className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
              <p className="text-sm font-semibold text-gray-800">
                {t('Shared by your paths: {list}. Learn it once and it counts on each of them.', {
                  list: node.refs!.map((r) => t(roadmap.paths?.find((p) => p.slug === r.roadmap)?.title ?? r.roadmap)).join(', '),
                })}
              </p>
            </div>
          )}

          {node.known && (
            <div className="mt-5 flex gap-3 rounded-2xl bg-mint-50 px-4 py-3 ring-2 ring-mint-100">
              <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-mint-600" />
              <p className="text-sm font-semibold text-gray-800">
                <strong>{t(KNOWN_LABEL[node.known])}.</strong> {t('Your path skips it. Mark it done to collect the XP, or give it a quick review if you’re rusty.')}
              </p>
            </div>
          )}

          {node.choice ? (
            <StackPicker
              node={node}
              pending={choose.isPending}
              onPick={(option) => choose.mutate({ node: node.choice!.node, option })}
            />
          ) : (
            node.reason && !node.known && (
              <div className="mt-5 flex gap-3 rounded-2xl bg-coral-50 px-4 py-3 ring-2 ring-coral-100">
                <Target className="mt-0.5 h-5 w-5 shrink-0 text-coral-600" />
                <p className="text-sm font-semibold text-gray-800"><strong>{t('Why it’s on your path:')}</strong> {td(node.reason)}.</p>
              </div>
            )
          )}
          {choose.isError && (
            <p role="alert" className="mt-2 text-sm font-bold text-coral-700">{t('Could not switch the stack. Try again.')}</p>
          )}

          {node.skill && !node.known && (
            <p className="mt-5 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-gray-700 ring-2 ring-surface-border">
              {t('Finishing this adds {skill} to your skills, so your skill gap updates too.', { skill: node.skill.name })}
            </p>
          )}

          {node.resources.length > 0 && (
            <div className="mt-7">
              <h3 className="text-lg font-semibold text-gray-900">{t('Start here')}</h3>
              <ul className="mt-2.5 space-y-2">
                {node.resources.map((r) => {
                  const internal = r.url.startsWith('/')
                  const cls = 'group flex items-center justify-between gap-3 rounded-2xl border-2 border-surface-border bg-white px-4 py-3 font-bold text-gray-800 transition-colors hover:border-brand-200 hover:text-brand-700'
                  return (
                    <li key={r.url}>
                      {internal ? (
                        <Link href={r.url} className={cls}>{r.label}<ArrowUpRight className="h-4 w-4 text-gray-400 group-hover:text-brand-500" /></Link>
                      ) : (
                        <a href={r.url} target="_blank" rel="noreferrer" className={cls}>
                          {r.label}
                          <ArrowUpRight className="h-4 w-4 text-gray-400 group-hover:text-brand-500" />
                        </a>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </div>

        <div className="sticky bottom-0 space-y-2 border-t-2 border-surface-border bg-surface p-5">
          {setStatus.isError && (
            <p role="alert" className="text-sm font-bold text-coral-700">{t('Could not save that. Check your connection and try again.')}</p>
          )}
          {done ? (
            <button onClick={() => mark('TODO')} disabled={setStatus.isPending} className="btn-secondary w-full">
              <RotateCcw className="h-4 w-4" /> {t('Mark as not done')}
            </button>
          ) : (
            <>
              <button onClick={() => mark('DONE')} disabled={setStatus.isPending} className="btn-mint w-full py-3 text-lg">
                <Check className="h-5 w-5" strokeWidth={3} /> {setStatus.isPending ? t('Saving…') : t('I learned this · +{n} XP', { n: node.xp })}
              </button>
              <div className="flex gap-2">
                <button
                  onClick={() => mark(node.status === 'IN_PROGRESS' ? 'TODO' : 'IN_PROGRESS')}
                  disabled={setStatus.isPending}
                  className="btn-secondary flex-1"
                >
                  <Clock className="h-4 w-4" /> {node.status === 'IN_PROGRESS' ? t('Not started') : t('I’m on it')}
                </button>
                <button
                  onClick={() => mark(node.status === 'SKIPPED' ? 'TODO' : 'SKIPPED')}
                  disabled={setStatus.isPending}
                  className="btn-secondary flex-1"
                >
                  <SkipForward className="h-4 w-4" /> {node.status === 'SKIPPED' ? t('Unskip') : t('Skip for now')}
                </button>
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  )
}

function optionFacts(o: ChoiceOption, t: (s: string, v?: Record<string, number>) => string) {
  const facts: string[] = []
  if (o.apps > 0) facts.push(t(o.apps === 1 ? 'In {n} application' : 'In {n} applications', { n: o.apps }))
  if (o.known) facts.push(t('You know it'))
  if (o.marketPct) facts.push(t('{n}% of jobs', { n: o.marketPct }))
  return facts.join(' · ')
}

// The stack for a choice topic. The roadmap picks one from your
// applications, resume and the market; you can switch it at any time.
function StackPicker({ node, pending, onPick }: { node: RoadmapNode; pending: boolean; onPick: (option: string | null) => void }) {
  const choice = node.choice!
  const { t, td } = useT()
  if (choice.options.length < 2) {
    return (
      <p className="mt-5 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-gray-700 ring-2 ring-surface-border">
        <strong>{td(choice.reason)}.</strong> {t('Switch the language and this follows.')}
      </p>
    )
  }
  return (
    <fieldset className="mt-6" disabled={pending}>
      <legend className="text-lg font-semibold text-gray-900">{t('Your stack')}</legend>
      <p className="mt-0.5 text-sm font-semibold text-gray-600">
        {choice.manual ? t('You picked this one.') : t('Picked for you: {reason}.', { reason: td(choice.reason).charAt(0).toLowerCase() + td(choice.reason).slice(1) })}
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {choice.options.map((o) => {
          const active = o.slug === choice.chosen
          const facts = optionFacts(o, t)
          return (
            <button
              key={o.slug}
              type="button"
              aria-pressed={active}
              onClick={() => !active && onPick(o.slug)}
              className={cn(
                'rounded-2xl border-2 px-3 py-2.5 text-left transition-colors',
                active ? 'border-brand-400 bg-brand-50' : 'border-surface-border bg-white hover:border-brand-200',
              )}
            >
              <span className={cn('block font-extrabold', active ? 'text-brand-700' : 'text-gray-900')}>{o.skill}</span>
              <span className="mt-0.5 block text-xs font-bold text-gray-500">{facts || t('An alternative')}</span>
            </button>
          )
        })}
      </div>
      {choice.manual && (
        <button type="button" onClick={() => onPick(null)} className="btn-ghost mt-2 -ml-3 text-sm">
          <RotateCcw className="h-4 w-4" /> {t('Let the roadmap pick')}
        </button>
      )}
    </fieldset>
  )
}
