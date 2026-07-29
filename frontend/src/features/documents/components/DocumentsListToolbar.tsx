import { useId } from 'react'
import { ArrowDownAZ, ArrowUpAZ } from 'lucide-react'
import { Button, Input } from '@/components/ui'
import {
  tableChromeBgClass,
  tableChromeBorderClass,
  tableChromeSearchClass,
  tableChromeSelectClass,
} from '@/components/ui/table-styles'
import { cn } from '@/lib/utils'
import type {
  DocumentSortDirection,
  DocumentSortField,
} from '@/features/documents/types'

const SORT_OPTIONS: { value: DocumentSortField; label: string }[] = [
  { value: 'id', label: 'ID' },
  { value: 'createdAt', label: 'Created' },
  { value: 'updatedAt', label: 'Updated' },
  { value: 'name', label: 'Name' },
  { value: 'originalFilename', label: 'Original file' },
  { value: 'size', label: 'Size' },
]

type DocumentsListToolbarProps = {
  nameSearch: string
  onNameSearchChange: (value: string) => void
  tag: string | null
  onTagChange: (value: string | null) => void
  sort: DocumentSortField
  onSortChange: (value: DocumentSortField) => void
  direction: DocumentSortDirection
  onDirectionChange: (value: DocumentSortDirection) => void
  tagOptions: string[]
  /** Renders flush on top of the documents table (no gap, no outer radius). */
  attached?: boolean
  className?: string
}

export function DocumentsListToolbar({
  nameSearch,
  onNameSearchChange,
  tag,
  onTagChange,
  sort,
  onSortChange,
  direction,
  onDirectionChange,
  tagOptions,
  attached = false,
  className,
}: DocumentsListToolbarProps) {
  const searchId = useId()
  const tagId = useId()
  const sortId = useId()

  const toggleDirection = () => {
    onDirectionChange(direction === 'asc' ? 'desc' : 'asc')
  }

  const selectClass = cn(
    'w-full rounded-md border px-2.5 py-1.5 text-sm',
    tableChromeSelectClass,
  )

  return (
    <div
      className={cn(
        'flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center',
        tableChromeBorderClass,
        tableChromeBgClass,
        attached
          ? 'border-0 border-b p-2 shadow-none'
          : 'rounded-lg border p-2 shadow-sm',
        className,
      )}
    >
      <div className="min-w-0 flex-1 sm:min-w-[10rem]">
        <Input
          id={searchId}
          type="search"
          placeholder="Search by name…"
          aria-label="Search by name"
          value={nameSearch}
          onChange={(event) => onNameSearchChange(event.target.value)}
          autoComplete="off"
          className={cn('px-2.5 py-1.5 text-sm', tableChromeSearchClass)}
        />
      </div>

      <div className="min-w-0 flex-1 sm:max-w-[9.5rem]">
        <select
          id={tagId}
          aria-label="Filter by tag"
          value={tag ?? ''}
          onChange={(event) =>
            onTagChange(event.target.value === '' ? null : event.target.value)
          }
          className={selectClass}
        >
          <option value="">All tags</option>
          {tagOptions.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:max-w-[12rem]">
        <select
          id={sortId}
          aria-label="Sort by"
          value={sort}
          onChange={(event) =>
            onSortChange(event.target.value as DocumentSortField)
          }
          className={cn(selectClass, 'min-w-0 flex-1')}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <Button
          type="button"
          variant="secondary"
          className="size-10 shrink-0 p-0"
          onClick={toggleDirection}
          aria-label={
            direction === 'asc' ? 'Sort ascending' : 'Sort descending'
          }
          title={direction === 'asc' ? 'Ascending' : 'Descending'}
        >
          {direction === 'asc' ? (
            <ArrowUpAZ className="size-5" aria-hidden />
          ) : (
            <ArrowDownAZ className="size-5" aria-hidden />
          )}
        </Button>
      </div>
    </div>
  )
}

