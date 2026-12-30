import { Router, Response } from 'express'
import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { requireAuth, AuthRequest } from '../middleware/auth'
import { ROADMAPS, findRoadmap, findTopic, nodeXp, optionSlugs } from '../data/roadmaps'
import { awardXp, getProgress, progressSummary, revokeXp } from '../services/progress'
import { CROSSOVER, crossover, crossTopic, parseCrossSlug } from '../services/crossover'
import { BRIDGE_XP, COMBOS } from '../data/crossovers'
import { ROLE_ABOUT } from '../data/roles'
import { personalized, resolveExtra } from '../services/personalize'

const router = Router()
router.use(requireAuth)

router.get('/', async (req: AuthRequest, res: Response) => {
  const all = await personalized(req.userId!, ROADMAPS)
  return res.json(
    all.map((r) => {
      const nodes = r.sections.flatMap((s) => s.nodes)
      return {
        slug: r.slug,
        title: r.title,
        tagline: r.tagline,
        color: r.color,
        roles: r.roles,
        sections: r.sections.length,
        total: nodes.length,
        done: nodes.filter((n) => n.status === 'DONE').length,
        personal: r.personal,
        stacks: nodes.filter((n) => n.choice).map((n) => n.title),
        about: ROLE_ABOUT[r.slug] ? { en: ROLE_ABOUT[r.slug].en.role, 'pt-BR': ROLE_ABOUT[r.slug]['pt-BR'].role } : null,
      }
    }),
  )
})

const langOf = (q: unknown): 'en' | 'pt-BR' => (q === 'pt-BR' ? 'pt-BR' : 'en')

// Combinations worth suggesting, the ones that fit this user first: a
// combo whose roadmaps match the user's applications or current paths.
router.get('/combos', async (req: AuthRequest, res: Response) => {
  const [all, p] = await Promise.all([personalized(req.userId!, ROADMAPS), getProgress(req.userId!)])
  const matching = new Map(all.map((r) => [r.slug, r.personal.applications.matching]))
  const scored = COMBOS.map((c) => {
    const apps = c.paths.reduce((n, s) => n + (s === 'job-search' ? 0 : matching.get(s) ?? 0), 0)
    const following = c.paths.filter((s) => p.paths.includes(s)).length
    return { ...c, apps, following, score: apps + following * 3 }
  })
  return res.json(scored.sort((a, b) => b.score - a.score))
})

// Several roadmaps as one plan: ?paths=backend,cybersecurity (default: the
// paths the user follows).
router.get('/crossover', async (req: AuthRequest, res: Response) => {
  const p = await getProgress(req.userId!)
  const asked = typeof req.query.paths === 'string' ? req.query.paths.split(',').filter(Boolean) : p.paths
  const plan = await crossover(req.userId!, asked, langOf(req.query.lang))
  if (!plan) return res.status(400).json({ error: 'Pick at least two roadmaps' })
  return res.json(plan)
})

router.get('/:slug', async (req: AuthRequest, res: Response) => {
  const roadmap = findRoadmap(req.params.slug)
  if (!roadmap) return res.status(404).json({ error: 'Roadmap not found' })
  const [result] = await personalized(req.userId!, [roadmap])
  return res.json({ ...result, about: ROLE_ABOUT[roadmap.slug] ?? null })
})

// Pick a stack for a choice topic by hand, or { option: null } to let the
// roadmap pick from your applications, resume and the market again.
router.put('/:slug/choices/:node', async (req: AuthRequest, res: Response) => {
  const schema = z.object({ option: z.string().min(1).nullable() })
  const result = schema.safeParse(req.body)
  if (!result.success) return res.status(400).json({ error: result.error.flatten() })

  const roadmap = findRoadmap(req.params.slug)
  const found = roadmap && findTopic(roadmap, req.params.node)
  if (!roadmap || !found || found.node.slug !== req.params.node || !found.node.options?.length) {
    return res.status(404).json({ error: 'Choice not found' })
  }

  const key = { userId: req.userId!, roadmap: roadmap.slug, node: found.node.slug }
  const { option } = result.data
  if (option === null) {
    await prisma.roadmapChoice.deleteMany({ where: key })
  } else {
    if (!optionSlugs(found.node).includes(option)) return res.status(400).json({ error: 'Unknown option' })
    await prisma.roadmapChoice.upsert({
      where: { userId_roadmap_node: key },
      update: { option },
      create: { ...key, option },
    })
  }
  const [updated] = await personalized(req.userId!, [roadmap])
  return res.json(updated)
})

type Status = 'TODO' | 'IN_PROGRESS' | 'DONE' | 'SKIPPED'

async function saveStatus(userId: string, roadmap: string, node: string, status: Status) {
  const key = { userId, roadmap, node }
  if (status === 'TODO') {
    await prisma.roadmapNodeProgress.deleteMany({ where: key })
  } else {
    await prisma.roadmapNodeProgress.upsert({
      where: { userId_roadmap_node: key },
      update: { status },
      create: { ...key, status },
    })
  }
}

// Sets a topic's status on one roadmap. XP is awarded once per topic; with
// award false (the other roadmaps of a shared crossover topic) only the
// status is saved.
async function setTopicStatus(userId: string, roadmapSlug: string, nodeSlug: string, status: Status, award = true) {
  const roadmap = findRoadmap(roadmapSlug)
  if (!roadmap) return null
  const found = findTopic(roadmap, nodeSlug)
  const topic = found
    ? { slug: found.topic.slug, xp: nodeXp(found.topic), skill: found.topic.skill }
    : resolveExtra(nodeSlug)
  if (!topic) return null

  await saveStatus(userId, roadmap.slug, topic.slug, status)
  const refId = `${roadmap.slug}/${topic.slug}`

  let awarded = 0
  if (status === 'DONE') {
    if (award) awarded = await awardXp(userId, 'NODE_DONE', refId, topic.xp)
    if (topic.skill) {
      // Feed the Skill Gap: a finished topic counts as a skill you have.
      const skill = await prisma.skill.upsert({
        where: { name: topic.skill.name },
        update: {},
        create: { name: topic.skill.name, category: topic.skill.category },
      })
      // A skill first read off the resume now counts as learned here, so a
      // new resume without it does not take it away.
      await prisma.userSkill.updateMany({
        where: { userId, skillId: skill.id, source: 'RESUME' },
        data: { source: 'ROADMAP' },
      })
      await prisma.userSkill.upsert({
        where: { userId_skillId: { userId, skillId: skill.id } },
        update: {},
        create: { userId, skillId: skill.id, level: 'BEGINNER', source: 'ROADMAP' },
      })
    }
  } else {
    awarded = -(await revokeXp(userId, 'NODE_DONE', refId))
  }
  return { awarded }
}

const statusSchema = z.object({ status: z.enum(['TODO', 'IN_PROGRESS', 'DONE', 'SKIPPED']) })

// Crossover topics: saved on every roadmap that teaches the subject, XP once.
router.put('/crossover/nodes/:node', async (req: AuthRequest, res: Response) => {
  const result = statusSchema.safeParse(req.body)
  if (!result.success) return res.status(400).json({ error: result.error.flatten() })
  const userId = req.userId!
  const { status } = result.data
  const parsed = parseCrossSlug(req.params.node)
  if (!parsed) return res.status(404).json({ error: 'Topic not found' })

  let awarded = 0
  if ('bridge' in parsed && parsed.bridge) {
    const slug = req.params.node
    await saveStatus(userId, CROSSOVER, slug, status)
    awarded = status === 'DONE'
      ? await awardXp(userId, 'NODE_DONE', `${CROSSOVER}/${slug}`, BRIDGE_XP)
      : -(await revokeXp(userId, 'NODE_DONE', `${CROSSOVER}/${slug}`))
  } else {
    const p = await getProgress(userId)
    const topic = await crossTopic(userId, p.paths, req.params.node)
    const refs = topic?.refs?.length ? topic.refs : parsed.roadmap ? [{ roadmap: parsed.roadmap, node: parsed.node! }] : []
    if (refs.length === 0) return res.status(404).json({ error: 'Topic not found' })
    for (const [i, ref] of refs.entries()) {
      const r = await setTopicStatus(userId, ref.roadmap, ref.node, status, i === 0)
      if (i === 0) {
        if (!r) return res.status(404).json({ error: 'Topic not found' })
        awarded = r.awarded
      }
    }
  }
  return res.json({ status, awarded, progress: await progressSummary(userId) })
})

router.put('/:slug/nodes/:node', async (req: AuthRequest, res: Response) => {
  const result = statusSchema.safeParse(req.body)
  if (!result.success) return res.status(400).json({ error: result.error.flatten() })
  const userId = req.userId!
  const r = await setTopicStatus(userId, req.params.slug, req.params.node, result.data.status)
  if (!r) return res.status(404).json({ error: 'Topic not found' })
  return res.json({ status: result.data.status, awarded: r.awarded, progress: await progressSummary(userId) })
})

export default router
