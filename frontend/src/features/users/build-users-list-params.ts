import type {
  UserListParams,
  UserSortDirection,
  UserSortField,
  UsersColumnFilters,
} from '@/features/users/types'

function buildListParamsFromUiState(options: {
  page: number
  perPage: number
  sort: UserSortField | null
  direction: UserSortDirection
  columns: UsersColumnFilters
}): UserListParams {
  const filters: UserListParams['filters'] = []

  const login = options.columns.login?.search?.trim() ?? ''
  if (login.length > 0) {
    filters.push({ field: 'login', operator: 'contains', value: login })
  }

  return {
    page: options.page,
    perPage: options.perPage,
    sort: options.sort ?? 'login',
    direction: options.direction,
    filters,
  }
}

export { buildListParamsFromUiState }
