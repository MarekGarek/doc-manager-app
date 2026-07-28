import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Button, Input } from '@/components/ui'
import { cn } from '@/lib/utils'
import type { DocumentTag } from '@/features/documents/types'

type DocumentTagsPickerProps = {
  tags: DocumentTag[]
  selectedIds: number[]
  onChange: (selectedIds: number[]) => void
  className?: string
}

export function DocumentTagsPicker({
  tags,
  selectedIds,
  onChange,
  className,
}: DocumentTagsPickerProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)
  const listId = useId()
  const searchId = useId()

  useEffect(() => {
    if (!open) return

    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const filteredTags = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return tags
    return tags.filter((tag) => tag.name.toLowerCase().includes(normalized))
  }, [query, tags])

  const toggleTag = (tagId: number) => {
    onChange(
      selectedIds.includes(tagId)
        ? selectedIds.filter((id) => id !== tagId)
        : [...selectedIds, tagId],
    )
  }

  const selectedCount = selectedIds.length
  const triggerLabel =
    selectedCount === 0
      ? 'Select tags'
      : selectedCount === 1
        ? '1 tag selected'
        : `${selectedCount} tags selected`

  return (
    <div ref={rootRef} className={cn('relative', className)}>
      <label className="mb-1.5 block text-sm font-medium text-secondary-800">
        Tags
      </label>
      <Button
        type="button"
        variant="secondary"
        className="w-full justify-between gap-2 px-3 py-2 text-left font-normal"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listId}
        onClick={() => setOpen((value) => !value)}
      >
        <span
          className={cn(
            'truncate',
            selectedCount === 0 && 'text-secondary-500',
          )}
        >
          {triggerLabel}
        </span>
        <ChevronDown
          className={cn(
            'size-4 shrink-0 text-secondary-500 transition-transform',
            open && 'rotate-180',
          )}
          aria-hidden
        />
      </Button>

      {open && (
        <div
          id={listId}
          role="listbox"
          aria-multiselectable="true"
          className="absolute left-0 right-0 z-30 mt-2 rounded-md border border-secondary-200 bg-surface py-2 shadow-lg"
        >
          <div className="px-2 pb-2">
            <Input
              id={searchId}
              type="search"
              placeholder="Search tags…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoComplete="off"
              aria-label="Search tags"
            />
          </div>
          <ul className="max-h-48 overflow-y-auto">
            {filteredTags.length === 0 ? (
              <li className="px-3 py-2 text-sm text-secondary-500">
                No tags match your search.
              </li>
            ) : (
              filteredTags.map((tag) => {
                const checked = selectedIds.includes(tag.id)
                return (
                  <li key={tag.id}>
                    <label
                      className="flex cursor-pointer items-center gap-2 px-3 py-1.5 text-sm text-secondary-800 hover:bg-primary-50"
                    >
                      <input
                        type="checkbox"
                        className="size-4 rounded border-secondary-300 text-primary-600 focus:ring-primary-400"
                        checked={checked}
                        onChange={() => toggleTag(tag.id)}
                      />
                      {tag.name}
                    </label>
                  </li>
                )
              })
            )}
          </ul>
        </div>
      )}
    </div>
  )
}
