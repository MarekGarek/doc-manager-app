import type { Tag } from '@/features/tags/types'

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
  tag?: string | null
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
  tag: null,
  filters: [],
}
