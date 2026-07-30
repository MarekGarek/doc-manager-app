import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  fetchListPagePreferences,
  updateListPagePreferences,
} from '@/features/list-page-preferences/api/list-page-preferences-api'
import { listPagePreferencesKeys } from '@/features/list-page-preferences/api/query-keys'
import { getAuthToken } from '@/lib/auth-token'
import type { ListPageId } from '@/lib/list-page-preferences'

function useListPagePreferencesQuery() {
  return useQuery({
    queryKey: listPagePreferencesKeys.store(),
    queryFn: fetchListPagePreferences,
    enabled: Boolean(getAuthToken()),
  })
}

function useUpdateListPagePreferencesMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      page,
      preferences,
    }: {
      page: ListPageId
      preferences: Parameters<typeof updateListPagePreferences>[1]
    }) => updateListPagePreferences(page, preferences),
    onSuccess: (data) => {
      queryClient.setQueryData(listPagePreferencesKeys.store(), data)
    },
  })
}

export { useListPagePreferencesQuery, useUpdateListPagePreferencesMutation }
