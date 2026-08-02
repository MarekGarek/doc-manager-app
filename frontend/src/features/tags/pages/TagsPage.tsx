import { useEffect, useMemo, useState, type SetStateAction } from 'react'
import { Plus, Tag as TagIcon } from 'lucide-react'
import { AppPageBackdrop } from '@/components/layout/AppPageBackdrop'
import {
  PageHeading,
  PrimarySweepButton,
  TablePagination,
  listPageActionsRowClass,
  primaryListActionButtonClass,
  primaryListActionIconClass,
  type TablePageSize,
} from '@/components/ui'
import { buildTagsListParamsFromUiState } from '@/features/tags/build-tags-list-params'
import { CreateTagModal } from '@/features/tags/components/CreateTagModal'
import { DeleteTagModal } from '@/features/tags/components/DeleteTagModal'
import { EditTagModal } from '@/features/tags/components/EditTagModal'
import { TagsTable } from '@/features/tags/components/TagsTable'
import { TagsTableColumnSettings } from '@/features/tags/components/TagsTableColumnSettings'
import { useDeleteTag, useTagsList } from '@/features/tags/tags.hooks'
import type { Tag } from '@/features/tags/types'
import {
  clearColumnFilters,
  setColumnSearchFilter,
} from '@/lib/column-filter-utils'
import { usePersistedPagePreferences } from '@/lib/use-persisted-page-preferences'
import { useUrlPageParam } from '@/lib/use-url-page-param'

export function TagsPage() {
  const [createOpen, setCreateOpen] = useState(false)
  const [editingTag, setEditingTag] = useState<Tag | null>(null)
  const [deletingTag, setDeletingTag] = useState<Tag | null>(null)
  const [preferences, setPreferences, preferencesReady] =
    usePersistedPagePreferences('tags')
  const [page, setPage] = useUrlPageParam()

  const { columns: columnVisibility, perPage, filters } = preferences
  const { columns: columnFilters } = filters

  const setColumnVisibility = (
    value: SetStateAction<typeof columnVisibility>,
  ) => {
    setPreferences(
      (current) => ({
        ...current,
        columns:
          typeof value === 'function' ? value(current.columns) : value,
      }),
      { persist: 'immediate' },
    )
  }

  const handlePerPageChange = (nextPerPage: TablePageSize) => {
    setPreferences((current) => ({
      ...current,
      perPage: nextPerPage,
    }))
    setPage(1)
  }

  const handleColumnSearchApply = (value: string) => {
    setPreferences((current) => ({
      ...current,
      filters: {
        ...current.filters,
        columns: setColumnSearchFilter(current.filters.columns, 'name', value),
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
          columns: clearColumnFilters(),
        },
      }),
      { persist: 'immediate' },
    )
    setPage(1)
  }

  const listParams = useMemo(
    () =>
      buildTagsListParamsFromUiState({
        page,
        perPage,
        columns: columnFilters,
      }),
    [page, perPage, columnFilters],
  )

  const { data, isLoading, isFetching, isPlaceholderData, isError } =
    useTagsList(listParams, preferencesReady)
  const deleteTag = useDeleteTag()

  useEffect(() => {
    if (!data?.lastPage) {
      return
    }

    if (page > data.lastPage) {
      setPage(data.lastPage)
    }
  }, [data?.lastPage, page, setPage])

  const handleDeleteRequest = (tag: Tag) => {
    setDeletingTag(tag)
  }

  const handleDeleteConfirm = () => {
    if (!deletingTag) return
    deleteTag.mutate(deletingTag.name, {
      onSuccess: () => setDeletingTag(null),
    })
  }

  const tags = data?.items ?? []
  const isListTransition = isFetching && isPlaceholderData
  const showPaginationFooter = (data?.total ?? 0) > 0
  const hasActiveSearch = (columnFilters.name?.search?.trim().length ?? 0) > 0
  const emptyMessage = hasActiveSearch
    ? 'No tags match your search.'
    : 'No tags yet.'

  return (
    <AppPageBackdrop>
      <div className="mx-auto flex w-full min-w-0 max-w-[90rem] flex-1 flex-col gap-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <PageHeading className="min-w-0 flex-1" icon={TagIcon}>
            Tags
          </PageHeading>
          <div className={listPageActionsRowClass}>
            <PrimarySweepButton
              type="button"
              className={primaryListActionButtonClass}
              onClick={() => setCreateOpen(true)}
            >
              <Plus className={primaryListActionIconClass} aria-hidden />
              <span className="truncate">New tag</span>
            </PrimarySweepButton>
            <TagsTableColumnSettings
              className="shrink-0"
              visibility={columnVisibility}
              onChange={setColumnVisibility}
            />
          </div>
        </div>

        {isError && (
          <p className="text-sm text-danger-700" role="alert">
            Could not load tags. Please try again.
          </p>
        )}

        <TagsTable
          tags={tags}
          columnVisibility={columnVisibility}
          columnFilters={columnFilters}
          onColumnSearchApply={handleColumnSearchApply}
          onResetFilters={handleResetFilters}
          onEdit={setEditingTag}
          onDelete={handleDeleteRequest}
          editingName={editingTag?.name ?? null}
          deletingName={deletingTag?.name ?? null}
          isLoading={isLoading}
          isRefreshing={isListTransition}
          emptyMessage={emptyMessage}
          footer={
            showPaginationFooter ? (
              <TablePagination
                page={page}
                lastPage={data?.lastPage ?? 1}
                perPage={perPage}
                onPageChange={setPage}
                onPerPageChange={handlePerPageChange}
                disabled={isListTransition}
                ariaLabel="Tags pagination"
              />
            ) : undefined
          }
        />
      </div>

      <CreateTagModal open={createOpen} onClose={() => setCreateOpen(false)} />

      <EditTagModal tag={editingTag} onClose={() => setEditingTag(null)} />

      <DeleteTagModal
        tag={deletingTag}
        onClose={() => setDeletingTag(null)}
        onConfirm={handleDeleteConfirm}
        isPending={deleteTag.isPending}
      />
    </AppPageBackdrop>
  )
}
