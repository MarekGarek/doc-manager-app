import type { TablePageSize } from '@/lib/build-page-items'
import type { Tag } from '@/features/tags/types'
import type { DocumentTableColumnVisibility } from '@/features/documents/document-table-columns'

export type DocumentTag = Tag

export type DocumentListItem = {
  id: number
  userId: number
  userLogin: string
  name: string
  storagePath: string
  originalFilename: string
  size: number
  createdAt: string
  updatedAt: string
  tags: DocumentTag[]
}

export type DocumentSortField =
  | 'id'
  | 'name'
  | 'originalFilename'
  | 'size'
  | 'createdAt'
  | 'updatedAt'

export type DocumentSortDirection = 'asc' | 'desc'

export type DocumentColumnId =
  | 'id'
  | 'name'
  | 'originalFilename'
  | 'size'
  | 'createdAt'
  | 'updatedAt'
  | 'tags'

export type DocumentColumnFilter = {
  search?: string
  /** @deprecated Use `tags` for multi-select. */
  tag?: string | null
  tags?: string[]
}

export type DocumentsColumnFilters = Partial<
  Record<DocumentColumnId, DocumentColumnFilter>
>

export type DocumentFilterOperator = 'contains' | 'eq'

export type DocumentListFilter = {
  field: 'name' | 'originalFilename' | 'size'
  operator: DocumentFilterOperator
  value: string
}

export type DocumentListParams = {
  page: number
  perPage: number
  sort: DocumentSortField
  direction: DocumentSortDirection
  tags?: string[]
  filters: DocumentListFilter[]
}

export type DocumentsListResponse = {
  items: DocumentListItem[]
  page: number
  perPage: number
  lastPage: number
  total: number
  from: number | null
  to: number | null
}

export type CreateDocumentPayload = {
  name: string
  file: File
  tags: string[]
}

export type UpdateDocumentPayload = {
  name?: string
  tags?: string[]
}

export const DEFAULT_DOCUMENT_LIST_PARAMS: DocumentListParams = {
  page: 1,
  perPage: 10,
  sort: 'id',
  direction: 'asc',
  tags: [],
  filters: [],
}

export type DocumentsListPageFilters = {
  sort: DocumentSortField | null
  direction: DocumentSortDirection
  columns: DocumentsColumnFilters
}

export type DocumentsListPagePreferences = {
  columns: DocumentTableColumnVisibility
  perPage: TablePageSize
  filters: DocumentsListPageFilters
}
