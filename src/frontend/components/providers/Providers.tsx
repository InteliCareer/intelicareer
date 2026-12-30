'use client'

import { MutationCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { sessionEvents } from '@/store/auth'
import { LocaleSync } from '@/lib/i18n'

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => {
    const client: QueryClient = new QueryClient({
      defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
      // Almost any action can earn XP or extend the streak (moving an
      // application, adding a note, finishing a topic), so refresh progress
      // after every successful mutation instead of wiring it page by page.
      mutationCache: new MutationCache({
        onSuccess: () => {
          client.invalidateQueries({ queryKey: ['progress'] })
        },
      }),
    })
    return client
  })

  // Signing in or out drops everything cached, so one person never sees
  // another's data after a sign-out in the same tab.
  useEffect(() => {
    // After the current render, so screens unmount before their data goes.
    const clear = () => setTimeout(() => queryClient.clear(), 0)
    sessionEvents.addEventListener('change', clear)
    return () => sessionEvents.removeEventListener('change', clear)
  }, [queryClient])

  return (
    <QueryClientProvider client={queryClient}>
      <LocaleSync />
      {children}
    </QueryClientProvider>
  )
}
