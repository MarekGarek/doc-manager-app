import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { DocumentTableColumnVisibility } from '@/features/documents/document-table-columns'
import type { DocumentListItem } from '@/features/documents/types'
import { formatBytes } from '@/features/documents/utils/format-bytes'

type DocumentsTableProps = {
  documents: DocumentListItem[]
  columnVisibility: DocumentTableColumnVisibility
}

function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso))
}

const thClass =
  'whitespace-nowrap px-2 py-2 text-left text-[0.6875rem] font-semibold uppercase tracking-wide text-secondary-800 first:pl-3 last:pr-3 sm:px-3'

const tdClass = 'px-2 py-2 first:pl-3 last:pr-3 sm:px-3'

export function DocumentsTable({
  documents,
  columnVisibility,
}: DocumentsTableProps) {
  const [selectedIds, setSelectedIds] = useState<Set<number>>(() => new Set())

  const allSelected =
    documents.length > 0 && selectedIds.size === documents.length
  const someSelected = selectedIds.size > 0 && !allSelected

  const toggleAll = () => {
    setSelectedIds((prev) =>
      prev.size === documents.length
        ? new Set()
        : new Set(documents.map((doc) => doc.id)),
    )
  }

  const toggleRow = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const show = (key: keyof DocumentTableColumnVisibility) =>
    columnVisibility[key]

  return (
    <div className="overflow-hidden rounded-lg border border-primary-200/70 bg-surface shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] border-collapse text-sm">
          <thead>
            <tr className="bg-primary-100">
              <th scope="col" className={cn(thClass, 'w-9')}>
                <input
                  type="checkbox"
                  checked={allSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = someSelected
                  }}
                  onChange={toggleAll}
                  aria-label="Select all documents"
                  className="size-4 rounded border-secondary-300 text-primary-600 focus:ring-primary-400"
                />
              </th>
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
            {documents.map((doc) => {
              const selected = selectedIds.has(doc.id)
              return (
                <tr
                  key={doc.id}
                  onClick={() => toggleRow(doc.id)}
                  className={cn(
                    'cursor-pointer border-t border-secondary-100 transition-colors duration-200',
                    'hover:bg-primary-50/90',
                    selected && 'bg-primary-100/75',
                  )}
                >
                  <td
                    className={tdClass}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleRow(doc.id)}
                      aria-label={`Select ${doc.name}`}
                      className="size-4 rounded border-secondary-300 text-primary-600 focus:ring-primary-400"
                    />
                  </td>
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
                    <td className={cn(tdClass, 'whitespace-nowrap text-secondary-700')}>
                      #{doc.userId}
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
                            <span
                              key={tag.id}
                              className="inline-flex rounded-full bg-primary-100 px-2 py-0.5 text-xs font-medium text-primary-900"
                            >
                              {tag.name}
                            </span>
                          ))
                        )}
                      </div>
                    </td>
                  )}
                  <td
                    className={cn(tdClass, 'text-right')}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex gap-0.5">
                      <button
                        type="button"
                        aria-label={`Edit ${doc.name}`}
                        className="rounded-md p-1.5 text-secondary-600 transition-colors hover:bg-primary-200/60 hover:text-primary-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400"
                      >
                        <Pencil className="size-4" aria-hidden />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${doc.name}`}
                        className="rounded-md p-1.5 text-secondary-600 transition-colors hover:bg-danger-600/10 hover:text-danger-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger-600"
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {documents.length === 0 && (
        <p className="px-4 py-10 text-center text-sm text-secondary-600">
          No documents yet.
        </p>
      )}
    </div>
  )
}
