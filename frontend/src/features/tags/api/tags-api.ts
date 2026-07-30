import {
  buildTagsListQueryParams,
  mapTagFromApi,
  mapTagsListFromApi,
  type ApiTag,
  type ApiTagsPaginator,
} from '@/features/tags/api/tag-mappers'
import type {
  CreateTagPayload,
  Tag,
  TagListParams,
  TagsListResponse,
  UpdateTagPayload,
} from '@/features/tags/types'
import { apiClient } from '@/lib/api-client'

function tagPath(name: string): string {
  return `/tags/${encodeURIComponent(name)}`
}

export async function fetchTagsList(
  params: TagListParams,
): Promise<TagsListResponse> {
  const { data } = await apiClient.get<ApiTagsPaginator>('/tags', {
    params: buildTagsListQueryParams(params),
  })
  return mapTagsListFromApi(data)
}

/** All tags for pickers and filters (up to API max per page). */
export async function fetchTags(): Promise<Tag[]> {
  const { items } = await fetchTagsList({ page: 1, perPage: 100, nameSearch: '' })
  return items
}

export async function createTag(payload: CreateTagPayload): Promise<Tag> {
  const { data } = await apiClient.post<ApiTag>('/tags', payload)
  return mapTagFromApi(data)
}

export async function updateTag(
  name: string,
  payload: UpdateTagPayload,
): Promise<Tag> {
  const { data } = await apiClient.put<ApiTag>(tagPath(name), payload)
  return mapTagFromApi(data)
}

export async function deleteTag(name: string): Promise<void> {
  await apiClient.delete(tagPath(name))
}
