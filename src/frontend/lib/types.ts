// Shared frontend types for the Auto Apply feature. Anything imported from
// here must stay flat (no React, no axios) so it can be reused by any client
// component or the chat panel without circular imports.

export interface Job {
  id: string
  title: string
  company: string
  location: string | null
  isRemote: boolean
  workMode?: string
  salaryMin: number | null
  salaryMax: number | null
  currency: string | null
  description: string | null
  applyUrl: string | null
  sourceUrl: string | null
  tags: string | null
  visaSponsorship: boolean
  source: string
  postedAt: string
  scrapedAt: string
  autoApplyStatus: string
  evaluationGrade?: string | null
  evaluationScore?: number | null
  evaluationJson?: string | null
  match?: JobMatch
}

// How well a job fits your profile (server: services/jobMatch).
export interface JobMatch {
  score: number
  fit: 'great' | 'good' | 'stretch' | 'no'
  matched: string[]
  missing: string[]
  reasons: string[]
  seniority: 'junior' | 'mid' | 'senior'
}

export interface ResumeInfo {
  hasResume: boolean
  fileName?: string
  uploadedAt?: string
}

export interface ProfileState {
  targetRole: string | null
  yearsExperience: number | null
  isRemotePreferred: boolean
  targetLocation: string | null
}

export interface Portal {
  key: string
  company: string
  ats: 'greenhouse' | 'lever' | 'ashby'
  category: 'ai' | 'devtools' | 'fintech' | 'bigtech' | 'other'
}

export interface EvaluationData {
  grade: 'A' | 'B' | 'C' | 'D' | 'F'
  score: number
  summary: string
  breakdown: {
    skills:   { score: number; matched: string[]; missing: string[] }
    role:     { score: number; reason: string }
    location: { score: number; reason: string }
    bonuses:  { score: number; reasons: string[] }
  }
}

export interface ScraperStats {
  total: number
  remote: number
  withVisa: number
  lastScrape: string | null
  bySource: { source: string; count: number }[]
  byStatus: { status: string; count: number }[]
}

export interface AutoApplyStats {
  total: number
  applied: number
  queued: number
  errors: number
  saved: number
  skipped?: number
}

export const GRADE_STYLES: Record<string, string> = {
  A: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  B: 'bg-lime-100 text-lime-700 border-lime-200',
  C: 'bg-amber-100 text-amber-700 border-amber-200',
  D: 'bg-orange-100 text-orange-700 border-orange-200',
  F: 'bg-red-100 text-red-700 border-red-200',
}

export const SOURCE_COLORS: Record<string, string> = {
  remotive:   'bg-green-100 text-green-700 border-green-200',
  arbeitnow:  'bg-blue-100 text-blue-700 border-blue-200',
  remoteok:   'bg-purple-100 text-purple-700 border-purple-200',
  greenhouse: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  lever:      'bg-cyan-100 text-cyan-700 border-cyan-200',
  ashby:      'bg-indigo-100 text-indigo-700 border-indigo-200',
  seed:       'bg-gray-200/40 text-gray-700 border-gray-300/50',
}

export function sourceColor(source: string) {
  return SOURCE_COLORS[source] || SOURCE_COLORS.seed
}
