'use client'

import { useState } from 'react'
import { authApi } from '@/lib/api'
import Link from 'next/link'
import Pip from '@/components/mascot/Pip'
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react'
import { useT } from '@/lib/i18n'

export default function ForgotPasswordPage() {
  const { t } = useT()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await authApi.forgotPassword(email)
      setSent(true)
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } }
      setError(t(e.response?.data?.error || 'Something went wrong. Try again.'))
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface px-4">
        <div className="w-full max-w-md text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-brand-100 border border-brand-200 mb-6">
            <Mail className="w-8 h-8 text-brand-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{t('Check your email')}</h1>
          <p className="text-gray-600 mb-2">
            {t('If an account exists for {email}, we sent a password reset link.', { email })}
          </p>
          <p className="text-sm text-gray-500 mb-8">{t('The link expires in 1 hour.')}</p>

          <div className="card p-6 text-left space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-brand-100 flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-brand-600 text-xs font-bold">1</span>
              </div>
              <p className="text-sm text-gray-700">{t('Open the email from InteliCareer')}</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-brand-100 flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-brand-600 text-xs font-bold">2</span>
              </div>
              <p className="text-sm text-gray-700">{t('Click Reset password')}</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-brand-100 flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-brand-600 text-xs font-bold">3</span>
              </div>
              <p className="text-sm text-gray-700">{t('Choose a new password and you’re in')}</p>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <button
              onClick={() => setSent(false)}
              className="text-sm text-brand-600 hover:text-brand-700 transition"
            >
              {t('Try a different email')}
            </button>
            <p className="text-xs text-gray-500">{t('Check your spam folder if you don’t see it.')}</p>
          </div>

          <Link href="/login" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mt-8 transition">
            <ArrowLeft className="w-3.5 h-3.5" /> {t('Back to sign in')}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="mb-4 flex flex-col items-center gap-1">
            <Pip size={88} bob />
            <span className="font-display text-2xl font-semibold text-gray-900">InteliCareer</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{t('Forgot your password?')}</h1>
          <p className="text-gray-500 mt-1 text-sm">{t('Enter your email and we’ll send a reset link')}</p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">{t('Email')}</label>
              <input
                className="input"
                type="email"
                placeholder={t('you@example.com')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                autoFocus
              />
            </div>

            {error && (
              <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? t('Sending…') : t('Send reset link')}
            </button>
          </form>
        </div>

        <div className="text-center mt-6">
          <Link href="/login" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition">
            <ArrowLeft className="w-3.5 h-3.5" /> {t('Back to sign in')}
          </Link>
        </div>
      </div>
    </div>
  )
}
