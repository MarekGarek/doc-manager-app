import type { ReactNode } from 'react'
import { Download, Pencil, Trash2 } from 'lucide-react'
import { DataTable } from '@/components/ui/DataTable'
import { TableColumnHeader } from '@/components/ui/TableColumnHeader'
import {
  tableBodyRowActiveClass,
  tableBodyRowClass,
  tableBodyRowSelectedClass,
  tableTdClass,
  tableHeaderRowClass,
  tableThClass,
} from '@/components/ui/table-styles'
import { useTableRowSelection } from '@/components/ui/use-table-row-selection'
import { TagBadge } from '@/features/tags/components/TagBadge'
import type { Tag } from '@/features/tags/types'
import { cn } from '@/lib/utils'
import type { DocumentTableColumnVisibility } from '@/features/documents/document-table-columns'
import type {
  DocumentListItem,
  DocumentSortDirection,
  DocumentSortField,
  DocumentsColumnFilters,
} from '@/features/documents/types'
import { formatBytes } from '@/features/documents/utils/format-bytes'
import { TableHeaderActionsCell } from '@/components/ui/TableHeaderActionsCell'
import {
  getColumnTagFilterValues,
  hasActiveTableFilters,
} from '@/lib/column-filter-utils'

type DocumentsTableProps = {
  documents: DocumentListItem[]
  columnVisibility: DocumentTableColumnVisibility
  columnFilters: DocumentsColumnFilters
  sort: DocumentSortField | null
  direction: DocumentSortDirection
  tagOptions: Tag[]
  onColumnSearchApply: (
    column: 'name' | 'originalFilename',
    value: string,
  ) => void
  onTagFilterApply: (tags: string[]) => void
  onSortClick: (field: DocumentSortField) => void
  onResetFilters?: () => void
  onEdit?: (document: DocumentListItem) => void
  onDelete?: (document: DocumentListItem) => void
  onDownload?: (document: DocumentListItem) => void
  downloadingId?: number | null
  deletingId?: number | null
  editingId?: number | null
  isLoading?: boolean
  isRefreshing?: boolean
  footer?: ReactNode
}

function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso))
}

function documentRowKey(doc: DocumentListItem): number {
  return doc.id
}

function sortStateFor(
  sort: DocumentSortField | null,
  direction: DocumentSortDirection,
  field: DocumentSortField,
) {
  return sort === field ? direction : 'none'
}

export function DocumentsTable({
  documents,
  columnVisibility,
  columnFilters,
  sort,
  direction,
  tagOptions,
  onColumnSearchApply,
  onTagFilterApply,
  onSortClick,
  onResetFilters,
  onEdit,
  onDelete,
  onDownload,
  downloadingId = null,
  deletingId = null,
  editingId = null,
  isLoading = false,
  isRefreshing = false,
  footer,
}: DocumentsTableProps) {
  const { isSelected, handleRowClick } = useTableRowSelection(documentRowKey)

  const show = (key: keyof DocumentTableColumnVisibility) =>
    columnVisibility[key]
  const selectedTagFilters = getColumnTagFilterValues(columnFilters, 'tags')
  const showResetFilters = hasActiveTableFilters({
    columns: columnFilters,
    sort,
  })

  return (
    <DataTable
      isEmpty={documents.length === 0}
      isLoading={isLoading}
      isRefreshing={isRefreshing}
      emptyMessage="No documents yet."
      loadingMessage="Loading documents…"
      footer={footer}
    >
      <thead>
        <tr className={tableHeaderRowClass}>
          {show('id') && (
            <TableColumnHeader
              columnKey="id"
              label="ID"
              sortable
              sortState={sortStateFor(sort, direction, 'id')}
              onSortClick={() => onSortClick('id')}
            />
          )}
          {show('name') && (
            <TableColumnHeader
              columnKey="name"
              label="Name"
              searchable
              sortable
              appliedSearch={columnFilters.name?.search ?? ''}
              onSearchApply={(value) => onColumnSearchApply('name', value)}
              sortState={sortStateFor(sort, direction, 'name')}
              onSortClick={() => onSortClick('name')}
              searchPlaceholder="Filter name…"
            />
          )}
          {show('originalFilename') && (
            <TableColumnHeader
              columnKey="originalFilename"
              label="Original file"
              searchable
              sortable
              appliedSearch={columnFilters.originalFilename?.search ?? ''}
              onSearchApply={(value) =>
                onColumnSearchApply('originalFilename', value)
              }
              sortState={sortStateFor(sort, direction, 'originalFilename')}
              onSortClick={() => onSortClick('originalFilename')}
              searchPlaceholder="Filter file…"
            />
          )}
          {show('storagePath') && (
            <th scope="col" className={tableThClass}>
              Storage path
            </th>
          )}
          {show('size') && (
            <TableColumnHeader
              columnKey="size"
              label="Size"
              align="right"
              sortable
              sortState={sortStateFor(sort, direction, 'size')}
              onSortClick={() => onSortClick('size')}
            />
          )}
          {show('userId') && (
            <th scope="col" className={tableThClass}>
              User
            </th>
          )}
          {show('createdAt') && (
            <TableColumnHeader
              columnKey="createdAt"
              label="Created"
              sortable
              sortState={sortStateFor(sort, direction, 'createdAt')}
              onSortClick={() => onSortClick('createdAt')}
            />
          )}
          {show('updatedAt') && (
            <TableColumnHeader
              columnKey="updatedAt"
              label="Updated"
              sortable
              sortState={sortStateFor(sort, direction, 'updatedAt')}
              onSortClick={() => onSortClick('updatedAt')}
            />
          )}
          {show('tags') && (
            <TableColumnHeader
              columnKey="tags"
              label="Tags"
              multiSelectFilter
              selectOptions={tagOptions.map((tag) => ({
                value: tag.name,
                label: tag.name,
                backgroundColor: tag.backgroundColor,
                textColor: tag.textColor,
              }))}
              selectValues={selectedTagFilters}
              onMultiSelectApply={onTagFilterApply}
              selectPlaceholder="All tags"
            />
          )}
          <TableHeaderActionsCell
            showResetFilters={showResetFilters}
            onResetFilters={onResetFilters}
          />
        </tr>
      </thead>
      <tbody>
        {documents.map((doc) => (
          <tr
            key={doc.id}
            onClick={() => handleRowClick(doc)}
            className={cn(
              tableBodyRowClass,
              isSelected(doc) && tableBodyRowSelectedClass,
              (editingId === doc.id || deletingId === doc.id) &&
                tableBodyRowActiveClass,
            )}
          >
            {show('id') && (
              <td
                className={cn(
                  tableTdClass,
                  'font-mono text-xs text-secondary-600',
                )}
              >
                {doc.id}
              </td>
            )}
            {show('name') && (
              <td
                className={cn(
                  tableTdClass,
                  'max-w-[12rem] truncate font-medium text-secondary-900 sm:max-w-none',
                )}
              >
                {doc.name}
              </td>
            )}
            {show('originalFilename') && (
              <td
                className={cn(
                  tableTdClass,
                  'max-w-[10rem] truncate text-secondary-700',
                )}
              >
                {doc.originalFilename}
              </td>
            )}
            {show('storagePath') && (
              <td
                className={cn(
                  tableTdClass,
                  'max-w-[14rem] truncate font-mono text-xs text-secondary-600',
                )}
              >
                {doc.storagePath}
              </td>
            )}
            {show('size') && (
              <td className={cn(tableTdClass, 'whitespace-nowrap text-secondary-700')}>
                {formatBytes(doc.size)}
              </td>
            )}
            {show('userId') && (
              <td className={cn(tableTdClass, 'whitespace-nowrap')}>
                <span className="font-medium text-secondary-900">
                  {doc.userLogin || '—'}
                </span>
              </td>
            )}
            {show('createdAt') && (
              <td className={cn(tableTdClass, 'whitespace-nowrap text-secondary-600')}>
                {formatDateTime(doc.createdAt)}
              </td>
            )}
            {show('updatedAt') && (
              <td className={cn(tableTdClass, 'whitespace-nowrap text-secondary-600')}>
                {formatDateTime(doc.updatedAt)}
              </td>
            )}
            {show('tags') && (
              <td className={tableTdClass}>
                <div className="flex max-w-[14rem] flex-wrap gap-1">
                  {doc.tags.length === 0 ? (
                    <span className="text-secondary-400">—</span>
                  ) : (
                    doc.tags.map((tag) => (
                      <TagBadge
                        key={tag.name}
                        name={tag.name}
                        backgroundColor={tag.backgroundColor}
                        textColor={tag.textColor}
                      />
                    ))
                  )}
                </div>
              </td>
            )}
            <td className={cn(tableTdClass, 'text-right')}>
              <div className="inline-flex gap-0.5">
                <button
                  type="button"
                  aria-label={`Download ${doc.name}`}
                  disabled={
                    isRefreshing ||
                    deletingId === doc.id ||
                    downloadingId === doc.id
                  }
                  onClick={(event) => {
                    event.stopPropagation()
                    onDownload?.(doc)
                  }}
                  className="rounded-md p-1.5 text-secondary-600 transition-colors hover:bg-primary-200/60 hover:text-primary-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400 disabled:opacity-50"
                >
                  <Download className="size-4" aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label={`Edit ${doc.name}`}
                  disabled={
                    isRefreshing ||
                    deletingId === doc.id ||
                    downloadingId === doc.id
                  }
                  onClick={(event) => {
                    event.stopPropagation()
                    onEdit?.(doc)
                  }}
                  className="rounded-md p-1.5 text-secondary-600 transition-colors hover:bg-primary-200/60 hover:text-primary-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400 disabled:opacity-50"
                >
                  <Pencil className="size-4" aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${doc.name}`}
                  disabled={
                    isRefreshing ||
                    deletingId === doc.id ||
                    downloadingId === doc.id
                  }
                  onClick={(event) => {
                    event.stopPropagation()
                    onDelete?.(doc)
                  }}
                  className="rounded-md p-1.5 text-secondary-600 transition-colors hover:bg-danger-600/10 hover:text-danger-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger-600 disabled:opacity-50"
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </DataTable>
  )
}
