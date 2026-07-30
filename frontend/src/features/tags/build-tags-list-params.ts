import type { TagListParams, TagsColumnFilters } from '@/features/tags/types'

function buildTagsListParamsFromUiState(options: {
  page: number
  perPage: number
  columns: TagsColumnFilters
}): TagListParams {
  return {
    page: options.page,
    perPage: options.perPage,
    nameSearch: options.columns.name?.search?.trim() ?? '',
  }
}

export { buildTagsListParamsFromUiState }
