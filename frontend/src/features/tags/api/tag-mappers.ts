import type { Tag, TagListParams, TagsListResponse } from '@/features/tags/types'

export type ApiTag = {
  name: string
  background_color: string
  text_color: string
  created_at?: string
  updated_at?: string
}

export function mapTagFromApi(tag: ApiTag): Tag {
  return {
    name: tag.name,
    backgroundColor: tag.background_color,
    textColor: tag.text_color,
    createdAt: tag.created_at,
    updatedAt: tag.updated_at,
  }
}

export type ApiTagsPaginator = {
  current_page: number
  data: ApiTag[]
  last_page: number
  per_page: number
  total: number
  from: number | null
  to: number | null
}

export function mapTagsListFromApi(
  paginator: ApiTagsPaginator,
): TagsListResponse {
  return {
    items: paginator.data.map(mapTagFromApi),
    page: paginator.current_page,
    perPage: paginator.per_page,
    lastPage: paginator.last_page,
    total: paginator.total,
    from: paginator.from,
    to: paginator.to,
  }
}

export function buildTagsListQueryParams(
  params: TagListParams,
): Record<string, number | string> {
  const query: Record<string, number | string> = {
    page: params.page,
    per_page: params.perPage,
  }

  if (params.nameSearch.length > 0) {
    query.search = params.nameSearch
  }

  return query
}
