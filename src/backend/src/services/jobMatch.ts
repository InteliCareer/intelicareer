// How well a job fits the user: the "For you" filter on Find jobs and the
// A–F evaluation both read this. Signals:
//   - is it a tech role at all (company scans pull in sales, recruiting...);
//   - the share of the skills the job asks for that you have (resume,
//     profile and roadmap skills);
//   - does the title match your target role (or your active roadmap);
//   - seniority and required years against your experience;
//   - remote or location against your preference.

import { prisma } from '../lib/prisma'
import { findRoadmap } from '../data/roadmaps'
import { extractSkills } from './skills'

export interface MatchProfile {
  skills: Set<string>
  years: number | null
  roleWords: string[]
  roleLabel: string | null
  remote: boolean
  location: string | null
}

export type Fit = 'great' | 'good' | 'stretch' | 'no'

export interface JobMatch {
  score: number
  fit: Fit
  matched: string[]
  missing: string[]
  reasons: string[]
  seniority: 'junior' | 'mid' | 'senior'
  roleHit: boolean
  tech: boolean
  yearsAsked: number | null
}

export interface MatchableJob {
  title: string
  description: string | null
  tags?: string | null
  isRemote: boolean
  location: string | null
  // Skills already tagged on the job; detected from the text when absent.
  skills?: string[]
}

// Words in a free-text target role that say nothing about the role itself
// ("I want an entry level software engineer job").
const STOPWORDS = new Set([
  'i', 'im', 'want', 'wanna', 'would', 'like', 'to', 'be', 'become', 'an', 'a', 'the', 'as', 'in', 'at', 'for', 'of',
  'my', 'first', 'role', 'roles', 'job', 'jobs', 'position', 'work', 'working', 'looking', 'career', 'and', 'or',
  'entry', 'level', 'junior', 'jr', 'senior', 'sr', 'mid', 'intern', 'internship', 'new', 'grad', 'remote',
])

const NON_TECH = /\b(account (executive|manager|director)|sales|business development|bdr|sdr|recruit(er|ing|ment)|talent|sourcer|partnerships?|marketing|growth marketer|finance|financial|accountant|accounting|controller|legal|counsel|attorney|paralegal|people (partner|ops|operations)|hr\b|human resources|office manager|executive assistant|events?\b|communications|public relations|pr manager|customer success|account management|procurement|payroll|workplace|facilities|program manager|community manager|content (writer|strategist)|copywriter)\b/i

const TECH = /\b(engineer|engineering|developer|dev|programmer|software|swe|sde|front[- ]?end|back[- ]?end|full[- ]?stack|data|machine learning|ml|ai|devops|sre|reliability|qa|quality assurance|test(ing)?|tester|automation|cloud|platform|infrastructure|security|mobile|ios|android|web|(?:data|analytics|bi|product|quantitative) analyst|scientist|technical staff|architect)\b/i

const SENIOR = /\b(senior|sr\.?|staff|principal|lead|head|director|manager|vp|vice president|chief|distinguished|architect)\b/i
const JUNIOR = /\b(junior|jr\.?|entry[- ]level|entry|graduate|new grad|intern|internship|trainee|apprentice|early[- ]career|associate)\b/i

// Role words that only say "a tech job". They count, but less than words
// that name the kind of work (backend, data, frontend...).
const GENERIC_ROLE = new Set(['software', 'engineer', 'engineering', 'developer', 'dev', 'programmer', 'swe', 'sde', 'tech', 'technology', 'it'])

// Specialised tracks a junior generalist is rarely hired into.
const SPECIALIST = /\b(research|researcher|scientist|prompt|gtm|go[- ]to[- ]market|forward deployed|solutions?|sales engineer|hardware|firmware|silicon|asic|fpga|kernel|compiler|gpu|accelerator)\b/i

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export async function loadMatchProfile(userId: string): Promise<MatchProfile> {
  const [profile, progress, userSkills] = await Promise.all([
    prisma.userProfile.findUnique({ where: { userId } }),
    prisma.userProgress.findUnique({ where: { userId }, select: { activeRoadmap: true, paths: true } }),
    prisma.userSkill.findMany({ where: { userId }, select: { skill: { select: { name: true } } } }),
  ])
  const words = (profile?.targetRole ?? '')
    .toLowerCase()
    .split(/[^a-z0-9+#.-]+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w))
  // Role words of every path the user follows count too ("backend",
  // "security", "web3"): someone on Backend + Cybersecurity wants both.
  const followed = progress?.paths?.length ? progress.paths : progress?.activeRoadmap ? [progress.activeRoadmap] : []
  const roadmapRoles = followed.flatMap((slug) => findRoadmap(slug)?.roles ?? [])
  const roleWords = [...new Set([...words, ...roadmapRoles])]
  return {
    skills: new Set(userSkills.map((s) => s.skill.name)),
    years: profile?.yearsExperience ?? null,
    roleWords,
    roleLabel: profile?.targetRole ?? null,
    remote: profile?.isRemotePreferred ?? false,
    location: profile?.targetLocation ?? null,
  }
}

// "3+ years", "at least 5 years", "2-4 yrs": the smallest number asked for.
function yearsAsked(text: string): number | null {
  const found = [...text.matchAll(/(\d{1,2})\s*\+?\s*(?:-|to|–)?\s*(?:\d{1,2}\s*)?\+?\s*(?:years|yrs)/gi)]
    .map((m) => parseInt(m[1], 10))
    .filter((n) => n > 0 && n < 20)
  return found.length ? Math.min(...found) : null
}

export function matchJob(job: MatchableJob, me: MatchProfile): JobMatch {
  const title = job.title
  const text = `${job.description ?? ''}`
  const reasons: string[] = []

  const nonTech = NON_TECH.test(title)
  const tech = !nonTech && TECH.test(title)

  const asked = job.skills ?? extractSkills(`${title}\n${job.tags ?? ''}\n${text}`).map((s) => s.name)
  const matched = asked.filter((s) => me.skills.has(s))
  const missing = asked.filter((s) => !me.skills.has(s))

  // "Member of Technical Staff" is a general title, not a staff level.
  const levelTitle = title.replace(/member of technical staff/i, '')
  const seniority = SENIOR.test(levelTitle) ? 'senior' : JUNIOR.test(levelTitle) ? 'junior' : 'mid'
  const years = yearsAsked(text)
  const hits = me.roleWords.filter((w) => new RegExp(`\\b${escapeRe(w)}\\b`, 'i').test(title))
  const specificHit = hits.some((w) => !GENERIC_ROLE.has(w))
  const roleHit = hits.length > 0
  const specialist = SPECIALIST.test(title)

  if (!tech) {
    return {
      score: 5, fit: 'no', matched, missing, seniority, roleHit, tech, yearsAsked: years,
      reasons: [nonTech ? 'Not a tech role' : 'Title doesn’t look like a tech role'],
    }
  }

  // Skills: the share of what the job asks for that you have. Few skills
  // detected means a weak signal, so it pulls toward the middle.
  let skillFit = 0.45
  if (asked.length > 0) {
    const coverage = matched.length / asked.length
    const weight = Math.min(asked.length, 6) / 6
    skillFit = coverage * weight + 0.45 * (1 - weight)
    reasons.push(`You have ${matched.length} of ${asked.length} skills it asks for`)
  } else if (me.skills.size > 0) {
    reasons.push('No specific skills listed')
  }

  let roleFit = me.roleWords.length === 0 ? 0.6 : specificHit ? 1 : roleHit ? 0.6 : 0.3
  if (specialist) {
    roleFit *= 0.5
    reasons.push('Specialised track')
  } else if (specificHit) reasons.push('Matches your target role')

  const myYears = me.years
  let levelFit: number
  if (seniority === 'junior') {
    levelFit = 1
    reasons.push('Entry-level role')
  } else if (seniority === 'senior') {
    levelFit = myYears === null ? 0.5 : myYears >= 5 ? 0.85 : myYears >= 3 ? 0.4 : 0.1
    if (myYears !== null && myYears < 5) reasons.push('Senior role')
  } else {
    levelFit = myYears === null ? 0.75 : myYears >= 2 ? 0.9 : 0.7
  }
  if (years !== null && myYears !== null && years > myYears + 1) {
    levelFit *= years > myYears + 3 ? 0.25 : 0.6
    reasons.push(`Asks for ${years}+ years`)
  } else if (years !== null && myYears !== null && years <= myYears) {
    reasons.push(`Asks for ${years}+ years, you have ${myYears}`)
  }

  let placeFit = 0.8
  const placeMatches = me.location && job.location?.toLowerCase().includes(me.location.toLowerCase())
  if (job.isRemote) {
    placeFit = 1
    if (me.remote) reasons.push('Remote, like you wanted')
  } else if (placeMatches) {
    placeFit = 1
    reasons.push(`In ${me.location}`)
  } else if (me.remote) {
    placeFit = 0.35
    reasons.push('Not remote')
  }

  let score = Math.round(100 * (0.4 * skillFit + 0.2 * roleFit + 0.25 * levelFit + 0.15 * placeFit))
  // Seniority is a hard limit for juniors: strong skills don't make a staff
  // role a fit with two years of experience.
  const tooSenior = myYears !== null && ((seniority === 'senior' && myYears < 3) || (years !== null && years > myYears + 3))
  if (tooSenior) score = Math.min(score, 30)
  const fit: Fit = score >= 70 ? 'great' : score >= 55 ? 'good' : score >= 40 ? 'stretch' : 'no'
  return { score, fit, matched, missing, reasons, seniority, roleHit, tech, yearsAsked: years }
}
