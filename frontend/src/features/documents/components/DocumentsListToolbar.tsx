import { useId } from 'react'
import { ArrowDownAZ, ArrowUpAZ } from 'lucide-react'
import { Button, Input } from '@/components/ui'
import { cn } from '@/lib/utils'
import type {
  DocumentListParams,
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
  className,
}: DocumentsListToolbarProps) {
  const searchId = useId()
  const tagId = useId()
  const sortId = useId()

  const toggleDirection = () => {
    onDirectionChange(direction === 'asc' ? 'desc' : 'asc')
  }

  return (
    <div
      className={cn(
        'flex flex-col gap-3 rounded-lg border border-primary-200/70 bg-surface p-3 shadow-sm sm:flex-row sm:flex-wrap sm:items-end',
        className,
      )}
    >
      <div className="min-w-0 flex-1 sm:min-w-[12rem]">
        <label
          htmlFor={searchId}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-secondary-700"
        >
          Search name
        </label>
        <Input
          id={searchId}
          type="search"
          placeholder="Contains…"
          value={nameSearch}
          onChange={(event) => onNameSearchChange(event.target.value)}
          autoComplete="off"
        />
      </div>

      <div className="min-w-0 flex-1 sm:max-w-[10rem]">
        <label
          htmlFor={tagId}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-secondary-700"
        >
          Tag
        </label>
        <select
          id={tagId}
          value={tag ?? ''}
          onChange={(event) =>
            onTagChange(event.target.value === '' ? null : event.target.value)
          }
          className="w-full rounded-md border border-secondary-200 bg-surface px-3 py-2 text-sm text-secondary-900 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-400/30"
        >
          <option value="">All tags</option>
          {tagOptions.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex min-w-0 flex-1 items-end gap-2 sm:max-w-[14rem]">
        <div className="min-w-0 flex-1">
          <label
            htmlFor={sortId}
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-secondary-700"
          >
            Sort by
          </label>
          <select
            id={sortId}
            value={sort}
            onChange={(event) =>
              onSortChange(event.target.value as DocumentSortField)
            }
            className="w-full rounded-md border border-secondary-200 bg-surface px-3 py-2 text-sm text-secondary-900 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-400/30"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <Button
          type="button"
          variant="secondary"
          className="shrink-0 px-2.5"
          onClick={toggleDirection}
          aria-label={
            direction === 'asc' ? 'Sort ascending' : 'Sort descending'
          }
          title={direction === 'asc' ? 'Ascending' : 'Descending'}
        >
          {direction === 'asc' ? (
            <ArrowUpAZ className="size-4" aria-hidden />
          ) : (
            <ArrowDownAZ className="size-4" aria-hidden />
          )}
        </Button>
      </div>
    </div>
  )
}

export function buildListParamsFromUiState(options: {
  page: number
  perPage: number
  nameSearch: string
  tag: string | null
  sort: DocumentSortField
  direction: DocumentSortDirection
}): DocumentListParams {
  const trimmed = options.nameSearch.trim()
  return {
    page: options.page,
    perPage: options.perPage,
    sort: options.sort,
    direction: options.direction,
    tag: options.tag,
    filters:
      trimmed.length > 0
        ? [{ field: 'name', operator: 'contains', value: trimmed }]
        : [],
  }
}
