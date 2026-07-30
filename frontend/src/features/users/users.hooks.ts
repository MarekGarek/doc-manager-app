import { useQuery } from '@tanstack/react-query'
import { fetchUsers } from '@/features/users/api/users-api'
import { userKeys } from '@/features/users/api/query-keys'
import type { UserListParams } from '@/features/users/types'

function useUsersList(params: UserListParams, enabled = true) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: () => fetchUsers(params),
    staleTime: 30_000,
    placeholderData: (previous) => previous,
    enabled,
  })
}

export { useUsersList }
