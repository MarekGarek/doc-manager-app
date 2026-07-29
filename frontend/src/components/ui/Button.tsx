import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

const variantStyles = {
  primary:
    'border border-transparent bg-gradient-to-b from-primary-400 to-primary-600 text-white hover:from-primary-100 hover:to-primary-200 hover:text-primary-950 active:from-primary-50 active:to-primary-100 active:text-primary-950 focus-visible:outline-primary-500',
  secondary:
    'border border-secondary-300 bg-surface text-secondary-700 hover:bg-secondary-50 focus-visible:outline-secondary-400 active:bg-secondary-100',
  danger:
    'border border-transparent bg-danger-600 text-white hover:bg-danger-700 hover:text-white focus-visible:outline-danger-600 active:bg-danger-700',
} as const

export type ButtonVariant = keyof typeof variantStyles

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
}

export function Button({
  variant = 'primary',
  type = 'button',
  className,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-md px-3 py-2 text-sm font-medium transition-[color,background,background-image] duration-300 ease-out',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
        'disabled:pointer-events-none disabled:opacity-50',
        'sm:px-4',
        variantStyles[variant],
        className,
      )}
      {...props}
    />
  )
}
