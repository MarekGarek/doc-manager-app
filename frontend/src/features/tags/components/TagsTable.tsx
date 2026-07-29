import { Pencil, Trash2 } from 'lucide-react'
import type { ReactNode } from 'react'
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
import { cn } from '@/lib/utils'
import { TagBadge } from '@/features/tags/components/TagBadge'
import type { Tag, TagTableColumnVisibility } from '@/features/tags/types'

type TagsTableProps = {
  tags: Tag[]
  columnVisibility: TagTableColumnVisibility
  onEdit?: (tag: Tag) => void
  onDelete?: (tag: Tag) => void
  deletingName?: string | null
  editingName?: string | null
  isLoading?: boolean
  footer?: ReactNode
}

function ColorSwatch({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2 min-w-0">
      <span
        className="size-5 shrink-0 rounded-full border border-secondary-200"
        style={{ backgroundColor: color }}
        aria-hidden
      />
      <span className="truncate font-mono text-xs text-secondary-700">
        {color}
      </span>
      <span className="sr-only">{label}</span>
    </div>
  )
}

function tagRowKey(tag: Tag): string {
  return tag.name
}

export function TagsTable({
  tags,
  columnVisibility,
  onEdit,
  onDelete,
  deletingName = null,
  editingName = null,
  isLoading = false,
  footer,
}: TagsTableProps) {
  const { isSelected, handleRowClick } = useTableRowSelection(tagRowKey)

  const show = (key: keyof TagTableColumnVisibility) => columnVisibility[key]

  return (
    <DataTable
      minWidthClass="min-w-[40rem]"
      isEmpty={tags.length === 0}
      isLoading={isLoading}
      emptyMessage="No tags yet."
      loadingMessage="Loading tags…"
      footer={footer}
    >
      <thead>
        <tr className={tableHeaderRowClass}>
          {show('name') && (
            <th scope="col" className={tableThClass}>
              Name
            </th>
          )}
          {show('backgroundColor') && (
            <th scope="col" className={tableThClass}>
              Background color
            </th>
          )}
          {show('textColor') && (
            <th scope="col" className={tableThClass}>
              Text color
            </th>
          )}
          {show('preview') && (
            <th scope="col" className={tableThClass}>
              Preview
            </th>
          )}
          <th scope="col" className={cn(tableThClass, 'text-right')}>
            Actions
          </th>
        </tr>
      </thead>
      <tbody>
        {tags.map((tag) => (
          <tr
            key={tag.name}
            onClick={() => handleRowClick(tag)}
            className={cn(
              tableBodyRowClass,
              isSelected(tag) && tableBodyRowSelectedClass,
              (editingName === tag.name || deletingName === tag.name) &&
                tableBodyRowActiveClass,
            )}
          >
            {show('name') && (
              <td
                className={cn(
                  tableTdClass,
                  'max-w-[14rem] truncate font-medium text-secondary-900 sm:max-w-none',
                )}
              >
                {tag.name}
              </td>
            )}
            {show('backgroundColor') && (
              <td className={tableTdClass}>
                <ColorSwatch color={tag.backgroundColor} label="Background" />
              </td>
            )}
            {show('textColor') && (
              <td className={tableTdClass}>
                <ColorSwatch color={tag.textColor} label="Text" />
              </td>
            )}
            {show('preview') && (
              <td className={tableTdClass}>
                <TagBadge
                  name={tag.name}
                  backgroundColor={tag.backgroundColor}
                  textColor={tag.textColor}
                />
              </td>
            )}
            <td className={cn(tableTdClass, 'text-right')}>
              <div className="inline-flex gap-0.5">
                <button
                  type="button"
                  aria-label={`Edit ${tag.name}`}
                  disabled={isLoading || deletingName === tag.name}
                  onClick={(event) => {
                    event.stopPropagation()
                    onEdit?.(tag)
                  }}
                  className="rounded-md p-1.5 text-secondary-600 transition-colors hover:bg-primary-200/60 hover:text-primary-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400 disabled:opacity-50"
                >
                  <Pencil className="size-4" aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${tag.name}`}
                  disabled={isLoading || deletingName === tag.name}
                  onClick={(event) => {
                    event.stopPropagation()
                    onDelete?.(tag)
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
