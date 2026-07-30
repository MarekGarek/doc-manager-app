import { TABLE_PAGE_SIZE_OPTIONS, type TablePageSize } from '@/lib/build-page-items'
import { DEFAULT_DOCUMENT_TABLE_COLUMN_VISIBILITY } from '@/features/documents/document-table-columns'
import type {
  DocumentSortDirection,
  DocumentSortField,
  DocumentsListPageFilters,
  DocumentsListPagePreferences,
} from '@/features/documents/types'
import { DEFAULT_TAG_TABLE_COLUMN_VISIBILITY } from '@/features/tags/types'
import type {
  TagsListPageFilters,
  TagsListPagePreferences,
} from '@/features/tags/types'
import type {
  UsersListPageFilters,
  UsersListPagePreferences,
} from '@/features/users/types'
import { DEFAULT_USERS_COLUMN_FILTERS } from '@/features/users/types'

const DEFAULT_DOCUMENTS_COLUMN_FILTERS = {}
const DEFAULT_TAGS_COLUMN_FILTERS = {}

type ListPageId = 'documents' | 'tags' | 'users'

type ListPagePreferencesStore = {
  documents: DocumentsListPagePreferences
  tags: TagsListPagePreferences
  users: UsersListPagePreferences
}

const DOCUMENT_SORT_FIELDS: DocumentSortField[] = [
  'id',
  'name',
  'originalFilename',
  'size',
  'createdAt',
  'updatedAt',
]

const DOCUMENT_SORT_DIRECTIONS: DocumentSortDirection[] = ['asc', 'desc']

const DEFAULT_DOCUMENTS_LIST_PAGE_PREFERENCES: DocumentsListPagePreferences = {
  columns: DEFAULT_DOCUMENT_TABLE_COLUMN_VISIBILITY,
  perPage: 10,
  filters: {
    sort: null,
    direction: 'asc',
    columns: DEFAULT_DOCUMENTS_COLUMN_FILTERS,
  },
}

const DEFAULT_TAGS_LIST_PAGE_PREFERENCES: TagsListPagePreferences = {
  columns: DEFAULT_TAG_TABLE_COLUMN_VISIBILITY,
  perPage: 10,
  filters: {
    columns: DEFAULT_TAGS_COLUMN_FILTERS,
  },
}

const USER_SORT_FIELDS = ['login', 'isSignedIn', 'fileCount', 'fileSize'] as const
const USER_SORT_DIRECTIONS = ['asc', 'desc'] as const
const USER_COLUMN_IDS = ['login', 'isSignedIn', 'fileCount', 'fileSize'] as const

const DEFAULT_USERS_LIST_PAGE_PREFERENCES: UsersListPagePreferences = {
  columns: {},
  perPage: 10,
  filters: {
    sort: null,
    direction: 'asc',
    columns: DEFAULT_USERS_COLUMN_FILTERS,
  },
}

const DEFAULTS_BY_PAGE: {
  documents: DocumentsListPagePreferences
  tags: TagsListPagePreferences
  users: UsersListPagePreferences
} = {
  documents: DEFAULT_DOCUMENTS_LIST_PAGE_PREFERENCES,
  tags: DEFAULT_TAGS_LIST_PAGE_PREFERENCES,
  users: DEFAULT_USERS_LIST_PAGE_PREFERENCES,
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isTablePageSize(value: unknown): value is TablePageSize {
  return (
    typeof value === 'number' &&
    (TABLE_PAGE_SIZE_OPTIONS as readonly number[]).includes(value)
  )
}

function mergeColumnVisibility<T extends Record<string, boolean>>(
  defaults: T,
  saved: unknown,
): T {
  if (!isRecord(saved)) {
    return defaults
  }

  const merged = { ...defaults }
  for (const key of Object.keys(defaults) as (keyof T)[]) {
    const value = saved[key as string]
    if (typeof value === 'boolean') {
      merged[key] = value as T[keyof T]
    }
  }

  return merged
}

const DOCUMENT_COLUMN_IDS = [
  'id',
  'name',
  'originalFilename',
  'size',
  'createdAt',
  'updatedAt',
  'tags',
] as const

function parseDocumentsColumnFilters(
  saved: unknown,
): DocumentsListPageFilters['columns'] {
  const columns: DocumentsListPageFilters['columns'] = {}

  if (!isRecord(saved)) {
    return columns
  }

  for (const columnId of DOCUMENT_COLUMN_IDS) {
    const column = saved[columnId]
    if (!isRecord(column)) {
      continue
    }

    const filter: DocumentsListPageFilters['columns'][typeof columnId] = {}

    if (typeof column.search === 'string' && column.search.length > 0) {
      filter.search = column.search
    }

    if (columnId === 'tags') {
      if (Array.isArray(column.tags)) {
        const tags = column.tags
          .filter((tag): tag is string => typeof tag === 'string')
          .map((tag) => tag.trim())
          .filter((tag) => tag.length > 0)
        if (tags.length > 0) {
          filter.tags = tags
        }
      } else if (column.tag === null || typeof column.tag === 'string') {
        if (column.tag) {
          filter.tags = [column.tag]
        }
      }
    }

    if (Object.keys(filter).length > 0) {
      columns[columnId] = filter
    }
  }

  return columns
}

function parseDocumentsFilters(saved: unknown): DocumentsListPageFilters {
  const defaults = DEFAULT_DOCUMENTS_LIST_PAGE_PREFERENCES.filters
  if (!isRecord(saved)) {
    return defaults
  }

  const legacyNameSearch =
    typeof saved.nameSearch === 'string' ? saved.nameSearch.trim() : ''
  const columns = parseDocumentsColumnFilters(saved.columns)

  if (legacyNameSearch.length > 0 && !columns.name) {
    columns.name = { search: legacyNameSearch }
  }

  if (
    (saved.tag === null || typeof saved.tag === 'string') &&
    saved.tag &&
    !columns.tags
  ) {
    columns.tags = { tags: [saved.tag] }
  }

  const sortValue = saved.sort
  const parsedSort =
    sortValue === null
      ? null
      : DOCUMENT_SORT_FIELDS.includes(sortValue as DocumentSortField)
        ? (sortValue as DocumentSortField)
        : defaults.sort

  return {
    sort: parsedSort,
    direction: DOCUMENT_SORT_DIRECTIONS.includes(
      saved.direction as DocumentSortDirection,
    )
      ? (saved.direction as DocumentSortDirection)
      : defaults.direction,
    columns,
  }
}

function parseTagsColumnFilters(saved: unknown): TagsListPageFilters['columns'] {
  const columns: TagsListPageFilters['columns'] = {}

  if (!isRecord(saved)) {
    return columns
  }

  const nameColumn = saved.name
  if (isRecord(nameColumn) && typeof nameColumn.search === 'string') {
    const search = nameColumn.search.trim()
    if (search.length > 0) {
      columns.name = { search }
    }
  }

  return columns
}

function parseTagsFilters(saved: unknown): TagsListPageFilters {
  const defaults = DEFAULT_TAGS_LIST_PAGE_PREFERENCES.filters
  if (!isRecord(saved)) {
    return defaults
  }

  const legacyNameSearch =
    typeof saved.nameSearch === 'string' ? saved.nameSearch.trim() : ''
  const columns = parseTagsColumnFilters(saved.columns)

  if (legacyNameSearch.length > 0 && !columns.name) {
    columns.name = { search: legacyNameSearch }
  }

  return { columns }
}

function parseUsersColumnFilters(saved: unknown): UsersListPageFilters['columns'] {
  const columns: UsersListPageFilters['columns'] = {}

  if (!isRecord(saved)) {
    return columns
  }

  for (const columnId of USER_COLUMN_IDS) {
    const column = saved[columnId]
    if (!isRecord(column)) {
      continue
    }

    if (typeof column.search === 'string' && column.search.length > 0) {
      columns[columnId] = { search: column.search }
    }
  }

  return columns
}

function parseUsersFilters(saved: unknown): UsersListPageFilters {
  const defaults = DEFAULT_USERS_LIST_PAGE_PREFERENCES.filters
  if (!isRecord(saved)) {
    return defaults
  }

  const legacyLoginSearch =
    typeof saved.loginSearch === 'string' ? saved.loginSearch.trim() : ''
  const columns = parseUsersColumnFilters(saved.columns)

  if (legacyLoginSearch.length > 0 && !columns.login) {
    columns.login = { search: legacyLoginSearch }
  }

  const sortValue = saved.sort
  const parsedSort =
    sortValue === null
      ? null
      : USER_SORT_FIELDS.includes(sortValue as (typeof USER_SORT_FIELDS)[number])
        ? (sortValue as UsersListPageFilters['sort'])
        : defaults.sort

  return {
    sort: parsedSort,
    direction: USER_SORT_DIRECTIONS.includes(
      saved.direction as (typeof USER_SORT_DIRECTIONS)[number],
    )
      ? (saved.direction as UsersListPageFilters['direction'])
      : defaults.direction,
    columns,
  }
}

function parsePagePreferences<Page extends ListPageId>(
  page: Page,
  saved: unknown,
): (typeof DEFAULTS_BY_PAGE)[Page] {
  const defaults = DEFAULTS_BY_PAGE[page]

  if (!isRecord(saved)) {
    return defaults
  }

  if (page === 'documents') {
    return {
      columns: mergeColumnVisibility(
        DEFAULT_DOCUMENTS_LIST_PAGE_PREFERENCES.columns,
        saved.columns,
      ),
      perPage: isTablePageSize(saved.perPage) ? saved.perPage : defaults.perPage,
      filters: parseDocumentsFilters(saved.filters),
    } as (typeof DEFAULTS_BY_PAGE)[Page]
  }

  if (page === 'tags') {
    return {
      columns: mergeColumnVisibility(
        DEFAULT_TAGS_LIST_PAGE_PREFERENCES.columns,
        saved.columns,
      ),
      perPage: isTablePageSize(saved.perPage) ? saved.perPage : defaults.perPage,
      filters: parseTagsFilters(saved.filters),
    } as (typeof DEFAULTS_BY_PAGE)[Page]
  }

  return {
    columns: {},
    perPage: isTablePageSize(saved.perPage) ? saved.perPage : defaults.perPage,
    filters: parseUsersFilters(saved.filters),
  } as (typeof DEFAULTS_BY_PAGE)[Page]
}

function parseListPagePreferencesStore(
  saved: unknown,
): ListPagePreferencesStore {
  const store = isRecord(saved) ? saved : {}

  return {
    documents: parsePagePreferences('documents', store.documents),
    tags: parsePagePreferences('tags', store.tags),
    users: parsePagePreferences('users', store.users),
  }
}

function getDefaultPagePreferences<Page extends ListPageId>(
  page: Page,
): (typeof DEFAULTS_BY_PAGE)[Page] {
  return DEFAULTS_BY_PAGE[page]
}

export {
  DEFAULT_DOCUMENTS_LIST_PAGE_PREFERENCES,
  DEFAULT_TAGS_LIST_PAGE_PREFERENCES,
  DEFAULT_USERS_LIST_PAGE_PREFERENCES,
  getDefaultPagePreferences,
  parseListPagePreferencesStore,
  parsePagePreferences,
}
export type { ListPageId, ListPagePreferencesStore }
