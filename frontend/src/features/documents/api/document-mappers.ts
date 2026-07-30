import type {
  DocumentListItem,
  DocumentListParams,
  DocumentSortField,
  DocumentsListResponse,
} from '@/features/documents/types'
import {
  mapTagFromApi,
  type ApiTag,
} from '@/features/tags/api/tag-mappers'

export type ApiDocumentUser = {
  id: number
  login: string
}

export type ApiDocument = {
  id: number
  user_id: number
  name: string
  storage_path: string
  original_filename: string
  size: number
  created_at: string
  updated_at: string
  tags?: ApiTag[]
  user?: ApiDocumentUser
}

export type ApiDocumentsPaginator = {
  current_page: number
  data: ApiDocument[]
  last_page: number
  per_page: number
  total: number
  from: number | null
  to: number | null
}

const SORT_FIELD_TO_API: Record<DocumentSortField, string> = {
  id: 'id',
  name: 'name',
  originalFilename: 'original_filename',
  size: 'size',
  createdAt: 'created_at',
  updatedAt: 'updated_at',
}

export function mapDocumentFromApi(doc: ApiDocument): DocumentListItem {
  return {
    id: doc.id,
    userId: doc.user_id,
    userLogin: doc.user?.login ?? '',
    name: doc.name,
    storagePath: doc.storage_path,
    originalFilename: doc.original_filename,
    size: doc.size,
    createdAt: doc.created_at,
    updatedAt: doc.updated_at,
    tags: (doc.tags ?? []).map(mapTagFromApi),
  }
}

export function mapDocumentsListFromApi(
  paginator: ApiDocumentsPaginator,
): DocumentsListResponse {
  return {
    items: paginator.data.map(mapDocumentFromApi),
    page: paginator.current_page,
    perPage: paginator.per_page,
    lastPage: paginator.last_page,
    total: paginator.total,
    from: paginator.from,
    to: paginator.to,
  }
}

export function buildDocumentsListQueryParams(
  params: DocumentListParams,
): Record<string, unknown> {
  const query: Record<string, unknown> = {
    page: params.page,
    per_page: params.perPage,
    sort: SORT_FIELD_TO_API[params.sort],
    direction: params.direction,
  }

  if (params.tags && params.tags.length > 0) {
    query.tags = params.tags
  }

  if (params.filters.length > 0) {
    query.filters = params.filters.map((filter) => ({
      field:
        filter.field === 'originalFilename'
          ? 'original_filename'
          : filter.field,
      operator: filter.operator,
      value: filter.value,
    }))
  }

  return query
}
