import type { ReactNode } from 'react'
import { Download, Pencil, Trash2 } from 'lucide-react'
import { DataTable } from '@/components/ui/DataTable'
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
import { cn } from '@/lib/utils'
import type { DocumentTableColumnVisibility } from '@/features/documents/document-table-columns'
import type { DocumentListItem } from '@/features/documents/types'
import { formatBytes } from '@/features/documents/utils/format-bytes'

type DocumentsTableProps = {
  documents: DocumentListItem[]
  columnVisibility: DocumentTableColumnVisibility
  onEdit?: (document: DocumentListItem) => void
  onDelete?: (document: DocumentListItem) => void
  onDownload?: (document: DocumentListItem) => void
  downloadingId?: number | null
  deletingId?: number | null
  editingId?: number | null
  isLoading?: boolean
  footer?: ReactNode
  toolbar?: ReactNode
}

function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso))
}

const thClass = tableThClass

const tdClass = tableTdClass

function documentRowKey(doc: DocumentListItem): number {
  return doc.id
}

export function DocumentsTable({
  documents,
  columnVisibility,
  onEdit,
  onDelete,
  onDownload,
  downloadingId = null,
  deletingId = null,
  editingId = null,
  isLoading = false,
  footer,
  toolbar,
}: DocumentsTableProps) {
  const { isSelected, handleRowClick } = useTableRowSelection(documentRowKey)

  const show = (key: keyof DocumentTableColumnVisibility) =>
    columnVisibility[key]

  return (
    <DataTable
      isEmpty={documents.length === 0}
      isLoading={isLoading}
      emptyMessage="No documents yet."
      loadingMessage="Loading documents…"
      footer={footer}
      toolbar={toolbar}
    >
      <thead>
        <tr className={tableHeaderRowClass}>
          {show('id') && (
            <th scope="col" className={thClass}>
              ID
            </th>
          )}
          {show('name') && (
            <th scope="col" className={thClass}>
              Name
            </th>
          )}
          {show('originalFilename') && (
            <th scope="col" className={thClass}>
              Original file
            </th>
          )}
          {show('storagePath') && (
            <th scope="col" className={thClass}>
              Storage path
            </th>
          )}
          {show('size') && (
            <th scope="col" className={thClass}>
              Size
            </th>
          )}
          {show('userId') && (
            <th scope="col" className={thClass}>
              User
            </th>
          )}
          {show('createdAt') && (
            <th scope="col" className={thClass}>
              Created
            </th>
          )}
          {show('updatedAt') && (
            <th scope="col" className={thClass}>
              Updated
            </th>
          )}
          {show('tags') && (
            <th scope="col" className={thClass}>
              Tags
            </th>
          )}
          <th scope="col" className={cn(thClass, 'text-right')}>
            Actions
          </th>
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
                  tdClass,
                  'font-mono text-xs text-secondary-600',
                )}
              >
                {doc.id}
              </td>
            )}
            {show('name') && (
              <td
                className={cn(
                  tdClass,
                  'max-w-[12rem] truncate font-medium text-secondary-900 sm:max-w-none',
                )}
              >
                {doc.name}
              </td>
            )}
            {show('originalFilename') && (
              <td
                className={cn(
                  tdClass,
                  'max-w-[10rem] truncate text-secondary-700',
                )}
              >
                {doc.originalFilename}
              </td>
            )}
            {show('storagePath') && (
              <td
                className={cn(
                  tdClass,
                  'max-w-[14rem] truncate font-mono text-xs text-secondary-600',
                )}
              >
                {doc.storagePath}
              </td>
            )}
            {show('size') && (
              <td className={cn(tdClass, 'whitespace-nowrap text-secondary-700')}>
                {formatBytes(doc.size)}
              </td>
            )}
            {show('userId') && (
              <td className={cn(tdClass, 'whitespace-nowrap')}>
                <span className="font-medium text-secondary-900">
                  {doc.userLogin || '—'}
                </span>
              </td>
            )}
            {show('createdAt') && (
              <td className={cn(tdClass, 'whitespace-nowrap text-secondary-600')}>
                {formatDateTime(doc.createdAt)}
              </td>
            )}
            {show('updatedAt') && (
              <td className={cn(tdClass, 'whitespace-nowrap text-secondary-600')}>
                {formatDateTime(doc.updatedAt)}
              </td>
            )}
            {show('tags') && (
              <td className={tdClass}>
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
            <td className={cn(tdClass, 'text-right')}>
              <div className="inline-flex gap-0.5">
                <button
                  type="button"
                  aria-label={`Download ${doc.name}`}
                  disabled={
                    isLoading ||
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
                    isLoading ||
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
                    isLoading ||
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
