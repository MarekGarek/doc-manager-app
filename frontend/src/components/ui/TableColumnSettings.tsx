import { useEffect, useId, useRef, useState } from 'react'
import { Settings } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import {
  tableCheckboxClass,
  listPageIconButtonClass,
  listPageIconClass,
} from '@/components/ui/table-styles'
import { cn } from '@/lib/utils'

type TableColumnSettingsProps<T extends string> = {
  columnIds: readonly T[]
  labels: Record<T, string>
  visibility: Record<T, boolean>
  onChange: (visibility: Record<T, boolean>) => void
  lockedColumns?: readonly T[]
  className?: string
  ariaLabel?: string
  menuTitle?: string
}

export function TableColumnSettings<T extends string>({
  columnIds,
  labels,
  visibility,
  onChange,
  lockedColumns = [],
  className,
  ariaLabel = 'Table column settings',
  menuTitle = 'Visible columns',
}: TableColumnSettingsProps<T>) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return

    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const toggleColumn = (columnId: T) => {
    if (lockedColumns.includes(columnId)) return
    onChange({
      ...visibility,
      [columnId]: !visibility[columnId],
    })
  }

  return (
    <div ref={rootRef} className={cn('relative', className)}>
      <Button
        type="button"
        variant="secondary"
        className={listPageIconButtonClass}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={menuId}
        aria-label={ariaLabel}
        onClick={() => setOpen((value) => !value)}
      >
        <Settings className={listPageIconClass} aria-hidden />
      </Button>

      {open && (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 z-30 mt-2 w-56 max-w-[min(14rem,calc(100vw-2rem))] rounded-md border border-secondary-200 bg-surface py-2 shadow-lg"
        >
          <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-secondary-500">
            {menuTitle}
          </p>
          <ul className="max-h-64 overflow-y-auto">
            {columnIds.map((columnId) => {
              const locked = lockedColumns.includes(columnId)
              const checked = visibility[columnId]
              return (
                <li key={columnId}>
                  <label
                    className={cn(
                      'flex cursor-pointer items-center gap-2 px-3 py-1.5 text-sm hover:bg-primary-50',
                      checked
                        ? 'text-secondary-500'
                        : 'text-secondary-800',
                      locked && 'cursor-default opacity-60',
                    )}
                  >
                    <input
                      type="checkbox"
                      className={tableCheckboxClass}
                      checked={checked}
                      disabled={locked}
                      onChange={() => toggleColumn(columnId)}
                    />
                    {labels[columnId]}
                  </label>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
