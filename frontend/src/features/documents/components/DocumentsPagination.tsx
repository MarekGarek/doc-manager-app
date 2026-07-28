import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui'
import { cn } from '@/lib/utils'

const PAGE_BUTTONS = [1, 2, 3, '…', 8] as const

type DocumentsPaginationProps = {
  className?: string
}

/** Visual-only pagination — API wiring comes later. */
export function DocumentsPagination({ className }: DocumentsPaginationProps) {
  const currentPage = 1

  return (
    <nav
      className={cn(
        'flex justify-end border-t border-primary-200/60 pt-4',
        className,
      )}
      aria-label="Documents pagination"
    >
      <div className="flex flex-wrap items-center justify-end gap-1">
        <Button
          type="button"
          variant="secondary"
          className="px-2.5"
          disabled
          aria-label="Previous page"
        >
          <ChevronLeft className="size-4" aria-hidden />
        </Button>

        {PAGE_BUTTONS.map((page, index) =>
          typeof page === 'number' ? (
            <button
              key={page}
              type="button"
              aria-current={page === currentPage ? 'page' : undefined}
              className={cn(
                'inline-flex min-w-9 items-center justify-center rounded-md px-2.5 py-2 text-sm font-medium transition-colors',
                'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400',
                page === currentPage
                  ? 'bg-gradient-to-b from-primary-400 to-primary-600 text-white shadow-sm'
                  : 'border border-secondary-200 bg-surface text-secondary-700 hover:bg-primary-50',
              )}
            >
              {page}
            </button>
          ) : (
            <span
              key={`ellipsis-${index}`}
              className="px-1 text-sm text-secondary-500"
              aria-hidden
            >
              …
            </span>
          ),
        )}

        <Button
          type="button"
          variant="secondary"
          className="px-2.5"
          aria-label="Next page"
        >
          <ChevronRight className="size-4" aria-hidden />
        </Button>
      </div>
    </nav>
  )
}
