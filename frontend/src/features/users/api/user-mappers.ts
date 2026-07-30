import type {
  UserListItem,
  UserListParams,
  UserSortField,
  UsersListResponse,
} from '@/features/users/types'

export type ApiUserListItem = {
  id: number
  login: string
  is_signed_in: boolean
  file_count: number
  file_size: number
}

export type ApiUsersPaginator = {
  current_page: number
  data: ApiUserListItem[]
  last_page: number
  per_page: number
  total: number
  from: number | null
  to: number | null
}

const SORT_FIELD_TO_API: Record<UserSortField, string> = {
  login: 'login',
  isSignedIn: 'is_signed_in',
  fileCount: 'file_count',
  fileSize: 'file_size',
}

function mapUserFromApi(user: ApiUserListItem): UserListItem {
  return {
    id: user.id,
    login: user.login,
    isSignedIn: user.is_signed_in,
    fileCount: user.file_count,
    fileSize: user.file_size,
  }
}

function mapUsersListFromApi(paginator: ApiUsersPaginator): UsersListResponse {
  return {
    items: paginator.data.map(mapUserFromApi),
    page: paginator.current_page,
    perPage: paginator.per_page,
    lastPage: paginator.last_page,
    total: paginator.total,
    from: paginator.from,
    to: paginator.to,
  }
}

function buildUsersListQueryParams(
  params: UserListParams,
): Record<string, unknown> {
  const query: Record<string, unknown> = {
    page: params.page,
    per_page: params.perPage,
    sort: SORT_FIELD_TO_API[params.sort],
    direction: params.direction,
  }

  if (params.filters.length > 0) {
    query.filters = params.filters.map((filter) => ({
      field:
        filter.field === 'isSignedIn'
          ? 'is_signed_in'
          : filter.field === 'fileCount'
            ? 'file_count'
            : filter.field === 'fileSize'
              ? 'file_size'
              : filter.field,
      operator: filter.operator,
      value: filter.value,
    }))
  }

  return query
}

export { mapUserFromApi, mapUsersListFromApi, buildUsersListQueryParams }
