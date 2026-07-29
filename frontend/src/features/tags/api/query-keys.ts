import type { TagListParams } from '@/features/tags/types'

export const tagKeys = {
  all: ['tags'] as const,
  lists: () => [...tagKeys.all, 'list'] as const,
  list: (params: TagListParams) => [...tagKeys.lists(), params] as const,
  listAll: () => [...tagKeys.all, 'list-all'] as const,
}
