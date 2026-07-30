import { RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { tableThClass } from '@/components/ui/table-styles'

type TableFiltersResetButtonProps = {
  onClick: () => void
  className?: string
}

function TableFiltersResetButton({
  onClick,
  className,
}: TableFiltersResetButtonProps) {
  return (
    <div className={cn('group relative', className)}>
      <button
        type="button"
        onClick={onClick}
        aria-label="Clear filters"
        className={cn(
          'rounded p-1 transition-colors',
          'text-primary-200 hover:bg-secondary-600/50 hover:text-white',
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-400',
        )}
      >
        <RotateCcw className="size-3.5" aria-hidden />
      </button>
      <span
        role="tooltip"
        className={cn(
          'pointer-events-none absolute bottom-full right-0 z-10 mb-1.5 whitespace-nowrap',
          'rounded border border-secondary-600 bg-secondary-800 px-1.5 py-0.5',
          'text-[0.625rem] font-medium normal-case tracking-normal text-secondary-100 shadow-sm',
          'opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100',
        )}
      >
        Clear filters
      </span>
    </div>
  )
}

type TableHeaderActionsCellProps = {
  /** Omit or pass `null` to hide the label (e.g. users table). */
  label?: string | null
  showResetFilters?: boolean
  onResetFilters?: () => void
  className?: string
}

function TableHeaderActionsCell({
  label = 'Actions',
  showResetFilters = false,
  onResetFilters,
  className,
}: TableHeaderActionsCellProps) {
  return (
    <th scope="col" className={cn(tableThClass, 'text-right', className)}>
      <div className="inline-flex items-center justify-end gap-1.5">
        {label ? <span>{label}</span> : null}
        {showResetFilters && onResetFilters ? (
          <TableFiltersResetButton onClick={onResetFilters} />
        ) : null}
      </div>
    </th>
  )
}

export { TableFiltersResetButton, TableHeaderActionsCell }
