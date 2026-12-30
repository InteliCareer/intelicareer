'use client'

import { LOCALES, useLocaleStore, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

// For pages before sign-in, where there is no profile to save a language to.
export default function LanguageSwitch({ className }: { className?: string }) {
  const { t, locale } = useT()
  const setLocale = useLocaleStore((s) => s.setLocale)
  return (
    <div role="radiogroup" aria-label={t('Language')} className={cn('inline-flex rounded-xl bg-white p-1 ring-2 ring-surface-border', className)}>
      {LOCALES.map((l) => (
        <button
          key={l.code}
          role="radio"
          aria-checked={locale === l.code}
          lang={l.code}
          onClick={() => setLocale(l.code)}
          className={cn('rounded-lg px-2.5 py-1 text-sm font-extrabold', locale === l.code ? 'bg-brand-500 text-white' : 'text-gray-600 hover:text-gray-900')}
        >
          <span aria-hidden>{l.flag}</span> {l.code === 'en' ? 'EN' : 'PT'}
        </button>
      ))}
    </div>
  )
}
