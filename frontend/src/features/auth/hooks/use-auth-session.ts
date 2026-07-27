import { useQuery } from '@tanstack/react-query'
import { fetchCurrentUser } from '@/features/auth/api/auth-api'
import { authKeys } from '@/features/auth/api/query-keys'
import { getAuthToken } from '@/lib/auth-token'

export function useAuthSession() {
  const hasToken = Boolean(getAuthToken())

  return useQuery({
    queryKey: authKeys.session(),
    queryFn: fetchCurrentUser,
    enabled: hasToken,
    retry: false,
  })
}

export function useIsAuthenticated(): boolean {
  const { data: user, isSuccess } = useAuthSession()
  return Boolean(getAuthToken()) && isSuccess && Boolean(user)
}
