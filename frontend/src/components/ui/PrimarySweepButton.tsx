import type { ReactNode } from 'react'
import { Button, type ButtonProps } from '@/components/ui/Button'
import { cn } from '@/lib/utils'

/** Shared min width for “New …” actions on list pages (Documents, Tags). */
export const primaryListActionButtonClass =
  'w-full min-w-0 sm:w-auto sm:min-w-[10.75rem] sm:shrink-0'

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
