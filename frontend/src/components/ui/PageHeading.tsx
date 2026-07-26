import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type PageHeadingProps = {
  children: ReactNode
  className?: string
}

export function PageHeading({ children, className }: PageHeadingProps) {
  return (
    <div className={cn(className)}>
      <h2 className="text-2xl font-bold text-secondary-900">{children}</h2>
      <div
        className="mt-2 h-0.5 w-full bg-gradient-to-r from-primary-500 via-primary-500 to-transparent"
        aria-hidden
      />
    </div>
  )
}
