import { useEffect, useMemo } from 'react'
import { Users } from 'lucide-react'
import { AppPageBackdrop } from '@/components/layout/AppPageBackdrop'
import {
  PageHeading,
  TablePagination,
  type TablePageSize,
} from '@/components/ui'
import { buildListParamsFromUiState } from '@/features/users/build-users-list-params'
import { UsersTable } from '@/features/users/components/UsersTable'
import { useUsersList } from '@/features/users/users.hooks'
import type { UserSortField } from '@/features/users/types'
import { cycleColumnSort } from '@/lib/table-column-sort'
import {
  clearColumnFilters,
  setColumnSearchFilter,
} from '@/lib/column-filter-utils'
import { usePersistedPagePreferences } from '@/lib/use-persisted-page-preferences'
import { useUrlPageParam } from '@/lib/use-url-page-param'

export function UsersPage() {
  const [preferences, setPreferences, preferencesReady] =
    usePersistedPagePreferences('users')
  const [page, setPage] = useUrlPageParam()
  const { perPage, filters } = preferences
  const { sort, direction, columns: columnFilters } = filters

  const handlePerPageChange = (nextPerPage: TablePageSize) => {
    setPreferences((current) => ({
      ...current,
      perPage: nextPerPage,
    }))
    setPage(1)
  }

  const handleColumnSearchApply = (column: 'login', value: string) => {
    setPreferences((current) => ({
      ...current,
      filters: {
        ...current.filters,
        columns: setColumnSearchFilter(current.filters.columns, column, value),
      },
    }))
    setPage(1)
  }

  const handleResetFilters = () => {
    setPreferences(
      (current) => ({
        ...current,
        filters: {
          ...current.filters,
          sort: null,
          direction: 'asc',
          columns: clearColumnFilters(),
        },
      }),
      { persist: 'immediate' },
    )
    setPage(1)
  }

  const handleSortClick = (field: UserSortField) => {
    setPreferences((current) => {
      const currentSort =
        current.filters.sort === null
          ? null
          : {
              field: current.filters.sort,
              direction: current.filters.direction,
            }
      const nextSort = cycleColumnSort(currentSort, field)

      return {
        ...current,
        filters: {
          ...current.filters,
          sort: nextSort?.field ?? null,
          direction: nextSort?.direction ?? 'asc',
        },
      }
    })
    setPage(1)
  }

  const listParams = useMemo(
    () =>
      buildListParamsFromUiState({
        page,
        perPage,
        sort,
        direction,
        columns: columnFilters,
      }),
    [page, perPage, sort, direction, columnFilters],
  )

  const { data, isLoading, isFetching, isPlaceholderData, isError } =
    useUsersList(listParams, preferencesReady)

  useEffect(() => {
    if (!data?.lastPage) {
      return
    }

    if (page > data.lastPage) {
      setPage(data.lastPage)
    }
  }, [data?.lastPage, page, setPage])

  const isListTransition = isFetching && isPlaceholderData
  const showPaginationFooter = (data?.total ?? 0) > 0

  return (
    <AppPageBackdrop>
      <div className="mx-auto flex w-full min-w-0 max-w-[90rem] flex-1 flex-col gap-5">
        <PageHeading icon={Users}>Users</PageHeading>

        {isError && (
          <p className="text-sm text-danger-700" role="alert">
            Could not load users. Please try again.
          </p>
        )}

        <UsersTable
          users={data?.items ?? []}
          sort={sort}
          direction={direction}
          columnFilters={columnFilters}
          onColumnSearchApply={handleColumnSearchApply}
          onSortClick={handleSortClick}
          onResetFilters={handleResetFilters}
          isLoading={isLoading}
          isRefreshing={isListTransition}
          footer={
            showPaginationFooter ? (
              <TablePagination
                page={page}
                lastPage={data?.lastPage ?? 1}
                perPage={perPage}
                onPageChange={setPage}
                onPerPageChange={handlePerPageChange}
                disabled={isListTransition}
                ariaLabel="Users pagination"
              />
            ) : undefined
          }
        />
      </div>
    </AppPageBackdrop>
  )
}
