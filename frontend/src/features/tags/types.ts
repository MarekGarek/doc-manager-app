import type { TablePageSize } from '@/lib/build-page-items'

const DEFAULT_TAG_BACKGROUND_COLOR = '#fde68a'
const DEFAULT_TAG_TEXT_COLOR = '#92400e'

type TagListParams = {
  page: number
  perPage: number
  nameSearch: string
}

type TagsListResponse = {
  items: Tag[]
  page: number
  perPage: number
  lastPage: number
  total: number
  from: number | null
  to: number | null
}

type Tag = {
  name: string
  backgroundColor: string
  textColor: string
  createdAt?: string
  updatedAt?: string
}

type CreateTagPayload = {
  name: string
  background_color: string
  text_color: string
}

type UpdateTagPayload = {
  name?: string
  background_color?: string
  text_color?: string
}

const TAG_TABLE_COLUMN_IDS = [
  'name',
  'backgroundColor',
  'textColor',
  'preview',
] as const

type TagTableColumnId = (typeof TAG_TABLE_COLUMN_IDS)[number]

type TagTableColumnVisibility = Record<TagTableColumnId, boolean>

const TAG_TABLE_COLUMN_LABELS: Record<TagTableColumnId, string> = {
  name: 'Name',
  backgroundColor: 'Background color',
  textColor: 'Text color',
  preview: 'Preview',
}

const DEFAULT_TAG_TABLE_COLUMN_VISIBILITY: TagTableColumnVisibility = {
  name: true,
  backgroundColor: true,
  textColor: true,
  preview: true,
}

type TagColumnId = 'name'

type TagColumnSearchFilter = {
  search: string
}

type TagsColumnFilters = Partial<Record<TagColumnId, TagColumnSearchFilter>>

type TagsListPageFilters = {
  columns: TagsColumnFilters
}

type TagsListPagePreferences = {
  columns: TagTableColumnVisibility
  perPage: TablePageSize
  filters: TagsListPageFilters
}

export {
  DEFAULT_TAG_BACKGROUND_COLOR,
  DEFAULT_TAG_TEXT_COLOR,
  DEFAULT_TAG_TABLE_COLUMN_VISIBILITY,
  TAG_TABLE_COLUMN_IDS,
  TAG_TABLE_COLUMN_LABELS,
}
export type {
  Tag,
  CreateTagPayload,
  UpdateTagPayload,
  TagTableColumnId,
  TagTableColumnVisibility,
  TagColumnId,
  TagsColumnFilters,
  TagListParams,
  TagsListResponse,
  TagsListPageFilters,
  TagsListPagePreferences,
}
