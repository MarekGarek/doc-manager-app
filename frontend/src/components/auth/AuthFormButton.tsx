import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Button } from '@/components/ui'
import { cn } from '@/lib/utils'

type AuthFormButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode
}

export function AuthFormButton({
  children,
  className,
  ...props
}: AuthFormButtonProps) {
  return (
    <Button
      type="submit"
      variant="primary"
      className={cn(
        'group relative w-full overflow-hidden hover:bg-surface active:bg-surface',
        className,
      )}
      {...props}
    >
      <span
        className="absolute inset-0 -translate-x-full bg-primary-50 transition-transform duration-500 ease-out group-hover:translate-x-0 group-active:bg-surface"
        aria-hidden
      />
      <span className="relative z-10">{children}</span>
    </Button>
  )
}
