import type { DocumentsListPagePreferences } from '@/features/documents/types'
import type { TagsListPagePreferences } from '@/features/tags/types'
import type { UsersListPagePreferences } from '@/features/users/types'
import {
  parseListPagePreferencesStore,
  parsePagePreferences,
  type ListPageId,
  type ListPagePreferencesStore,
} from '@/lib/list-page-preferences'

type ApiDocumentsListPagePreferences = {
  per_page: number
  columns: Record<string, boolean>
  filters: {
    sort: string | null
    direction: string
    columns: Record<string, { search?: string; tag?: string | null; tags?: string[] }>
  }
}

type ApiTagsListPagePreferences = {
  per_page: number
  columns: Record<string, boolean>
  filters: {
    columns: Record<string, { search?: string }>
  }
}

type ApiUsersListPagePreferences = {
  per_page: number
  columns: Record<string, never>
  filters: {
    sort: string | null
    direction: string
    columns: Record<string, { search?: string }>
  }
}

type ApiListPagePreferencesStore = {
  documents: ApiDocumentsListPagePreferences
  tags: ApiTagsListPagePreferences
  users: ApiUsersListPagePreferences
}

const DOCUMENT_COLUMN_TO_API: Record<string, string> = {
  originalFilename: 'original_filename',
  storagePath: 'storage_path',
  userId: 'user_id',
  createdAt: 'created_at',
  updatedAt: 'updated_at',
}

const DOCUMENT_COLUMN_FROM_API: Record<string, string> = Object.fromEntries(
  Object.entries(DOCUMENT_COLUMN_TO_API).map(([camel, snake]) => [snake, camel]),
)

const TAG_COLUMN_TO_API: Record<string, string> = {
  backgroundColor: 'background_color',
  textColor: 'text_color',
}

const TAG_COLUMN_FROM_API: Record<string, string> = Object.fromEntries(
  Object.entries(TAG_COLUMN_TO_API).map(([camel, snake]) => [snake, camel]),
)

const USER_COLUMN_TO_API: Record<string, string> = {
  isSignedIn: 'is_signed_in',
  fileCount: 'file_count',
  fileSize: 'file_size',
}

const USER_COLUMN_FROM_API: Record<string, string> = Object.fromEntries(
  Object.entries(USER_COLUMN_TO_API).map(([camel, snake]) => [snake, camel]),
)

function mapDocumentsColumnFiltersToApi(
  columns: DocumentsListPagePreferences['filters']['columns'],
): Record<string, { search?: string; tag?: string | null; tags?: string[] }> {
  const mapped: Record<string, { search?: string; tag?: string | null; tags?: string[] }> = {}

  for (const [key, value] of Object.entries(columns)) {
    if (!value) {
      continue
    }

    const apiKey = DOCUMENT_COLUMN_TO_API[key] ?? key
    const entry: { search?: string; tag?: string | null; tags?: string[] } = {}

    if (value.search) {
      entry.search = value.search
    }
    if (key === 'tags') {
      if ((value.tags?.length ?? 0) > 0) {
        entry.tags = value.tags
      } else if (value.tag) {
        entry.tag = value.tag
      }
    }

    if (Object.keys(entry).length > 0) {
      mapped[apiKey] = entry
    }
  }

  return mapped
}

function mapDocumentsColumnFiltersFromApi(
  columns: Record<string, { search?: string; tag?: string | null; tags?: string[] }> | undefined,
): DocumentsListPagePreferences['filters']['columns'] {
  const mapped: DocumentsListPagePreferences['filters']['columns'] = {}

  if (!columns) {
    return mapped
  }

  for (const [key, value] of Object.entries(columns)) {
    const frontendKey = DOCUMENT_COLUMN_FROM_API[key] ?? key
    const entry: NonNullable<
      DocumentsListPagePreferences['filters']['columns'][keyof DocumentsListPagePreferences['filters']['columns']]
    > = {}

    if (value.search) {
      entry.search = value.search
    }
    if (frontendKey === 'tags') {
      if ((value.tags?.length ?? 0) > 0) {
        entry.tags = value.tags
      } else if (value.tag !== undefined && value.tag !== null) {
        entry.tags = [value.tag]
      }
    }

    if (Object.keys(entry).length > 0) {
      mapped[frontendKey as keyof DocumentsListPagePreferences['filters']['columns']] =
        entry
    }
  }

  return mapped
}

function mapTagsColumnFiltersToApi(
  columns: TagsListPagePreferences['filters']['columns'],
): Record<string, { search?: string }> {
  const mapped: Record<string, { search?: string }> = {}

  if (columns.name?.search) {
    mapped.name = { search: columns.name.search }
  }

  return mapped
}

function mapTagsColumnFiltersFromApi(
  columns: Record<string, { search?: string }> | undefined,
): TagsListPagePreferences['filters']['columns'] {
  const mapped: TagsListPagePreferences['filters']['columns'] = {}

  if (columns?.name?.search) {
    mapped.name = { search: columns.name.search }
  }

  return mapped
}

function mapUsersColumnFiltersToApi(
  columns: UsersListPagePreferences['filters']['columns'],
): Record<string, { search?: string }> {
  const mapped: Record<string, { search?: string }> = {}

  for (const [key, value] of Object.entries(columns)) {
    if (!value?.search) {
      continue
    }

    const apiKey = USER_COLUMN_TO_API[key] ?? key
    mapped[apiKey] = { search: value.search }
  }

  return mapped
}

function mapUsersColumnFiltersFromApi(
  columns: Record<string, { search?: string }> | undefined,
): UsersListPagePreferences['filters']['columns'] {
  const mapped: UsersListPagePreferences['filters']['columns'] = {}

  if (!columns) {
    return mapped
  }

  for (const [key, value] of Object.entries(columns)) {
    if (!value?.search) {
      continue
    }

    const frontendKey = USER_COLUMN_FROM_API[key] ?? key
    mapped[frontendKey as keyof UsersListPagePreferences['filters']['columns']] =
      { search: value.search }
  }

  return mapped
}

function mapColumnsToApi(
  columns: Record<string, boolean>,
  keyMap: Record<string, string>,
): Record<string, boolean> {
  const mapped: Record<string, boolean> = {}

  for (const [key, value] of Object.entries(columns)) {
    mapped[keyMap[key] ?? key] = value
  }

  return mapped
}

function mapColumnsFromApi(
  columns: Record<string, boolean>,
  keyMap: Record<string, string>,
): Record<string, boolean> {
  const mapped: Record<string, boolean> = {}

  for (const [key, value] of Object.entries(columns)) {
    mapped[keyMap[key] ?? key] = value
  }

  return mapped
}

function mapDocumentsPreferencesToApi(
  preferences: DocumentsListPagePreferences,
): ApiDocumentsListPagePreferences {
  const sortField = preferences.filters.sort
  const apiSort =
    sortField === null
      ? null
      : sortField === 'originalFilename'
        ? 'original_filename'
        : sortField === 'createdAt'
          ? 'created_at'
          : sortField === 'updatedAt'
            ? 'updated_at'
            : sortField

  return {
    per_page: preferences.perPage,
    columns: mapColumnsToApi(preferences.columns, DOCUMENT_COLUMN_TO_API),
    filters: {
      sort: apiSort,
      direction: preferences.filters.direction,
      columns: mapDocumentsColumnFiltersToApi(preferences.filters.columns),
    },
  }
}

function mapDocumentsPreferencesFromApi(
  preferences: ApiDocumentsListPagePreferences,
): DocumentsListPagePreferences {
  const sortField = preferences.filters.sort
  const frontendSort =
    sortField === null
      ? null
      : sortField === 'original_filename'
        ? 'originalFilename'
        : sortField === 'created_at'
          ? 'createdAt'
          : sortField === 'updated_at'
            ? 'updatedAt'
            : (sortField as DocumentsListPagePreferences['filters']['sort'])

  const columns = mapDocumentsColumnFiltersFromApi(preferences.filters.columns)

  return parsePagePreferences('documents', {
    perPage: preferences.per_page,
    columns: mapColumnsFromApi(preferences.columns, DOCUMENT_COLUMN_FROM_API),
    filters: {
      sort: frontendSort,
      direction: preferences.filters.direction,
      columns,
    },
  })
}

function mapTagsPreferencesToApi(
  preferences: TagsListPagePreferences,
): ApiTagsListPagePreferences {
  return {
    per_page: preferences.perPage,
    columns: mapColumnsToApi(preferences.columns, TAG_COLUMN_TO_API),
    filters: {
      columns: mapTagsColumnFiltersToApi(preferences.filters.columns),
    },
  }
}

function mapTagsPreferencesFromApi(
  preferences: ApiTagsListPagePreferences,
): TagsListPagePreferences {
  const columns = mapTagsColumnFiltersFromApi(preferences.filters.columns)

  return parsePagePreferences('tags', {
    perPage: preferences.per_page,
    columns: mapColumnsFromApi(preferences.columns, TAG_COLUMN_FROM_API),
    filters: { columns },
  })
}

function mapUsersPreferencesToApi(
  preferences: UsersListPagePreferences,
): ApiUsersListPagePreferences {
  const sortField = preferences.filters.sort
  const apiSort =
    sortField === null
      ? null
      : sortField === 'isSignedIn'
        ? 'is_signed_in'
        : sortField === 'fileCount'
          ? 'file_count'
          : sortField === 'fileSize'
            ? 'file_size'
            : sortField

  return {
    per_page: preferences.perPage,
    columns: {},
    filters: {
      sort: apiSort,
      direction: preferences.filters.direction,
      columns: mapUsersColumnFiltersToApi(preferences.filters.columns),
    },
  }
}

function mapUsersPreferencesFromApi(
  preferences: ApiUsersListPagePreferences,
): UsersListPagePreferences {
  const sortField = preferences.filters.sort
  const frontendSort =
    sortField === null || sortField === ''
      ? null
      : sortField === 'is_signed_in'
        ? 'isSignedIn'
        : sortField === 'file_count'
          ? 'fileCount'
          : sortField === 'file_size'
            ? 'fileSize'
            : (sortField as UsersListPagePreferences['filters']['sort'])

  const columns = mapUsersColumnFiltersFromApi(preferences.filters.columns)

  return parsePagePreferences('users', {
    perPage: preferences.per_page,
    filters: {
      sort: frontendSort,
      direction: preferences.filters.direction,
      columns,
    },
  })
}

function mapListPagePreferencesFromApi(
  store: ApiListPagePreferencesStore,
): ListPagePreferencesStore {
  return parseListPagePreferencesStore({
    documents: mapDocumentsPreferencesFromApi(store.documents),
    tags: mapTagsPreferencesFromApi(store.tags),
    users: mapUsersPreferencesFromApi(store.users),
  })
}

function mapPagePreferencesToApi<Page extends ListPageId>(
  page: Page,
  preferences: ListPagePreferencesStore[Page],
): ApiListPagePreferencesStore[Page] {
  if (page === 'documents') {
    return mapDocumentsPreferencesToApi(
      preferences as DocumentsListPagePreferences,
    ) as ApiListPagePreferencesStore[Page]
  }

  if (page === 'tags') {
    return mapTagsPreferencesToApi(
      preferences as TagsListPagePreferences,
    ) as ApiListPagePreferencesStore[Page]
  }

  return mapUsersPreferencesToApi(
    preferences as UsersListPagePreferences,
  ) as ApiListPagePreferencesStore[Page]
}

export {
  mapListPagePreferencesFromApi,
  mapPagePreferencesToApi,
}
export type { ApiListPagePreferencesStore }
