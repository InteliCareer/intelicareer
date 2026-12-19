// A–F job evaluation — heuristic scoring of a job against the user's profile.
// Inspired by career-ops' weighted 10-dimension evaluation; we ship a smaller
// four-dimension version that runs synchronously with no LLM dependency.

import { prisma } from '../lib/prisma'
import { loadMatchProfile, matchJob } from './jobMatch'

export interface EvaluationBreakdown {
  skills: { score: number; matched: string[]; missing: string[] }
  role:     { score: number; reason: string }
  location: { score: number; reason: string }
  bonuses:  { score: number; reasons: string[] }
}

export interface Evaluation {
  grade: 'A' | 'B' | 'C' | 'D' | 'F'
  score: number // 0–100
  breakdown: EvaluationBreakdown
  summary: string
}

const WEIGHTS = { skills: 50, role: 20, location: 20, bonuses: 10 }

function scoreToGrade(score: number): Evaluation['grade'] {
  if (score >= 85) return 'A'
  if (score >= 70) return 'B'
  if (score >= 55) return 'C'
  if (score >= 40) return 'D'
  return 'F'
}

function scoreLocation(
  jobLocation: string | null,
  isRemote: boolean,
  target: string | null | undefined,
  remotePreferred: boolean,
) {
  if (isRemote && remotePreferred) {
    return { score: 100, reason: 'Remote role — matches your preference' }
  }
  if (isRemote) return { score: 85, reason: 'Remote role' }
  if (!jobLocation) return { score: 50, reason: 'Location unknown' }
  if (target && jobLocation.toLowerCase().includes(target.toLowerCase())) {
    return { score: 100, reason: `Matches target location "${target}"` }
  }
  if (remotePreferred) {
    return { score: 30, reason: 'On-site role — you prefer remote' }
  }
  return { score: 60, reason: 'On-site role (no remote preference set)' }
}

function scoreBonuses(job: {
  visaSponsorship: boolean
  salaryMin: number | null
  salaryMax: number | null
}) {
  const reasons: string[] = []
  let score = 0
  if (job.visaSponsorship) { score += 50; reasons.push('Offers visa sponsorship') }
  if (job.salaryMin || job.salaryMax) { score += 50; reasons.push('Salary disclosed') }
  if (reasons.length === 0) reasons.push('No bonus signals detected')
  return { score: Math.min(100, score), reasons }
}

export async function evaluateJob(userId: string, jobId: string): Promise<Evaluation> {
  const [user, job, me] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, include: { profile: true } }),
    prisma.job.findUnique({ where: { id: jobId } }),
    loadMatchProfile(userId),
  ])
  if (!user) throw new Error('User not found')
  if (!job) throw new Error('Job not found')

  // Skills: the share of the skills the job asks for that you have, and
  // the ones you are missing (whole-word matches from the skill catalog).
  const m = matchJob(job, me)
  const asked = m.matched.length + m.missing.length
  const skills = {
    score: !m.tech ? 0 : asked ? Math.round((m.matched.length / asked) * 100) : 50,
    matched: m.matched,
    missing: m.missing,
  }
  // Role: a tech role matching your target, at a level that fits you.
  const levelNote = m.seniority === 'senior' ? 'senior role' : m.seniority === 'junior' ? 'entry-level role' : 'mid-level role'
  const role = !m.tech
    ? { score: 0, reason: 'Not a tech role' }
    : {
        score: Math.round((m.roleHit ? 60 : 25) + (m.seniority === 'junior' ? 40 : m.seniority === 'mid' ? 30 : (me.years ?? 0) >= 5 ? 30 : 5) - (m.yearsAsked !== null && me.years !== null && m.yearsAsked > me.years + 1 ? 20 : 0)),
        reason: `${m.roleHit ? 'Matches your target role' : 'Title differs from your target role'}, ${levelNote}${m.yearsAsked ? `, asks for ${m.yearsAsked}+ years` : ''}`,
      }
  role.score = Math.max(0, Math.min(100, role.score))
  const location = scoreLocation(
    job.location,
    job.isRemote,
    user.profile?.targetLocation,
    user.profile?.isRemotePreferred ?? false,
  )
  const bonuses  = scoreBonuses({
    visaSponsorship: job.visaSponsorship,
    salaryMin: job.salaryMin,
    salaryMax: job.salaryMax,
  })

  const total = Math.round(
    (skills.score   * WEIGHTS.skills   +
     role.score     * WEIGHTS.role     +
     location.score * WEIGHTS.location +
     bonuses.score  * WEIGHTS.bonuses) / 100,
  )

  const grade = scoreToGrade(total)
  const summary = buildSummary(grade, skills, role, location)

  const evalData: Evaluation = {
    grade,
    score: total,
    breakdown: { skills, role, location, bonuses },
    summary,
  }

  await prisma.job.update({
    where: { id: jobId },
    data: {
      evaluationGrade: grade,
      evaluationScore: total,
      evaluationJson: JSON.stringify(evalData),
      evaluatedAt: new Date(),
    },
  })

  return evalData
}

function buildSummary(
  grade: Evaluation['grade'],
  skills: EvaluationBreakdown['skills'],
  role: EvaluationBreakdown['role'],
  location: EvaluationBreakdown['location'],
): string {
  const head =
    grade === 'A' ? 'Excellent fit.' :
    grade === 'B' ? 'Strong fit.' :
    grade === 'C' ? 'Moderate fit.' :
    grade === 'D' ? 'Weak fit.' :
                    'Poor fit.'
  const parts: string[] = [head]
  if (skills.matched.length > 0) {
    parts.push(`Matches ${skills.matched.length} of your skills (${skills.matched.slice(0, 5).join(', ')}).`)
  }
  if (skills.missing.length > 0 && skills.missing.length <= 5) {
    parts.push(`Gaps: ${skills.missing.join(', ')}.`)
  } else if (skills.missing.length > 5) {
    parts.push(`${skills.missing.length} skill gaps.`)
  }
  parts.push(role.reason + '.')
  parts.push(location.reason + '.')
  return parts.join(' ')
}
