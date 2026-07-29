import type {
  DocumentListParams,
  DocumentSortDirection,
  DocumentSortField,
} from '@/features/documents/types'

function buildListParamsFromUiState(options: {
  page: number
  perPage: number
  nameSearch: string
  tag: string | null
  sort: DocumentSortField
  direction: DocumentSortDirection
}): DocumentListParams {
  const trimmed = options.nameSearch.trim()
  return {
    page: options.page,
    perPage: options.perPage,
    sort: options.sort,
    direction: options.direction,
    tag: options.tag,
    filters:
      trimmed.length > 0
        ? [{ field: 'name', operator: 'contains', value: trimmed }]
        : [],
  }
}

export { buildListParamsFromUiState }
