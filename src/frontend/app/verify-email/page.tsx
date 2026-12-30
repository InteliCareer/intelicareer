'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/auth'
import { authApi } from '@/lib/api'
import { CheckCircle, XCircle, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useT } from '@/lib/i18n'

// useSearchParams forces dynamic rendering — wrap the inner component in a
// Suspense boundary so Next.js can statically prerender the loading shell.
export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<VerifyEmailFallback />}>
      <VerifyEmailInner />
    </Suspense>
  )
}

function VerifyEmailFallback() {
  const { t } = useT()
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface px-4">
      <div className="w-full max-w-md text-center">
        <Loader2 className="w-12 h-12 text-brand-600 animate-spin mx-auto mb-4" />
        <h1 className="text-xl font-bold text-gray-900">{t('Loading…')}</h1>
      </div>
    </div>
  )
}

function VerifyEmailInner() {
  const { t } = useT()
  const searchParams = useSearchParams()
  const router = useRouter()
  const { login } = useAuthStore()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const token = searchParams.get('token')
    const email = searchParams.get('email')
    if (!token || !email) {
      setStatus('error')
      setMessage('Verification link is missing its token or email.')
      return
    }

    authApi.verifyEmail(token, email)
      .then(({ data }) => {
        setStatus('success')
        setMessage(data.message || 'Email verified!')
        // Auto-login after verification
        if (data.accessToken) {
          login(data.user, data.accessToken, data.refreshToken)
          setTimeout(() => router.push('/dashboard'), 2000)
        }
      })
      .catch((err) => {
        setStatus('error')
        setMessage(err.response?.data?.error || 'Verification failed.')
      })
  }, [searchParams, login, router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface px-4">
      <div className="w-full max-w-md text-center">
        {status === 'loading' && (
          <>
            <Loader2 className="w-12 h-12 text-brand-600 animate-spin mx-auto mb-4" />
            <h1 className="text-xl font-bold text-gray-900">{t('Verifying your email…')}</h1>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 border border-emerald-200 mb-6">
              <CheckCircle className="w-8 h-8 text-emerald-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{t('Email verified!')}</h1>
            <p className="text-gray-600 mb-6">{t(message)}</p>
            <p className="text-sm text-gray-500">{t('Taking you to your home page…')}</p>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 border border-red-200 mb-6">
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{t('Verification failed')}</h1>
            <p className="text-gray-600 mb-6">{t(message)}</p>
            <div className="space-y-3">
              <Link
                href="/register"
                className="btn-primary inline-block px-6 py-2"
              >
                {t('Register again')}
              </Link>
              <p className="text-sm text-gray-500">
                {t('Or')} <Link href="/login" className="text-brand-600 hover:text-brand-700">{t('sign in')}</Link> {t('if you already verified.')}
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
