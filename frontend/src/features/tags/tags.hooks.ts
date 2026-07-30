import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { documentKeys } from '@/features/documents/api/query-keys'
import { tagKeys } from '@/features/tags/api/query-keys'
import {
  createTag,
  deleteTag,
  fetchTags,
  fetchTagsList,
  updateTag,
} from '@/features/tags/api/tags-api'
import type {
  CreateTagPayload,
  TagListParams,
  UpdateTagPayload,
} from '@/features/tags/types'
import { getApiErrorMessage } from '@/lib/api-error'

function useTags() {
  return useQuery({
    queryKey: tagKeys.listAll(),
    queryFn: fetchTags,
    staleTime: 60_000,
  })
}

function useTagsList(params: TagListParams, enabled = true) {
  return useQuery({
    queryKey: tagKeys.list(params),
    queryFn: () => fetchTagsList(params),
    staleTime: 30_000,
    placeholderData: (previous) => previous,
    enabled,
  })
}

function useCreateTag() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateTagPayload) => createTag(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tagKeys.all })
      toast.success('Tag created')
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Could not create tag'))
    },
  })
}

type UpdateTagVariables = {
  name: string
  payload: UpdateTagPayload
}

function useUpdateTag() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ name, payload }: UpdateTagVariables) =>
      updateTag(name, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tagKeys.all })
      queryClient.invalidateQueries({ queryKey: documentKeys.lists() })
      toast.success('Tag updated')
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Could not update tag'))
    },
  })
}

function useDeleteTag() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (name: string) => deleteTag(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tagKeys.all })
      queryClient.invalidateQueries({ queryKey: documentKeys.lists() })
      toast.success('Tag deleted')
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Could not delete tag'))
    },
  })
}

export {
  useCreateTag,
  useDeleteTag,
  useTags,
  useTagsList,
  useUpdateTag,
}
