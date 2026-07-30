import {
  buildUsersListQueryParams,
  mapUsersListFromApi,
  type ApiUsersPaginator,
} from '@/features/users/api/user-mappers'
import type { UserListParams, UsersListResponse } from '@/features/users/types'
import { apiClient } from '@/lib/api-client'

async function fetchUsers(params: UserListParams): Promise<UsersListResponse> {
  const { data } = await apiClient.get<ApiUsersPaginator>('/users', {
    params: buildUsersListQueryParams(params),
  })
  return mapUsersListFromApi(data)
}

export { fetchUsers }
