import { useEffect, useId, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

/** Shared overlay alignment for create/delete dialogs (higher on desktop). */
export const modalOverlayTopClass =
  'sm:items-start sm:justify-center sm:pt-[min(8vh,3.5rem)]'

/** Form dialogs: no inner scroll; dropdowns use portals. */
export const modalFormPanelClass =
  'max-h-[90vh] overflow-visible sm:max-h-none'

export const modalFormBodyClass =
  'overflow-visible px-3 py-3 sm:px-4 sm:py-3'

export type ModalProps = {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  /** Dialog panel (width, max-height, overflow). */
  className?: string
  /** Inner content area below the header. */
  bodyClassName?: string
  /** Classes for the full-screen overlay flex container (positioning). */
  overlayClassName?: string
  headerClassName?: string
  titleClassName?: string
  closeButtonClassName?: string
}

export function Modal({
  open,
  onClose,
  title,
  children,
  className,
  bodyClassName,
  overlayClassName,
  headerClassName,
  titleClassName,
  closeButtonClassName,
}: ModalProps) {
  const titleId = useId()

  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      const active = document.activeElement
      if (active instanceof HTMLInputElement && active.type === 'color') {
        active.blur()
        return
      }
      onClose()
    }

    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex items-end justify-center p-4',
        modalOverlayTopClass,
        overlayClassName,
      )}
      role="presentation"
    >
      <button
        type="button"
        aria-label="Close dialog"
        className="absolute inset-0 bg-secondary-900/45 backdrop-blur-[1px]"
        onClick={() => {
          const active = document.activeElement
          if (active instanceof HTMLInputElement && active.type === 'color') {
            active.blur()
            return
          }
          onClose()
        }}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          'relative z-10 flex max-h-[min(90vh,40rem)] w-full max-w-lg flex-col overflow-hidden rounded-lg border border-primary-200/80 bg-surface shadow-lg',
          className,
        )}
      >
        <div
          className={cn(
            'flex items-center justify-between gap-3 border-b px-4 py-3 sm:px-5',
            headerClassName ??
              'border-secondary-200 bg-primary-100',
          )}
        >
          <h3
            id={titleId}
            className={cn(
              'text-lg font-semibold',
              titleClassName ?? 'text-secondary-900',
            )}
          >
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className={cn(
              'rounded-md p-1.5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
              closeButtonClassName ??
                'text-secondary-600 hover:bg-primary-100 hover:text-secondary-900 focus-visible:outline-primary-400',
            )}
            aria-label="Close"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <div
          className={cn(
            'overflow-visible px-4 py-4 sm:px-5',
            bodyClassName,
          )}
          onMouseDown={(event) => {
            const target = event.target
            if (!(target instanceof Element)) return
            if (target.closest('input[type="color"], [data-color-swatch]')) return
            const active = document.activeElement
            if (active instanceof HTMLInputElement && active.type === 'color') {
              active.blur()
            }
          }}
        >
          {children}
        </div>
      </div>
    </div>
  )
}
