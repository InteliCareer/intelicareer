import { Router, Response } from 'express'
import { Prisma } from '@prisma/client'
import { requireAuth, AuthRequest } from '../middleware/auth'
import { prisma } from '../lib/prisma'
import { runAllScrapers } from '../services/scraper'
import { sendNewJobsDigest } from '../services/email'
import { PORTALS, scanPortals } from '../services/portals'
import { evaluateJob } from '../services/evaluation'
import { importJobFromUrl } from '../services/importUrl'
import { loadMatchProfile, matchJob, type JobMatch } from '../services/jobMatch'
import {
  attachUserStatus, getJobIdsForUserStatus, getEligibleJobIdFilter,
} from '../services/autoApply'

const router = Router()

const FILLER = new Set([
  'i', 'im', 'me', 'my', 'a', 'an', 'the', 'and', 'or', 'in', 'at', 'on', 'for', 'to', 'of', 'with', 'from', 'as',
  'find', 'search', 'show', 'get', 'give', 'look', 'looking', 'want', 'need', 'like', 'some', 'any', 'all', 'please',
  'job', 'jobs', 'role', 'roles', 'position', 'positions', 'opening', 'openings', 'vacancy', 'vacancies', 'work',
  'vaga', 'vagas', 'emprego', 'empregos', 'de', 'em', 'para', 'quero', 'procuro', 'uma', 'um', 'que', 'com',
])

function searchTerms(q: string) {
  return q.toLowerCase().split(/[^a-z0-9+#.\-áéíóúâêôãõç]+/i).filter((w) => w.length > 1 && !FILLER.has(w)).slice(0, 6)
}

// GET /api/scraper/portals — list the predefined company portals
router.get('/portals', requireAuth, async (_req: AuthRequest, res: Response) => {
  return res.json({
    portals: PORTALS.map(p => ({
      key: `${p.ats}:${p.token}`,
      company: p.company,
      ats: p.ats,
      category: p.category,
    })),
  })
})

// POST /api/scraper/portals/scan — scrape selected (or all) company portals
// Body: { portals?: string[] }  (keys are "ats:token"; empty = all)
router.post('/portals/scan', requireAuth, async (req: AuthRequest, res: Response) => {
  const tokens = Array.isArray(req.body?.portals) ? req.body.portals : undefined
  const results = await scanPortals(tokens)
  const totalNew = results.reduce((s, r) => s + r.inserted, 0)
  return res.json({ results, totalNew })
})

// POST /api/scraper/import — paste a Greenhouse/Lever/Ashby URL
// Body: { url: string }
router.post('/import', requireAuth, async (req: AuthRequest, res: Response) => {
  const url = (req.body?.url || '').trim()
  if (!url) return res.status(400).json({ error: 'url is required' })
  const result = await importJobFromUrl(url)
  if (!result.ok) return res.status(400).json({ error: result.error })
  return res.json({ job: result.job })
})

// POST /api/scraper/jobs/:id/evaluate — A–F score vs. user profile
router.post('/jobs/:id/evaluate', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const evalData = await evaluateJob(req.userId!, req.params.id)
    return res.json({ evaluation: evalData })
  } catch (err: any) {
    return res.status(400).json({ error: err.message })
  }
})

// POST /api/scraper/run — Trigger a manual scrape
// Body: { mode: "europe" | "global" } — defaults to "europe"
router.post('/run', requireAuth, async (req: AuthRequest, res: Response) => {
  const mode = req.body?.mode === 'global' ? 'global' : 'europe'
  const results = await runAllScrapers(mode)
  const totalNew = results.reduce((sum, r) => sum + r.inserted, 0)

  // Send email digest if there are new jobs
  if (totalNew > 0) {
    try {
      const user = await prisma.user.findUnique({ where: { id: req.userId } })
      if (user) {
        const newJobs = await prisma.job.findMany({
          where: { autoApplyStatus: 'ELIGIBLE' },
          orderBy: { scrapedAt: 'desc' },
          take: 20,
        })
        await sendNewJobsDigest(user.id, user.email, newJobs)
      }
    } catch (err) {
      console.error('[Scraper] Email digest failed:', err)
    }
  }

  return res.json({ results, totalNew })
})

// GET /api/scraper/jobs — List scraped jobs with filters.
// User-specific status (eligible/saved/applied/skipped) is resolved per-user
// via the AutoApply join, not from Job.autoApplyStatus.
router.get('/jobs', requireAuth, async (req: AuthRequest, res: Response) => {
  const {
    search, source, remote, visa, status, workMode, location, currency,
    limit: limitStr, offset: offsetStr, sort, match,
  } = req.query

  const limit = Math.min(parseInt((limitStr as string) || '50', 10), 100)
  const offset = parseInt((offsetStr as string) || '0', 10)

  const where: Prisma.JobWhereInput = {}

  if (search) {
    // A sentence from the assistant ("find me remote backend jobs in
    // Europe") becomes its meaningful words, and a job must match each one
    // somewhere: title, company, description or tags.
    const terms = searchTerms(String(search))
    if (terms.length) {
      where.AND = terms.map((term) => ({
        OR: [
          { title:       { contains: term, mode: 'insensitive' as const } },
          { company:     { contains: term, mode: 'insensitive' as const } },
          { description: { contains: term, mode: 'insensitive' as const } },
          { tags:        { contains: term, mode: 'insensitive' as const } },
          { location:    { contains: term, mode: 'insensitive' as const } },
        ],
      }))
    }
  }
  if (location) where.location = { contains: location as string, mode: 'insensitive' }
  if (workMode === 'remote') {
    where.isRemote = true
  } else if (workMode === 'hybrid') {
    where.workMode = 'hybrid'
  } else if (workMode === 'onsite') {
    where.isRemote = false
    where.workMode = { not: 'hybrid' }
  }
  if (source) where.source = source as string
  if (remote === 'true') where.isRemote = true
  if (visa === 'true') where.visaSponsorship = true
  if (currency) where.currency = currency as string

  // Per-user status filter — translates UI status enum to AutoApply rows.
  const userId = req.userId!
  if (status === 'SAVED') {
    const ids = await getJobIdsForUserStatus(userId, 'saved')
    if (ids.length === 0) return res.json({ jobs: [], total: 0, limit, offset })
    where.id = { in: ids }
  } else if (status === 'APPLIED') {
    const ids = await getJobIdsForUserStatus(userId, 'applied')
    if (ids.length === 0) return res.json({ jobs: [], total: 0, limit, offset })
    where.id = { in: ids }
  } else if (status === 'SKIPPED') {
    const ids = await getJobIdsForUserStatus(userId, 'skipped')
    if (ids.length === 0) return res.json({ jobs: [], total: 0, limit, offset })
    where.id = { in: ids }
  } else if (status === 'ELIGIBLE') {
    const filter = await getEligibleJobIdFilter(userId)
    if (filter) where.id = filter
    where.autoApplyStatus = { not: 'NOT_ELIGIBLE' }
  }

  const me = await loadMatchProfile(userId)
  const withSkills = { jobSkills: { select: { skill: { select: { name: true } } } } }
  const scoreOf = (j: { title: string; description: string | null; isRemote: boolean; location: string | null; skillsTaggedAt: Date | null; jobSkills: { skill: { name: string } }[] }) =>
    matchJob({ ...j, skills: j.skillsTaggedAt ? j.jobSkills.map((js) => js.skill.name) : undefined }, me)

  // "For you": score every job the filters leave, drop the ones that are not
  // a fit, best match first. The job count stays small enough (thousands)
  // to score in memory.
  if (match === 'true') {
    const candidates = await prisma.job.findMany({
      where,
      select: { id: true, title: true, description: true, isRemote: true, location: true, postedAt: true, skillsTaggedAt: true, ...withSkills },
    })
    const scored = candidates
      .map((j) => ({ id: j.id, postedAt: j.postedAt, match: scoreOf(j) }))
    const fits = scored
      .filter((j) => j.match.fit !== 'no')
      .sort((a, b) => b.match.score - a.match.score || b.postedAt.getTime() - a.postedAt.getTime())
    const page = fits.slice(offset, offset + limit)
    const rows = await prisma.job.findMany({ where: { id: { in: page.map((p) => p.id) } } })
    const byId = new Map(rows.map((r) => [r.id, r]))
    const matches = new Map<string, JobMatch>(page.map((p) => [p.id, p.match]))
    const ordered = page.map((p) => byId.get(p.id)!).filter(Boolean)
    const decorated = await attachUserStatus(ordered, userId)
    return res.json({
      jobs: decorated.map((j) => ({ ...j, match: matches.get(j.id) })),
      total: fits.length,
      hidden: scored.length - fits.length,
      limit,
      offset,
    })
  }

  const orderBy: Prisma.JobOrderByWithRelationInput =
    sort === 'salary'  ? { salaryMax: 'desc' } :
    sort === 'company' ? { company: 'asc' } :
                         { scrapedAt: 'desc' }

  const [jobs, total] = await Promise.all([
    prisma.job.findMany({ where, orderBy, skip: offset, take: limit, include: withSkills }),
    prisma.job.count({ where }),
  ])

  const decorated = await attachUserStatus(jobs, userId)
  return res.json({
    jobs: decorated.map(({ jobSkills, ...j }) => ({ ...j, match: scoreOf({ ...j, jobSkills }) })),
    total,
    limit,
    offset,
  })
})

// GET /api/scraper/stats — Scraping statistics
router.get('/stats', requireAuth, async (_req: AuthRequest, res: Response) => {
  const total = await prisma.job.count()
  const bySource = await prisma.job.groupBy({ by: ['source'], _count: true })
  const byStatus = await prisma.job.groupBy({ by: ['autoApplyStatus'], _count: true })
  const withVisa = await prisma.job.count({ where: { visaSponsorship: true } })
  const remote = await prisma.job.count({ where: { isRemote: true } })
  const lastScrape = await prisma.job.findFirst({ orderBy: { scrapedAt: 'desc' }, select: { scrapedAt: true } })

  return res.json({
    total,
    remote,
    withVisa,
    lastScrape: lastScrape?.scrapedAt,
    bySource: bySource.map(s => ({ source: s.source, count: s._count })),
    byStatus: byStatus.map(s => ({ status: s.autoApplyStatus, count: s._count })),
  })
})

export default router
