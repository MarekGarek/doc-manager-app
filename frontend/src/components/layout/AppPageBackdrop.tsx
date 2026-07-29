import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type AppPageBackdropProps = {
  children: ReactNode
  className?: string
}

/** Neutral ruled-paper backdrop (see `index.css` `.app-auth-backdrop`) for in-app routes. */
export function AppPageBackdrop({ children, className }: AppPageBackdropProps) {
  return (
    <div
      className={cn(
        'app-auth-backdrop flex min-h-full flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8',
        className,
      )}
    >
      {children}
    </div>
  )
}
