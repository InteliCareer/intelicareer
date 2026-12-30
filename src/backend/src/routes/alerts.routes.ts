import { Router, Response } from 'express'
import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { requireAuth, AuthRequest } from '../middleware/auth'
import { runJobAlert, runStreakReminder } from '../services/alerts'

const router = Router()
router.use(requireAuth)

const view = (p: { jobAlerts: string; streakReminder: boolean; reminderHour: number; lastJobAlertAt: Date | null }) => ({
  jobAlerts: p.jobAlerts,
  streakReminder: p.streakReminder,
  reminderHour: p.reminderHour,
  lastJobAlertAt: p.lastJobAlertAt,
})

router.get('/', async (req: AuthRequest, res: Response) => {
  const prefs = await prisma.alertPrefs.upsert({ where: { userId: req.userId! }, update: {}, create: { userId: req.userId! } })
  return res.json(view(prefs))
})

router.put('/', async (req: AuthRequest, res: Response) => {
  const schema = z.object({
    jobAlerts: z.enum(['off', 'daily', 'weekly']).optional(),
    streakReminder: z.boolean().optional(),
    reminderHour: z.number().int().min(6).max(23).optional(),
  })
  const result = schema.safeParse(req.body)
  if (!result.success) return res.status(400).json({ error: result.error.flatten() })
  const prefs = await prisma.alertPrefs.upsert({
    where: { userId: req.userId! },
    // Turning job alerts on starts the clock now, so the first email covers
    // jobs from here on rather than everything ever stored.
    update: { ...result.data, ...(result.data.jobAlerts && result.data.jobAlerts !== 'off' && { lastJobAlertAt: new Date() }) },
    create: { userId: req.userId!, ...result.data, lastJobAlertAt: new Date() },
  })
  return res.json(view(prefs))
})

// Send one now, so the user can see what it looks like.
router.post('/test', async (req: AuthRequest, res: Response) => {
  const type = req.body?.type
  if (type === 'jobs') return res.json(await runJobAlert(req.userId!, { force: true }))
  if (type === 'streak') return res.json(await runStreakReminder(req.userId!, { force: true }))
  return res.status(400).json({ error: 'type must be "jobs" or "streak"' })
})

export default router
