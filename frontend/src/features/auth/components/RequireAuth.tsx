import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { AuthSessionLoading } from '@/features/auth/components/AuthSessionLoading'
import { useAuthSession } from '@/features/auth/hooks/use-auth-session'
import { getAuthToken } from '@/lib/auth-token'

type RequireAuthProps = {
  children: ReactNode
}

export function RequireAuth({ children }: RequireAuthProps) {
  const location = useLocation()
  const hasToken = Boolean(getAuthToken())
  const { isLoading, isError, isSuccess } = useAuthSession()

  if (!hasToken) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (isLoading) {
    return <AuthSessionLoading />
  }

  if (isError || !isSuccess) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}
