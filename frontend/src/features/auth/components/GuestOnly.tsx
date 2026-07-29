import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { AuthSessionLoading } from '@/features/auth/components/AuthSessionLoading'
import { useAuthSession } from '@/features/auth/auth.hooks'
import { getAuthToken } from '@/lib/auth-token'

type GuestOnlyProps = {
  children: ReactNode
}

export function GuestOnly({ children }: GuestOnlyProps) {
  const hasToken = Boolean(getAuthToken())
  const { isLoading, isSuccess } = useAuthSession()

  if (hasToken && isLoading) {
    return <AuthSessionLoading />
  }

  if (hasToken && isSuccess) {
    return <Navigate to="/documents" replace />
  }

  return children
}
