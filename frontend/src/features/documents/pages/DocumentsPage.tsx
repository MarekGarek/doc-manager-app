import { useEffect, useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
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
import { DocumentsListToolbar } from '@/features/documents/components/DocumentsListToolbar'
import { DocumentsTable } from '@/features/documents/components/DocumentsTable'
import { DocumentsTableColumnSettings } from '@/features/documents/components/DocumentsTableColumnSettings'
import { EditDocumentModal } from '@/features/documents/components/EditDocumentModal'
import { DEFAULT_DOCUMENT_TABLE_COLUMN_VISIBILITY } from '@/features/documents/document-table-columns'
import {
  useDeleteDocument,
  useDocumentsList,
  useDownloadDocument,
} from '@/features/documents/documents.hooks'
import { useTags } from '@/features/tags/tags.hooks'
import type {
  DocumentListItem,
  DocumentSortDirection,
  DocumentSortField,
} from '@/features/documents/types'

const SEARCH_DEBOUNCE_MS = 300

export function DocumentsPage() {
  const [createOpen, setCreateOpen] = useState(false)
  const [editingDocument, setEditingDocument] =
    useState<DocumentListItem | null>(null)
  const [deletingDocument, setDeletingDocument] =
    useState<DocumentListItem | null>(null)
  const [columnVisibility, setColumnVisibility] = useState(
    DEFAULT_DOCUMENT_TABLE_COLUMN_VISIBILITY,
  )

  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState<TablePageSize>(10)
  const [nameSearch, setNameSearch] = useState('')
  const [debouncedNameSearch, setDebouncedNameSearch] = useState('')
  const [tag, setTag] = useState<string | null>(null)
  const [sort, setSort] = useState<DocumentSortField>('id')
  const [direction, setDirection] =
    useState<DocumentSortDirection>('asc')

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedNameSearch(nameSearch)
      setPage(1)
    }, SEARCH_DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [nameSearch])

  const handlePerPageChange = (nextPerPage: TablePageSize) => {
    setPerPage(nextPerPage)
    setPage(1)
  }

  const listParams = useMemo(
    () =>
      buildListParamsFromUiState({
        page,
        perPage,
        nameSearch: debouncedNameSearch,
        tag,
        sort,
        direction,
      }),
    [page, perPage, debouncedNameSearch, tag, sort, direction],
  )

  const { data, isLoading, isFetching, isError } =
    useDocumentsList(listParams)
  const { data: tags = [] } = useTags()
  const deleteDocument = useDeleteDocument()
  const downloadDocument = useDownloadDocument()

  const tagOptions = useMemo(
    () => tags.map((item) => item.name).sort((a, b) => a.localeCompare(b)),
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

  const listBusy = isLoading || isFetching
  const showPaginationFooter = (data?.total ?? 0) > 0

  return (
    <AppPageBackdrop>
      <div className="mx-auto flex w-full min-w-0 max-w-[90rem] flex-1 flex-col gap-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <PageHeading className="min-w-0 flex-1">Documents</PageHeading>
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
          isLoading={listBusy}
          toolbar={
            <DocumentsListToolbar
              attached
              nameSearch={nameSearch}
              onNameSearchChange={setNameSearch}
              tag={tag}
              onTagChange={(value) => {
                setTag(value)
                setPage(1)
              }}
              sort={sort}
              onSortChange={(value) => {
                setSort(value)
                setPage(1)
              }}
              direction={direction}
              onDirectionChange={(value) => {
                setDirection(value)
                setPage(1)
              }}
              tagOptions={tagOptions}
            />
          }
          footer={
            showPaginationFooter ? (
              <TablePagination
                page={data?.page ?? 1}
                lastPage={data?.lastPage ?? 1}
                perPage={perPage}
                onPageChange={setPage}
                onPerPageChange={handlePerPageChange}
                disabled={listBusy}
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
          setSort('id')
          setDirection('asc')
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
