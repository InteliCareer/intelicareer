// A crossover plan: several roadmaps studied as one path.
//   1. Subjects two or more paths share (Git, Linux, HTTP, Python...) come
//      first, once: "learn once, counts for both".
//   2. The rest is interleaved by stage: the foundations of every path, then
//      the core of every path, then the advanced parts. Nobody finishes one
//      roadmap while the other waits.
//   3. After the core stage, a bridge project per pair of paths uses both.
//   4. Skills the applications ask for that no path covers come last.
// Every topic is the personalized one (known, focus, stack choices), and
// keeps a reference to where it came from, so finishing it updates the
// original roadmaps too.

import { findRoadmap, type Roadmap } from '../data/roadmaps'
import { BRIDGE_XP, bridgeFor } from '../data/crossovers'
import { loadSignals, personalize, type PersonalNode, type PersonalRoadmap, type PersonalSection } from './personalize'
import { marketDemand } from './skillSignals'

export const CROSSOVER = 'crossover'
const SEP = '~'
const STAGES = 3

export interface CrossNode extends PersonalNode {
  // Where the topic lives: status and stack choices are saved there.
  origin?: { roadmap: string; node: string }
  // Every roadmap that teaches this subject.
  refs?: { roadmap: string; node: string }[]
  bridge?: boolean
}

export interface CrossSection extends PersonalSection {
  nodes: CrossNode[]
  origin?: { roadmap: string; title: string }
  kind?: 'shared' | 'stage' | 'bridges' | 'extras'
}

export interface CrossRoadmap extends Omit<PersonalRoadmap, 'sections'> {
  sections: CrossSection[]
  paths: { slug: string; title: string; color: Roadmap['color'] }[]
}

const subjectOf = (n: PersonalNode) => n.shared ?? n.skill?.name ?? null
const stageOf = (index: number, count: number) => Math.min(STAGES - 1, Math.floor((index * STAGES) / Math.max(count, 1)))

export function crossSlug(roadmap: string, node: string) {
  return `${roadmap}${SEP}${node}`
}
export function bridgeSlug(a: string, b: string) {
  return ['bridge', ...[a, b].sort()].join(SEP)
}
export function parseCrossSlug(slug: string) {
  const parts = slug.split(SEP)
  if (parts[0] === 'bridge' && parts.length === 3) return { bridge: [parts[1], parts[2]] as [string, string] }
  if (parts.length === 2) return { roadmap: parts[0], node: parts[1] }
  return null
}

export async function crossover(userId: string, slugs: string[], lang: 'en' | 'pt-BR'): Promise<CrossRoadmap | null> {
  const roadmaps = slugs.map(findRoadmap).filter((r): r is Roadmap => !!r)
  if (roadmaps.length < 2) return null

  const signals = await loadSignals(userId)
  const personal = await Promise.all(roadmaps.map(async (r) => personalize(r, signals, await marketDemand(r))))
  const statusOf = (slug: string) => signals.statuses.get(`${CROSSOVER}/${slug}`) ?? 'TODO'

  // Which subjects appear on more than one path (visible topics only).
  const where = new Map<string, { roadmap: string; node: PersonalNode }[]>()
  for (const p of personal) {
    for (const s of p.sections) {
      if (s.personal) continue
      for (const n of s.nodes) {
        const subject = subjectOf(n)
        if (!subject) continue
        const list = where.get(subject) ?? []
        if (!list.some((x) => x.roadmap === p.slug)) list.push({ roadmap: p.slug, node: n })
        where.set(subject, list)
      }
    }
  }
  const shared = new Map([...where].filter(([, list]) => list.length >= 2))

  const tag = (roadmap: string, n: PersonalNode): CrossNode => ({
    ...n,
    slug: crossSlug(roadmap, n.slug),
    origin: { roadmap, node: n.slug },
    refs: [{ roadmap, node: n.slug }],
  })

  // 1. Shared subjects, once each.
  const sharedNodes: CrossNode[] = []
  for (const [, list] of shared) {
    const first = list[0]
    const done = list.some((x) => x.node.status === 'DONE')
    const started = list.find((x) => x.node.status !== 'TODO')
    sharedNodes.push({
      ...tag(first.roadmap, first.node),
      refs: list.map((x) => ({ roadmap: x.roadmap, node: x.node.slug })),
      status: done ? 'DONE' : started?.node.status ?? 'TODO',
      known: list.find((x) => x.node.known)?.node.known ?? null,
      focus: list.some((x) => x.node.focus),
      hidden: list.every((x) => x.node.hidden),
      optional: list.every((x) => x.node.optional),
      apps: Math.max(...list.map((x) => x.node.apps)),
    })
  }
  const isShared = (roadmap: string, n: PersonalNode) => {
    const subject = subjectOf(n)
    return !!subject && !!shared.get(subject)?.some((x) => x.roadmap === roadmap)
  }

  const sections: CrossSection[] = []
  if (sharedNodes.length) {
    sections.push({
      slug: 'shared',
      title: lang === 'pt-BR' ? 'Aprenda uma vez, vale para todos' : 'Learn once, counts for all',
      blurb: lang === 'pt-BR'
        ? 'Assuntos que seus caminhos têm em comum. Concluir um aqui conta em cada roadmap.'
        : 'Subjects your paths have in common. Finishing one here counts on every roadmap.',
      kind: 'shared',
      nodes: sharedNodes,
    })
  }

  // 2. Interleave by stage; 3. bridges after the core stage.
  const technical = personal.filter((p) => p.slug !== 'job-search')
  for (let stage = 0; stage < STAGES; stage++) {
    for (const p of personal) {
      const own = p.sections.filter((s) => !s.personal)
      own.forEach((s, i) => {
        if (stageOf(i, own.length) !== stage) return
        const nodes = s.nodes.filter((n) => !isShared(p.slug, n)).map((n) => tag(p.slug, n))
        if (nodes.length === 0) return
        sections.push({ ...s, slug: crossSlug(p.slug, s.slug), nodes, origin: { roadmap: p.slug, title: p.title }, kind: 'stage' })
      })
    }
    if (stage === 1 && technical.length >= 2) {
      const bridges: CrossNode[] = []
      for (let i = 0; i < technical.length; i++) {
        for (let j = i + 1; j < technical.length; j++) {
          const a = technical[i], b = technical[j]
          const info = bridgeFor(a.slug, b.slug, lang, [a.title, b.title])
          const slug = bridgeSlug(a.slug, b.slug)
          bridges.push({
            slug, title: info.title, summary: info.summary, resources: [], xp: BRIDGE_XP, optional: false,
            status: statusOf(slug), known: null, apps: 0, marketPct: null, focus: false, hidden: false,
            reason: null, bridge: true, refs: [],
          })
        }
      }
      sections.push({
        slug: 'bridges',
        title: lang === 'pt-BR' ? 'Projetos crossover' : 'Crossover projects',
        blurb: lang === 'pt-BR'
          ? 'Um projeto que usa dois caminhos ao mesmo tempo: é o que deixa seu perfil diferente.'
          : 'One project that uses two paths at once: this is what makes your profile stand out.',
        kind: 'bridges',
        nodes: bridges,
      })
    }
  }

  // 4. "Picked for you" from every path, once per skill.
  const extras = new Map<string, CrossNode>()
  const titles = new Set(sections.flatMap((s) => s.nodes.map((n) => n.title.toLowerCase())))
  for (const p of personal) {
    for (const s of p.sections.filter((x) => x.personal)) {
      for (const n of s.nodes) {
        const subject = subjectOf(n) ?? n.slug
        if (!extras.has(subject) && !where.has(subject) && !titles.has(n.title.toLowerCase())) extras.set(subject, tag(p.slug, n))
      }
    }
  }
  if (extras.size) {
    sections.push({
      slug: 'for-you',
      title: 'Picked for you',
      blurb: 'Skills your applications ask for that this roadmap does not cover yet.',
      personal: true,
      kind: 'extras',
      nodes: [...extras.values()].slice(0, 6),
    })
  }

  const all = sections.flatMap((s) => s.nodes)
  const base = personal[0].personal
  return {
    slug: CROSSOVER,
    title: roadmaps.map((r) => r.title).join(' × '),
    tagline: lang === 'pt-BR' ? 'Seus caminhos estudados juntos, sem repetir o que eles têm em comum.' : 'Your paths studied together, without repeating what they share.',
    color: 'violet',
    roles: [...new Set(roadmaps.flatMap((r) => r.roles))],
    sections,
    paths: roadmaps.map((r) => ({ slug: r.slug, title: r.title, color: r.color })),
    personal: {
      resume: base.resume,
      applications: {
        total: base.applications.total,
        withSkills: base.applications.withSkills,
        matching: Math.max(...personal.map((p) => p.personal.applications.matching)),
      },
      market: { jobs: personal.reduce((sum, p) => sum + p.personal.market.jobs, 0) },
      known: all.filter((n) => n.known).length,
      focus: all.filter((n) => n.focus && n.status !== 'DONE').length,
      hidden: all.filter((n) => n.hidden).length,
    },
  }
}

// The topic behind a crossover slug, with every roadmap it counts on.
export async function crossTopic(userId: string, slugs: string[], slug: string) {
  const plan = await crossover(userId, slugs, 'en')
  return plan?.sections.flatMap((s) => s.nodes).find((n) => n.slug === slug) ?? null
}
