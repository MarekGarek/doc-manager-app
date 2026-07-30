import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type SetStateAction,
} from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  useListPagePreferencesQuery,
  useUpdateListPagePreferencesMutation,
} from '@/features/list-page-preferences/list-page-preferences.hooks'
import { listPagePreferencesKeys } from '@/features/list-page-preferences/api/query-keys'
import {
  getDefaultPagePreferences,
  type ListPageId,
  type ListPagePreferencesStore,
} from '@/lib/list-page-preferences'

const SAVE_DEBOUNCE_MS = 400

type PagePreferences<Page extends ListPageId> =
  ListPagePreferencesStore[Page]

type SetPreferencesOptions = {
  persist?: 'debounced' | 'immediate'
}

function usePersistedPagePreferences<Page extends ListPageId>(
  page: Page,
): [
  PagePreferences<Page>,
  (
    value: SetStateAction<PagePreferences<Page>>,
    options?: SetPreferencesOptions,
  ) => void,
  boolean,
] {
  const queryClient = useQueryClient()
  const { data, isSuccess, isFetched } = useListPagePreferencesQuery()
  const { mutateAsync } = useUpdateListPagePreferencesMutation()
  const [preferences, setPreferences] = useState<PagePreferences<Page>>(() =>
    getDefaultPagePreferences(page),
  )
  const [isReady, setIsReady] = useState(false)
  const isHydratedRef = useRef(false)
  const isDirtyRef = useRef(false)
  const lastSavedRef = useRef<string | null>(null)
  const saveTimerRef = useRef<number | null>(null)
  const isSavingRef = useRef(false)
  const preferencesRef = useRef(preferences)
  preferencesRef.current = preferences

  const applyOptimisticCache = useCallback(
    (next: PagePreferences<Page>) => {
      queryClient.setQueryData<ListPagePreferencesStore>(
        listPagePreferencesKeys.store(),
        (current) => {
          if (!current) {
            return current
          }

          return {
            ...current,
            [page]: next,
          }
        },
      )
    },
    [page, queryClient],
  )

  const persistNow = useCallback(
    async (override?: PagePreferences<Page>) => {
      if (!isHydratedRef.current) {
        return
      }

      const next = override ?? preferencesRef.current
      const serialized = JSON.stringify(next)

      if (serialized === lastSavedRef.current) {
        isDirtyRef.current = false
        return
      }

      if (isSavingRef.current) {
        return
      }

      isSavingRef.current = true
      applyOptimisticCache(next)

      try {
        const store = await mutateAsync({ page, preferences: next })
        lastSavedRef.current = JSON.stringify(store[page])
        isDirtyRef.current = false
      } finally {
        isSavingRef.current = false
      }
    },
    [applyOptimisticCache, mutateAsync, page],
  )

  const clearScheduledPersist = useCallback(() => {
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current)
      saveTimerRef.current = null
    }
  }, [])

  const schedulePersist = useCallback(() => {
    clearScheduledPersist()
    saveTimerRef.current = window.setTimeout(() => {
      saveTimerRef.current = null
      void persistNow()
    }, SAVE_DEBOUNCE_MS)
  }, [clearScheduledPersist, persistNow])

  useEffect(() => {
    if (!isFetched) {
      return
    }

    const serverPreferences = (
      isSuccess && data ? data[page] : getDefaultPagePreferences(page)
    ) as PagePreferences<Page>
    const serialized = JSON.stringify(serverPreferences)

    if (!isHydratedRef.current) {
      setPreferences(serverPreferences)
      lastSavedRef.current = serialized
      isHydratedRef.current = true
      isDirtyRef.current = false
      setIsReady(true)
      return
    }

    if (!isDirtyRef.current && serialized !== lastSavedRef.current) {
      setPreferences(serverPreferences)
      lastSavedRef.current = serialized
    }

    setIsReady(true)
  }, [data, isFetched, isSuccess, page])

  useEffect(() => {
    return () => {
      clearScheduledPersist()

      if (!isHydratedRef.current || !isDirtyRef.current) {
        return
      }

      const serialized = JSON.stringify(preferencesRef.current)
      if (serialized === lastSavedRef.current) {
        return
      }

      applyOptimisticCache(preferencesRef.current)
      void mutateAsync({
        page,
        preferences: preferencesRef.current,
      })
    }
  }, [applyOptimisticCache, clearScheduledPersist, mutateAsync, page])

  const setPreferencesStable = useCallback(
    (
      value: SetStateAction<PagePreferences<Page>>,
      options?: SetPreferencesOptions,
    ) => {
      const next =
        typeof value === 'function'
          ? (value as (current: PagePreferences<Page>) => PagePreferences<Page>)(
              preferencesRef.current,
            )
          : value

      preferencesRef.current = next
      isDirtyRef.current = true
      setPreferences(next)

      if (options?.persist === 'immediate') {
        clearScheduledPersist()
        void persistNow(next)
        return
      }

      schedulePersist()
    },
    [clearScheduledPersist, persistNow, schedulePersist],
  )

  return [preferences, setPreferencesStable, isReady]
}

export { usePersistedPagePreferences }
export type { SetPreferencesOptions }
