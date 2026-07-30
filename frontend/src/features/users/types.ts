import type { TablePageSize } from '@/lib/build-page-items'

type UserListItem = {
  id: number
  login: string
  isSignedIn: boolean
  fileCount: number
  fileSize: number
}

type UserSortField = 'login' | 'isSignedIn' | 'fileCount' | 'fileSize'

type UserSortDirection = 'asc' | 'desc'

type UserColumnId = 'login' | 'isSignedIn' | 'fileCount' | 'fileSize'

type UserColumnSearchFilter = {
  search: string
}

type UsersColumnFilters = Partial<Record<UserColumnId, UserColumnSearchFilter>>

type UserFilterOperator = 'contains' | 'eq'

type UserListFilter = {
  field: UserColumnId
  operator: UserFilterOperator
  value: string
}

type UserListParams = {
  page: number
  perPage: number
  sort: UserSortField
  direction: UserSortDirection
  filters: UserListFilter[]
}

type UsersListResponse = {
  items: UserListItem[]
  page: number
  perPage: number
  lastPage: number
  total: number
  from: number | null
  to: number | null
}

type UsersListPageFilters = {
  sort: UserSortField | null
  direction: UserSortDirection
  columns: UsersColumnFilters
}

type UsersListPagePreferences = {
  columns: Record<string, never>
  perPage: TablePageSize
  filters: UsersListPageFilters
}

const DEFAULT_USERS_COLUMN_FILTERS: UsersColumnFilters = {}

const DEFAULT_USER_LIST_PARAMS: UserListParams = {
  page: 1,
  perPage: 10,
  sort: 'login',
  direction: 'asc',
  filters: [],
}

export {
  DEFAULT_USER_LIST_PARAMS,
  DEFAULT_USERS_COLUMN_FILTERS,
}
export type {
  UserListItem,
  UserSortField,
  UserSortDirection,
  UserColumnId,
  UserColumnSearchFilter,
  UsersColumnFilters,
  UserFilterOperator,
  UserListFilter,
  UserListParams,
  UsersListResponse,
  UsersListPageFilters,
  UsersListPagePreferences,
}
