import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const STAGE_LABELS: Record<string, string> = {
  BOOKMARKED:  'Bookmarked',
  APPLIED:     'Applied',
  SCREENING:   'Screening',
  INTERVIEWING:'Interviewing',
  OFFER:       'Offer',
  ACCEPTED:    'Accepted',
  REJECTED:    'Rejected',
  WITHDRAWN:   'Withdrawn',
}

export const STAGE_COLORS: Record<string, string> = {
  BOOKMARKED:   'bg-gray-600',
  APPLIED:      'bg-blue-600',
  SCREENING:    'bg-indigo-500',
  INTERVIEWING: 'bg-violet-600',
  OFFER:        'bg-emerald-600',
  ACCEPTED:     'bg-green-600',
  REJECTED:     'bg-red-600',
  WITHDRAWN:    'bg-gray-600',
}

export const STAGE_DOT: Record<string, string> = {
  BOOKMARKED:   'bg-gray-400',
  APPLIED:      'bg-blue-400',
  SCREENING:    'bg-indigo-400',
  INTERVIEWING: 'bg-violet-400',
  OFFER:        'bg-emerald-400',
  ACCEPTED:     'bg-green-400',
  REJECTED:     'bg-red-400',
  WITHDRAWN:    'bg-gray-400',
}

export const PRIORITY_COLORS: Record<string, string> = {
  LOW:    'text-gray-600 border-gray-300',
  MEDIUM: 'text-blue-600 border-blue-300',
  HIGH:   'text-orange-600 border-orange-300',
  DREAM:  'text-yellow-600 border-yellow-300',
}

export const STAGE_ORDER = [
  'BOOKMARKED',
  'APPLIED',
  'SCREENING',
  'INTERVIEWING',
  'OFFER',
  'ACCEPTED',
  'REJECTED',
  'WITHDRAWN',
]

export function formatSalary(min?: number, max?: number, currency = 'USD') {
  if (!min && !max) return null
  const fmt = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(n)
  if (min && max) return `${fmt(min)} – ${fmt(max)}`
  if (min) return `${fmt(min)}+`
  return fmt(max!)
}

// "3 days ago", "há 3 dias": relative time in the UI language.
export function timeAgo(date: string | Date, locale = 'en') {
  const days = Math.floor((Date.now() - new Date(date).getTime()) / 86400000)
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto', style: 'short' })
  const out = days < 7 ? rtf.format(-days, 'day')
    : days < 30 ? rtf.format(-Math.floor(days / 7), 'week')
    : days < 365 ? rtf.format(-Math.floor(days / 30), 'month')
    : rtf.format(-Math.floor(days / 365), 'year')
  return out.charAt(0).toUpperCase() + out.slice(1)
}

export const SKILL_CATEGORY_COLORS: Record<string, string> = {
  LANGUAGE:    'bg-blue-100 text-blue-700 border border-blue-200',
  FRAMEWORK:   'bg-violet-100 text-violet-700 border border-violet-200',
  DATABASE:    'bg-emerald-100 text-emerald-700 border border-emerald-200',
  CLOUD:       'bg-sky-100 text-sky-700 border border-sky-200',
  DEVOPS:      'bg-orange-100 text-orange-700 border border-orange-200',
  TOOL:        'bg-gray-200/60 text-gray-700 border border-gray-300/50',
  SOFT_SKILL:  'bg-pink-100 text-pink-700 border border-pink-200',
  METHODOLOGY: 'bg-teal-100 text-teal-700 border border-teal-200',
  OTHER:       'bg-gray-200/40 text-gray-700 border border-gray-300/50',
}
