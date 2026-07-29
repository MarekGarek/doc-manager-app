import { useId, useRef } from 'react'
import { Input } from '@/components/ui'
import { normalizeHexForColorInput } from '@/features/tags/tag-color-utils'
import { cn } from '@/lib/utils'

type TagColorFieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
  className?: string
}

export function TagColorField({
  label,
  value,
  onChange,
  className,
}: TagColorFieldProps) {
  const colorInputId = useId()
  const colorInputRef = useRef<HTMLInputElement>(null)
  const pickerValue = normalizeHexForColorInput(value)

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <span className="text-sm font-medium text-secondary-800">{label}</span>
      <div className="relative flex items-center gap-3">
        <input
          ref={colorInputRef}
          id={colorInputId}
          type="color"
          tabIndex={-1}
          value={pickerValue}
          onChange={(event) => onChange(event.target.value)}
          className="pointer-events-none absolute size-0 opacity-0"
          aria-label={label}
        />
        <button
          type="button"
          data-color-swatch
          onClick={() => colorInputRef.current?.click()}
          className="size-10 shrink-0 cursor-pointer rounded-md border border-secondary-300 bg-surface p-1 transition-shadow hover:ring-2 hover:ring-primary-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400"
          aria-labelledby={colorInputId}
        >
          <span
            className="block size-full rounded-sm"
            style={{ backgroundColor: pickerValue }}
            aria-hidden
          />
        </button>
        <Input
          required
          maxLength={32}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="font-mono text-sm"
          aria-label={`${label} hex value`}
        />
      </div>
    </div>
  )
}
