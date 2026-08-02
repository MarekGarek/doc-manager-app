import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type PageHeadingProps = {
  children: ReactNode
  className?: string
  icon?: LucideIcon
}

export function PageHeading({ children, className, icon: Icon }: PageHeadingProps) {
  return (
    <div className={cn(className)}>
      <h2 className="flex min-w-0 items-center gap-2.5 text-2xl font-bold tracking-tight text-secondary-900">
        {Icon ? (
          <span
            className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-100 text-primary-700"
            aria-hidden
          >
            <Icon className="size-5" />
          </span>
        ) : null}
        <span className="min-w-0 truncate">{children}</span>
      </h2>
      <div
        className="mt-2 h-0.5 w-full bg-gradient-to-r from-primary-500 via-primary-500 to-transparent"
        aria-hidden
      />
    </div>
  )
}
