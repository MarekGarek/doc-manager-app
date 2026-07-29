import type { ReactNode } from 'react'
import { Button, type ButtonProps } from '@/components/ui/Button'
import { cn } from '@/lib/utils'

/** Row wrapping “New …” + table column settings on list pages. */
export const listPageActionsRowClass =
  'relative z-10 flex w-full min-w-0 items-center gap-2 sm:w-auto sm:shrink-0'

/** Compact primary action; shares a row with column settings on narrow viewports. */
export const primaryListActionButtonClass =
  'min-w-0 flex-1 px-3 py-2 text-sm font-semibold sm:w-auto sm:flex-none sm:min-w-[8.75rem] sm:px-3 sm:py-2'

/** Plus icon on list “New …” buttons — slightly larger on narrow screens. */
export const primaryListActionIconClass = 'size-5 shrink-0'

export type PrimarySweepButtonProps = ButtonProps & {
  children: ReactNode
}

/** Primary button with the same sweep hover as the header Logout control. */
export function PrimarySweepButton({
  children,
  className,
  variant = 'primary',
  ...props
}: PrimarySweepButtonProps) {
  return (
    <Button
      variant={variant}
      className={cn(
        'group relative shrink-0 overflow-hidden px-2.5 py-2 hover:bg-surface active:bg-surface sm:px-4',
        className,
      )}
      {...props}
    >
      <span
        className="absolute inset-0 -translate-x-full bg-primary-50 transition-transform duration-500 ease-out group-hover:translate-x-0 group-active:bg-surface"
        aria-hidden
      />
      <span className="relative z-10 inline-flex items-center gap-2">
        {children}
      </span>
    </Button>
  )
}
