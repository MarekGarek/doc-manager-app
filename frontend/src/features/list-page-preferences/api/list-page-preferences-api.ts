import {
  mapListPagePreferencesFromApi,
  mapPagePreferencesToApi,
  type ApiListPagePreferencesStore,
} from '@/features/list-page-preferences/api/list-page-preferences-mappers'
import type { ListPageId, ListPagePreferencesStore } from '@/lib/list-page-preferences'
import { apiClient } from '@/lib/api-client'

async function fetchListPagePreferences(): Promise<ListPagePreferencesStore> {
  const { data } = await apiClient.get<ApiListPagePreferencesStore>(
    '/user/list-page-preferences',
  )
  return mapListPagePreferencesFromApi(data)
}

async function updateListPagePreferences<Page extends ListPageId>(
  page: Page,
  preferences: ListPagePreferencesStore[Page],
): Promise<ListPagePreferencesStore> {
  const { data } = await apiClient.put<ApiListPagePreferencesStore>(
    `/user/list-page-preferences/${page}`,
    mapPagePreferencesToApi(page, preferences),
  )
  return mapListPagePreferencesFromApi(data)
}

export { fetchListPagePreferences, updateListPagePreferences }
