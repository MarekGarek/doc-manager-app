import { useId, useRef } from 'react'
import { Input } from '@/components/ui'
import { cn } from '@/lib/utils'

type TagColorFieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
  className?: string
}

/** Normalize to #rrggbb for `<input type="color">` when possible. */
export function normalizeHexForColorInput(value: string): string {
  const trimmed = value.trim()
  const match3 = /^#([0-9a-fA-F]{3})$/.exec(trimmed)
  if (match3) {
    const [r, g, b] = match3[1]
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase()
  }
  const match6 = /^#([0-9a-fA-F]{6})$/.exec(trimmed)
  if (match6) {
    return `#${match6[1].toLowerCase()}`
  }
  return '#000000'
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
