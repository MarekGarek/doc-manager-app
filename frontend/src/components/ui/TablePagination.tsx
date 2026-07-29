import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  buildPageItems,
  TABLE_PAGE_SIZE_OPTIONS,
  type TablePageSize,
} from '@/lib/build-page-items'
import {
  tableChromeBgClass,
  tableChromeBorderClass,
  tableChromeSelectClass,
  tableChromeTextClass,
  tablePaginationNavButtonClass,
  tablePaginationNavIconClass,
} from '@/components/ui/table-styles'
import { cn } from '@/lib/utils'

type TablePaginationProps = {
  className?: string
  page: number
  lastPage: number
  perPage: TablePageSize
  onPageChange: (page: number) => void
  onPerPageChange: (perPage: TablePageSize) => void
  disabled?: boolean
  ariaLabel?: string
}

function TablePagination({
  className,
  page,
  lastPage,
  perPage,
  onPageChange,
  onPerPageChange,
  disabled = false,
  ariaLabel = 'Table pagination',
}: TablePaginationProps) {
  const pageItems = buildPageItems(page, lastPage)
  const showPageNumbers = lastPage > 1

  return (
    <div
      className={cn(
        'flex flex-col gap-3 border-t px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4',
        tableChromeBorderClass,
        tableChromeBgClass,
        className,
      )}
    >
      <div
        className={cn(
          'flex flex-wrap items-center gap-2 text-sm',
          tableChromeTextClass,
        )}
      >
        <label htmlFor="table-page-size" className="whitespace-nowrap">
          Rows per page
        </label>
        <select
          id="table-page-size"
          value={perPage}
          disabled={disabled}
          onChange={(event) =>
            onPerPageChange(Number(event.target.value) as TablePageSize)
          }
          className={cn(
            'rounded-md px-2.5 py-1.5 text-sm',
            tableChromeSelectClass,
            'focus-visible:outline-primary-500',
            'disabled:cursor-not-allowed disabled:opacity-50',
          )}
        >
          {TABLE_PAGE_SIZE_OPTIONS.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </div>

      {showPageNumbers && (
        <nav
          className="flex flex-wrap items-center justify-end gap-0.5"
          aria-label={ariaLabel}
        >
          <button
            type="button"
            disabled={disabled || page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="Previous page"
            className={cn(
              tablePaginationNavButtonClass,
              'text-secondary-300 transition-colors',
              'hover:bg-secondary-600/90 hover:text-white',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400',
              'disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent',
            )}
          >
            <ChevronLeft className={tablePaginationNavIconClass} aria-hidden />
          </button>

          {pageItems.map((item, index) =>
            item === 'ellipsis' ? (
              <span
                key={`ellipsis-${index}`}
                className="px-1 text-sm text-secondary-400"
                aria-hidden
              >
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                disabled={disabled}
                onClick={() => onPageChange(item)}
                aria-current={item === page ? 'page' : undefined}
                className={cn(
                  'inline-flex min-w-9 items-center justify-center rounded-md px-2 py-1.5 text-sm transition-colors',
                  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400',
                  'disabled:cursor-not-allowed disabled:opacity-50',
                  item === page
                    ? 'font-bold text-white underline decoration-primary-400 decoration-2 underline-offset-4'
                    : 'font-medium text-secondary-200 hover:bg-secondary-600/90 hover:text-white',
                )}
              >
                {item}
              </button>
            ),
          )}

          <button
            type="button"
            disabled={disabled || page >= lastPage}
            onClick={() => onPageChange(page + 1)}
            aria-label="Next page"
            className={cn(
              tablePaginationNavButtonClass,
              'text-secondary-300 transition-colors',
              'hover:bg-secondary-600/90 hover:text-white',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400',
              'disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent',
            )}
          >
            <ChevronRight className={tablePaginationNavIconClass} aria-hidden />
          </button>
        </nav>
      )}
    </div>
  )
}

export { TablePagination, TABLE_PAGE_SIZE_OPTIONS }
export type { TablePaginationProps, TablePageSize }
