import { useEffect, useMemo, useState, type SetStateAction } from 'react'
import { Files, Plus } from 'lucide-react'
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
import { CreateDocumentModal } from '@/features/documents/components/CreateDocumentModal'
import { DeleteDocumentModal } from '@/features/documents/components/DeleteDocumentModal'
import { buildListParamsFromUiState } from '@/features/documents/build-documents-list-params'
import { DocumentsTable } from '@/features/documents/components/DocumentsTable'
import { DocumentsTableColumnSettings } from '@/features/documents/components/DocumentsTableColumnSettings'
import { EditDocumentModal } from '@/features/documents/components/EditDocumentModal'
import {
  useDeleteDocument,
  useDocumentsList,
  useDownloadDocument,
} from '@/features/documents/documents.hooks'
import { useTags } from '@/features/tags/tags.hooks'
import type { DocumentListItem, DocumentSortField } from '@/features/documents/types'
import { cycleColumnSort } from '@/lib/table-column-sort'
import {
  clearColumnFilters,
  setColumnSearchFilter,
  setColumnTagsFilter,
} from '@/lib/column-filter-utils'
import { usePersistedPagePreferences } from '@/lib/use-persisted-page-preferences'
import { useUrlPageParam } from '@/lib/use-url-page-param'

export function DocumentsPage() {
  const [createOpen, setCreateOpen] = useState(false)
  const [editingDocument, setEditingDocument] =
    useState<DocumentListItem | null>(null)
  const [deletingDocument, setDeletingDocument] =
    useState<DocumentListItem | null>(null)
  const [preferences, setPreferences, preferencesReady] =
    usePersistedPagePreferences('documents')
  const [page, setPage] = useUrlPageParam()

  const { columns: columnVisibility, perPage, filters } = preferences
  const { sort, direction, columns: columnFilters } = filters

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

  const handleColumnSearchApply = (
    column: 'name' | 'originalFilename',
    value: string,
  ) => {
    setPreferences((current) => ({
      ...current,
      filters: {
        ...current.filters,
        columns: setColumnSearchFilter(current.filters.columns, column, value),
      },
    }))
    setPage(1)
  }

  const handleTagFilterApply = (tags: string[]) => {
    setPreferences((current) => ({
      ...current,
      filters: {
        ...current.filters,
        columns: setColumnTagsFilter(current.filters.columns, 'tags', tags),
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

  const handleSortClick = (field: DocumentSortField) => {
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
    useDocumentsList(listParams, preferencesReady)
  const { data: tags = [] } = useTags()
  const deleteDocument = useDeleteDocument()
  const downloadDocument = useDownloadDocument()

  useEffect(() => {
    if (!data?.lastPage) {
      return
    }

    if (page > data.lastPage) {
      setPage(data.lastPage)
    }
  }, [data?.lastPage, page, setPage])

  const tagOptions = useMemo(
    () => [...tags].sort((a, b) => a.name.localeCompare(b.name)),
    [tags],
  )

  const handleDownload = (document: DocumentListItem) => {
    downloadDocument.mutate(document)
  }

  const handleDeleteRequest = (document: DocumentListItem) => {
    setDeletingDocument(document)
  }

  const handleDeleteConfirm = () => {
    if (!deletingDocument) return
    deleteDocument.mutate(deletingDocument.id, {
      onSuccess: () => setDeletingDocument(null),
    })
  }

  const isListTransition = isFetching && isPlaceholderData
  const showPaginationFooter = (data?.total ?? 0) > 0

  return (
    <AppPageBackdrop>
      <div className="mx-auto flex w-full min-w-0 max-w-[90rem] flex-1 flex-col gap-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <PageHeading className="min-w-0 flex-1" icon={Files}>
            Documents
          </PageHeading>
          <div className={listPageActionsRowClass}>
            <PrimarySweepButton
              type="button"
              className={primaryListActionButtonClass}
              onClick={() => setCreateOpen(true)}
            >
              <Plus className={primaryListActionIconClass} aria-hidden />
              <span className="truncate">New document</span>
            </PrimarySweepButton>
            <DocumentsTableColumnSettings
              className="shrink-0"
              visibility={columnVisibility}
              onChange={setColumnVisibility}
            />
          </div>
        </div>

        {isError && (
          <p className="text-sm text-danger-700" role="alert">
            Could not load documents. Please try again.
          </p>
        )}

        <DocumentsTable
          documents={data?.items ?? []}
          columnVisibility={columnVisibility}
          columnFilters={columnFilters}
          sort={sort}
          direction={direction}
          tagOptions={tagOptions}
          onColumnSearchApply={handleColumnSearchApply}
          onTagFilterApply={handleTagFilterApply}
          onSortClick={handleSortClick}
          onResetFilters={handleResetFilters}
          onEdit={setEditingDocument}
          onDelete={handleDeleteRequest}
          onDownload={handleDownload}
          downloadingId={
            downloadDocument.isPending
              ? (downloadDocument.variables?.id ?? null)
              : null
          }
          editingId={editingDocument?.id ?? null}
          deletingId={deletingDocument?.id ?? null}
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
                ariaLabel="Documents pagination"
              />
            ) : undefined
          }
        />
      </div>

      <CreateDocumentModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => {
          setPreferences((current) => ({
            ...current,
            filters: {
              ...current.filters,
              sort: 'id',
              direction: 'asc',
            },
          }))
          setPage(1)
        }}
      />

      <EditDocumentModal
        document={editingDocument}
        onClose={() => setEditingDocument(null)}
      />

      <DeleteDocumentModal
        document={deletingDocument}
        onClose={() => setDeletingDocument(null)}
        onConfirm={handleDeleteConfirm}
        isPending={deleteDocument.isPending}
      />
    </AppPageBackdrop>
  )
}
