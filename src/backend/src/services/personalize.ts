// Personalized roadmaps. The structure (sections, order, topics) stays the
// roadmap.sh-style curriculum in data/roadmaps; what changes per user:
//   - stack choices pick the language/framework/cloud your applications,
//     resume and market point at (or the one you picked by hand);
//   - topics whose skill you already have are marked known, so the path
//     skips them;
//   - topics your applications or the market ask for are marked as focus,
//     optional topics nothing points at fall back as extras;
//   - skills your applications ask for that the roadmap does not cover get
//     a section of their own;
//   - on the Job Search roadmap, interview and offer topics light up when
//     an application reaches that stage.

import { NodeStatus, SkillSource } from '@prisma/client'
import { prisma } from '../lib/prisma'
import { Roadmap, RoadmapNode, applyOption, nodeXp } from '../data/roadmaps'
import { AppSkills, MarketDemand, applicationSkills, marketDemand, scanResume } from './skillSignals'
import { catalogSkill, catalogSkillBySlug, skillSlug } from './skills'

export interface Signals {
  have: Map<string, SkillSource>
  apps: AppSkills[]
  resume: { uploaded: boolean; readable: boolean; skills: string[] }
  choices: Map<string, string>
  statuses: Map<string, NodeStatus>
}

export async function loadSignals(userId: string): Promise<Signals> {
  let profile = await prisma.userProfile.findUnique({
    where: { userId },
    select: { resumePath: true, resumeText: true, resumeSkills: true },
  })
  // Resumes uploaded before parsing existed are read the first time.
  if (profile?.resumePath && profile.resumeText === null) {
    await scanResume(userId)
    profile = await prisma.userProfile.findUnique({
      where: { userId },
      select: { resumePath: true, resumeText: true, resumeSkills: true },
    })
  }

  const [userSkills, apps, choices, statuses] = await Promise.all([
    prisma.userSkill.findMany({ where: { userId }, select: { source: true, skill: { select: { name: true } } } }),
    applicationSkills(userId),
    prisma.roadmapChoice.findMany({ where: { userId } }),
    prisma.roadmapNodeProgress.findMany({ where: { userId } }),
  ])

  return {
    have: new Map(userSkills.map((s) => [s.skill.name, s.source])),
    apps,
    resume: {
      uploaded: !!profile?.resumePath,
      readable: !!profile?.resumeText,
      skills: profile?.resumeSkills ?? [],
    },
    choices: new Map(choices.map((c) => [`${c.roadmap}/${c.node}`, c.option])),
    statuses: new Map(statuses.map((s) => [`${s.roadmap}/${s.node}`, s.status])),
  }
}

// ── Output shape ───────────────────────────────────────────────────────────

export type Known = 'RESUME' | 'MANUAL' | 'ROADMAP'

export interface ChoiceOption {
  slug: string
  title: string
  skill: string
  apps: number
  marketPct: number | null
  known: Known | null
}

export interface PersonalNode {
  slug: string
  title: string
  summary: string
  resources: { label: string; url: string }[]
  xp: number
  optional: boolean
  skill?: { name: string; category: string }
  status: NodeStatus | 'TODO'
  known: Known | null
  apps: number
  marketPct: number | null
  focus: boolean
  hidden: boolean
  reason: string | null
  choice?: { node: string; chosen: string; manual: boolean; reason: string; options: ChoiceOption[] }
  extra?: boolean
  // Same subject on other roadmaps (see RoadmapNode.shared).
  shared?: string
}

export interface PersonalSection { slug: string; title: string; blurb: string; nodes: PersonalNode[]; personal?: boolean }

export interface PersonalRoadmap {
  slug: string
  title: string
  tagline: string
  color: Roadmap['color']
  roles: string[]
  sections: PersonalSection[]
  personal: {
    resume: { uploaded: boolean; readable: boolean; skills: number }
    applications: { total: number; withSkills: number; matching: number }
    market: { jobs: number }
    known: number
    focus: number
    hidden: number
  }
}

// ── Areas ──────────────────────────────────────────────────────────────────
// Which skills belong to which technical roadmap, for the "from your
// applications" section: a backend posting's React mention should not land
// on the Data roadmap.

const AREAS: Record<string, string[]> = {
  frontend: ['JavaScript', 'TypeScript', 'HTML', 'CSS', 'React', 'Next.js', 'Vue.js', 'Angular', 'Svelte', 'Tailwind CSS', 'React Native', 'Jest', 'Playwright', 'Cypress', 'Figma', 'GraphQL', 'Vercel', 'REST APIs', 'Agile'],
  backend: ['Node.js', 'Express.js', 'NestJS', 'TypeScript', 'Python', 'Django', 'FastAPI', 'Flask', 'Java', 'Spring Boot', 'Go', 'Gin', 'C#', 'ASP.NET Core', 'Ruby', 'Ruby on Rails', 'PHP', 'Laravel', 'Kotlin', 'Rust', 'Scala', 'SQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'SQLite', 'Elasticsearch', 'DynamoDB', 'Kafka', 'RabbitMQ', 'AWS', 'Google Cloud', 'Azure', 'Docker', 'Kubernetes', 'CI/CD', 'GitHub Actions', 'Terraform', 'Linux', 'GraphQL', 'gRPC', 'Microservices', 'Jest', 'Agile'],
  qa: ['JavaScript', 'TypeScript', 'Python', 'Playwright', 'Cypress', 'Selenium', 'Jest', 'Postman', 'k6', 'Appium', 'REST APIs', 'SQL', 'Git', 'CI/CD', 'GitHub Actions', 'Docker', 'Agile', 'TDD'],
  devops: ['Linux', 'Networking', 'Git', 'Docker', 'Kubernetes', 'CI/CD', 'GitHub Actions', 'Terraform', 'AWS', 'Google Cloud', 'Azure', 'Prometheus', 'Python', 'Go'],
  cybersecurity: ['Networking', 'Linux', 'Python', 'SIEM', 'Nmap', 'Burp Suite', 'AWS', 'Azure', 'Docker', 'Kubernetes', 'Go', 'Rust'],
  blockchain: ['Solidity', 'Ethereum', 'Foundry', 'Hardhat', 'ethers.js', 'TypeScript', 'JavaScript', 'React', 'Rust', 'Go', 'Node.js', 'GraphQL'],
  mobile: ['React Native', 'Flutter', 'Kotlin', 'Swift', 'TypeScript', 'JavaScript', 'REST APIs', 'GraphQL', 'Git', 'Figma', 'Jest', 'Appium'],
  'data-analyst': ['Excel', 'SQL', 'Tableau', 'Power BI', 'Python', 'pandas', 'PostgreSQL', 'MySQL', 'dbt', 'Matplotlib'],
  'ux-ui': ['Figma', 'HTML', 'CSS', 'Agile'],
  'ai-engineering': ['Python', 'TypeScript', 'LLMs', 'Vector databases', 'FastAPI', 'Docker', 'AWS', 'PostgreSQL', 'REST APIs', 'PyTorch'],
  'data-ml': ['Python', 'SQL', 'pandas', 'NumPy', 'Matplotlib', 'Jupyter', 'Spark', 'Airflow', 'dbt', 'Tableau', 'Power BI', 'LLMs', 'scikit-learn', 'PyTorch', 'TensorFlow', 'AWS', 'Google Cloud', 'Azure', 'Docker', 'PostgreSQL', 'Agile'],
}

// Job Search topics that matter once an application reaches a stage.
const SAVED = { stages: ['BOOKMARKED'], words: 'saved but not sent yet' }
const WAITING = { stages: ['APPLIED', 'SCREENING'], words: 'waiting on a reply or in screening' }
const TALKING = { stages: ['SCREENING', 'INTERVIEWING'], words: 'in screening or interviews' }
const INTERVIEWS = { stages: ['INTERVIEWING'], words: 'in interviews' }
const OFFERS = { stages: ['OFFER'], words: 'with an offer' }

const STAGE_TOPICS: Record<string, { stages: string[]; words: string }> = {
  tailor: SAVED,
  'recruiter-screen': WAITING,
  technical: INTERVIEWS,
  'system-design-interview': INTERVIEWS,
  behavioral: TALKING,
  'your-questions': TALKING,
  'follow-up': TALKING,
  evaluate: OFFERS,
  negotiate: OFFERS,
  decide: OFFERS,
}

const FOCUS_MARKET_PCT = 30
const MIN_MARKET_JOBS = 10
export const EXTRA_XP = 15
const EXTRA_PREFIX = 'extra-'

function knownLabel(source: Known) {
  if (source === 'RESUME') return 'Found in your resume'
  if (source === 'ROADMAP') return 'You learned it on another roadmap'
  return 'On your skills profile'
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

// ── The engine ─────────────────────────────────────────────────────────────

export function personalize(roadmap: Roadmap, signals: Signals, market: MarketDemand): PersonalRoadmap {
  const useMarket = market.jobs >= MIN_MARKET_JOBS
  const appsWith = (skill: string) => signals.apps.filter((a) => a.skills.has(skill)).length
  const pctOf = (skill: string) => (useMarket ? market.pct.get(skill) ?? 0 : null)
  const knownOf = (skill: string | undefined): Known | null => (skill ? (signals.have.get(skill) as Known | undefined) ?? null : null)
  const statusOf = (slug: string) => signals.statuses.get(`${roadmap.slug}/${slug}`) ?? 'TODO'
  const totalApps = signals.apps.length
  const role = roadmap.title.toLowerCase()

  // Choice nodes resolved so far: node slug → option slug.
  const picked = new Map<string, string>()
  const covered = new Set<string>()

  const describe = (skill: string | undefined, known: Known | null, apps: number, pct: number | null) => {
    if (apps > 0) return `Asked for in ${apps} of your ${plural(totalApps, 'application')}`
    if (known) return knownLabel(known)
    if (pct !== null && pct >= FOCUS_MARKET_PCT) return `${pct}% of ${role} jobs ask for it`
    return null
  }

  const resolveChoice = (node: RoadmapNode) => {
    const all = [node.slug, ...node.options!.map((o) => o.slug)]
    let candidates = all
    if (node.follows) {
      const lead = picked.get(node.follows) ?? node.follows
      const pairs = (slug: string) =>
        slug === node.slug ? lead === node.follows : node.options!.find((o) => o.slug === slug)?.pairsWith === lead
      const paired = all.filter(pairs)
      if (paired.length) candidates = paired
    }

    const options: ChoiceOption[] = candidates.map((slug) => {
      const topic = applyOption(node, slug)
      const skill = topic.skill!.name
      return { slug, title: topic.title, skill, apps: appsWith(skill), marketPct: pctOf(skill), known: knownOf(skill) }
    })

    const manual = signals.choices.get(`${roadmap.slug}/${node.slug}`)
    let chosen: ChoiceOption
    let reason: string
    const manualOption = manual && options.find((o) => o.slug === manual)
    // Progress made on a stack keeps it picked, so switching signals never
    // hides work already done.
    const started = options.find((o) => statusOf(o.slug) !== 'TODO')
    if (manualOption) {
      chosen = manualOption
      reason = 'You picked this stack'
    } else if (started) {
      chosen = started
      reason = 'You already started this one'
    } else if (options.length === 1 && node.follows) {
      chosen = options[0]
      const lead = roadmap.sections.flatMap((s) => s.nodes).find((n) => n.slug === node.follows)
      reason = `Goes with ${lead ? applyOption(lead, picked.get(node.follows) ?? lead.slug).title : 'your stack'}`
    } else {
      const score = (o: ChoiceOption, i: number) =>
        o.apps * 10 + (o.known ? 6 : 0) + (o.marketPct ?? 0) / 10 + (i === 0 ? 0.5 : 0)
      chosen = options.reduce((best, o, i) => (score(o, i) > score(best, options.indexOf(best)) ? o : best), options[0])
      reason =
        chosen.apps > 0 ? `In ${chosen.apps} of your ${plural(totalApps, 'application')}`
        : chosen.known ? `${knownLabel(chosen.known)}, so you start ahead`
        : chosen.marketPct ? `${chosen.marketPct}% of ${role} jobs ask for it`
        : 'The most common starting point'
    }
    picked.set(node.slug, chosen.slug)
    for (const slug of all) covered.add(applyOption(node, slug).skill!.name)
    return { node: node.slug, chosen: chosen.slug, manual: !!manualOption, reason, options }
  }

  const stageCount = (stages: string[]) => signals.apps.filter((a) => stages.includes(a.stage)).length

  const sections: PersonalSection[] = roadmap.sections.map((section) => ({
    slug: section.slug,
    title: section.title,
    blurb: section.blurb,
    nodes: section.nodes.flatMap((node): PersonalNode[] => {
      const choice = node.options?.length ? resolveChoice(node) : undefined
      const topic = choice ? applyOption(node, choice.chosen) : node
      const status = statusOf(topic.slug)

      if (node.onlyWith && picked.get(node.onlyWith.node) !== node.onlyWith.option && status === 'TODO') return []

      const skill = topic.skill?.name
      if (skill) covered.add(skill)
      const known = status === 'DONE' ? null : knownOf(skill)
      const apps = skill ? appsWith(skill) : 0
      const marketPct = skill ? pctOf(skill) : null

      let reason = choice?.reason ?? describe(skill, known, apps, marketPct)
      let focus = apps > 0 || (marketPct ?? 0) >= FOCUS_MARKET_PCT

      const stage = STAGE_TOPICS[node.slug]
      if (roadmap.slug === 'job-search' && stage) {
        const n = stageCount(stage.stages)
        if (n > 0) {
          focus = true
          reason = `You have ${plural(n, 'application')} ${stage.words}`
        }
      }

      const optional = !!node.optional && !focus
      return [{
        slug: topic.slug,
        title: topic.title,
        summary: topic.summary,
        resources: topic.resources,
        xp: nodeXp(topic),
        optional,
        skill: topic.skill,
        status,
        known,
        apps,
        marketPct,
        focus,
        hidden: optional && !known && status === 'TODO',
        reason,
        choice,
        shared: node.shared,
      }]
    }),
  }))

  // Skills your applications (and the market) ask for that this roadmap
  // does not teach yet.
  const area = AREAS[roadmap.slug]
  if (area) {
    const wanted = new Set<string>()
    for (const app of signals.apps) for (const s of app.skills) wanted.add(s)
    if (useMarket) for (const [s, pct] of market.pct) if (pct >= FOCUS_MARKET_PCT) wanted.add(s)

    const extras = [...wanted]
      .filter((s) => area.includes(s) && !covered.has(s) && catalogSkill(s))
      .map((s) => ({ s, apps: appsWith(s), pct: pctOf(s) }))
      .filter((x) => !signals.have.has(x.s) || statusOf(EXTRA_PREFIX + skillSlug(x.s)) !== 'TODO')
      .sort((a, b) => b.apps * 10 + (b.pct ?? 0) / 10 - (a.apps * 10 + (a.pct ?? 0) / 10))
      .slice(0, 5)

    if (extras.length) {
      sections.push({
        slug: 'for-you',
        title: 'Picked for you',
        blurb: totalApps ? 'Skills your applications ask for that this roadmap does not cover yet.' : `Skills ${role} jobs keep asking for.`,
        personal: true,
        nodes: extras.map(({ s, apps, pct }) => extraNode(s, apps, pct, totalApps, role, statusOf)),
      })
    }
  }

  const nodes = sections.flatMap((s) => s.nodes)
  const pattern = new RegExp(`\\b(${roadmap.roles.map((r) => r.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'i')
  return {
    slug: roadmap.slug,
    title: roadmap.title,
    tagline: roadmap.tagline,
    color: roadmap.color,
    roles: roadmap.roles,
    sections,
    personal: {
      resume: { uploaded: signals.resume.uploaded, readable: signals.resume.readable, skills: signals.resume.skills.length },
      applications: {
        total: totalApps,
        withSkills: signals.apps.filter((a) => a.skills.size > 0).length,
        matching: roadmap.roles.length ? signals.apps.filter((a) => pattern.test(a.jobTitle)).length : totalApps,
      },
      market: { jobs: market.jobs },
      known: nodes.filter((n) => n.known).length,
      focus: nodes.filter((n) => n.focus && n.status !== 'DONE').length,
      hidden: nodes.filter((n) => n.hidden).length,
    },
  }
}

function extraNode(
  name: string, apps: number, pct: number | null, totalApps: number, role: string,
  statusOf: (slug: string) => NodeStatus | 'TODO',
): PersonalNode {
  const skill = catalogSkill(name)!
  const slug = EXTRA_PREFIX + skillSlug(name)
  return {
    slug,
    title: name,
    summary: apps > 0
      ? `${name} shows up in ${apps} of your ${plural(totalApps, 'application')}. Learn the basics, then build one small thing with it you can point to in an interview.`
      : `${name} keeps showing up in ${role} postings. Learn the basics and build one small thing with it.`,
    resources: skill.docs ? [{ label: `${name} docs`, url: skill.docs }] : [],
    xp: EXTRA_XP,
    optional: false,
    skill: { name, category: skill.category },
    status: statusOf(slug),
    known: null,
    apps,
    marketPct: pct,
    focus: true,
    hidden: false,
    reason: apps > 0 ? `Asked for in ${apps} of your ${plural(totalApps, 'application')}` : `${pct}% of ${role} jobs ask for it`,
    extra: true,
  }
}

// A topic for the status endpoint: base nodes, stack options and the
// generated "picked for you" topics.
export function resolveExtra(slug: string) {
  if (!slug.startsWith(EXTRA_PREFIX)) return null
  const skill = catalogSkillBySlug(slug.slice(EXTRA_PREFIX.length))
  return skill ? { slug, xp: EXTRA_XP, skill: { name: skill.name, category: skill.category } } : null
}

export async function personalized(userId: string, roadmaps: Roadmap[]) {
  const signals = await loadSignals(userId)
  return Promise.all(roadmaps.map(async (r) => personalize(r, signals, await marketDemand(r))))
}
