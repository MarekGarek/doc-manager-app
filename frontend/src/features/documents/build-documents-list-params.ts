import type {
  DocumentListParams,
  DocumentSortDirection,
  DocumentSortField,
  DocumentsColumnFilters,
} from '@/features/documents/types'

function buildListParamsFromUiState(options: {
  page: number
  perPage: number
  sort: DocumentSortField | null
  direction: DocumentSortDirection
  columns: DocumentsColumnFilters
}): DocumentListParams {
  const filters: DocumentListParams['filters'] = []

  const name = options.columns.name?.search?.trim() ?? ''
  if (name.length > 0) {
    filters.push({ field: 'name', operator: 'contains', value: name })
  }

  const originalFilename = options.columns.originalFilename?.search?.trim() ?? ''
  if (originalFilename.length > 0) {
    filters.push({
      field: 'originalFilename',
      operator: 'contains',
      value: originalFilename,
    })
  }

  return {
    page: options.page,
    perPage: options.perPage,
    sort: options.sort ?? 'id',
    direction: options.direction,
    tags: options.columns.tags?.tags?.length
      ? options.columns.tags.tags
      : options.columns.tags?.tag
        ? [options.columns.tags.tag]
        : [],
    filters,
  }
}

export { buildListParamsFromUiState }
