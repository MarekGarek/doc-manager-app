import { cn } from '@/lib/utils'

type TagBadgeProps = {
  name: string
  backgroundColor: string
  textColor: string
  className?: string
}

export function TagBadge({
  name,
  backgroundColor,
  textColor,
  className,
}: TagBadgeProps) {
  const label = name.trim() || 'Tag'

  return (
    <span
      className={cn(
        'inline-flex max-w-full truncate rounded-full px-2.5 py-0.5 text-xs font-medium',
        className,
      )}
      style={{
        backgroundColor,
        color: textColor,
      }}
    >
      {label}
    </span>
  )
}
