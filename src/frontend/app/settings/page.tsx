import { redirect } from 'next/navigation'

// Moved into Profile.
export default function Page() {
  redirect('/profile?tab=settings')
}
