import { useEffect, useId, useRef, useState } from 'react'
import { Settings } from 'lucide-react'
import { Button } from '@/components/ui'
import { cn } from '@/lib/utils'
import {
  DOCUMENT_TABLE_COLUMN_IDS,
  DOCUMENT_TABLE_COLUMN_LABELS,
  type DocumentTableColumnId,
  type DocumentTableColumnVisibility,
} from '@/features/documents/document-table-columns'

type DocumentsTableColumnSettingsProps = {
  visibility: DocumentTableColumnVisibility
  onChange: (visibility: DocumentTableColumnVisibility) => void
  className?: string
}

const LOCKED_COLUMNS: DocumentTableColumnId[] = ['name']

export function DocumentsTableColumnSettings({
  visibility,
  onChange,
  className,
}: DocumentsTableColumnSettingsProps) {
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

  const toggleColumn = (columnId: DocumentTableColumnId) => {
    if (LOCKED_COLUMNS.includes(columnId)) return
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
        className="px-2.5 py-2"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={menuId}
        aria-label="Table column settings"
        onClick={() => setOpen((value) => !value)}
      >
        <Settings className="size-4" aria-hidden />
      </Button>

      {open && (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 z-30 mt-2 w-56 max-w-[min(14rem,calc(100vw-2rem))] rounded-md border border-secondary-200 bg-surface py-2 shadow-lg"
        >
          <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-secondary-500">
            Visible columns
          </p>
          <ul className="max-h-64 overflow-y-auto">
            {DOCUMENT_TABLE_COLUMN_IDS.map((columnId) => {
              const locked = LOCKED_COLUMNS.includes(columnId)
              const checked = visibility[columnId]
              return (
                <li key={columnId}>
                  <label
                    className={cn(
                      'flex cursor-pointer items-center gap-2 px-3 py-1.5 text-sm text-secondary-800 hover:bg-primary-50',
                      locked && 'cursor-default opacity-60',
                    )}
                  >
                    <input
                      type="checkbox"
                      className="size-4 rounded border-secondary-300 text-primary-600 focus:ring-primary-400"
                      checked={checked}
                      disabled={locked}
                      onChange={() => toggleColumn(columnId)}
                    />
                    {DOCUMENT_TABLE_COLUMN_LABELS[columnId]}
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
