import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type DataTableProps = {
  children: ReactNode
  className?: string
  minWidthClass?: string
  emptyMessage?: string
  isEmpty?: boolean
  isLoading?: boolean
  isRefreshing?: boolean
  loadingMessage?: string
  footer?: ReactNode
  toolbar?: ReactNode
}

export function DataTable({
  children,
  className,
  minWidthClass = 'min-w-[40rem]',
  emptyMessage,
  isEmpty = false,
  isLoading = false,
  isRefreshing = false,
  loadingMessage = 'Loading…',
  footer,
  toolbar,
}: DataTableProps) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-lg border border-primary-200/70 bg-surface shadow-sm',
        className,
      )}
    >
      {toolbar}
      <div
        className={cn(
          'overflow-x-auto transition-opacity duration-200',
          isRefreshing && 'pointer-events-none opacity-60',
        )}
      >
        <table
          className={cn('w-full border-collapse text-sm', minWidthClass)}
        >
          {children}
        </table>
      </div>

      {footer}

      {isEmpty && !isLoading && emptyMessage && (
        <p className="px-4 py-10 text-center text-sm text-secondary-600">
          {emptyMessage}
        </p>
      )}

      {isLoading && isEmpty && (
        <p className="px-4 py-10 text-center text-sm text-secondary-600">
          {loadingMessage}
        </p>
      )}
    </div>
  )
}
