import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { Input } from '@/components/ui'
import { cn } from '@/lib/utils'
import { TagBadge } from '@/features/tags/components/TagBadge'
import type { DocumentTag } from '@/features/documents/types'

type DocumentTagsPickerProps = {
  tags: DocumentTag[]
  selectedNames: string[]
  onChange: (selectedNames: string[]) => void
  disabled?: boolean
  className?: string
  /** Opens above the field — useful when space below is tight. */
  dropdownPlacement?: 'bottom' | 'top'
  /** Narrow list panel instead of full field width. */
  compactDropdown?: boolean
}

function tagByName(tags: DocumentTag[], name: string): DocumentTag | undefined {
  return tags.find((tag) => tag.name === name)
}

export function DocumentTagsPicker({
  tags,
  selectedNames,
  onChange,
  disabled = false,
  className,
  dropdownPlacement = 'bottom',
  compactDropdown = false,
}: DocumentTagsPickerProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [highlightIndex, setHighlightIndex] = useState(0)
  const [dropdownStyle, setDropdownStyle] = useState<CSSProperties>({})
  const anchorRef = useRef<HTMLDivElement>(null)
  const dropdownRef = useRef<HTMLUListElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listId = useId()
  const inputId = useId()

  const availableTags = useMemo(
    () => tags.filter((tag) => !selectedNames.includes(tag.name)),
    [tags, selectedNames],
  )

  const filteredTags = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return availableTags
    return availableTags.filter((tag) =>
      tag.name.toLowerCase().includes(normalized),
    )
  }, [query, availableTags])

  const showDropdown =
    open && !disabled && (query.length > 0 || availableTags.length > 0)

  const activeHighlightIndex =
    filteredTags.length === 0
      ? 0
      : Math.min(highlightIndex, filteredTags.length - 1)

  const syncDropdownPosition = useCallback(() => {
    const anchor = anchorRef.current
    if (!anchor) return

    const rect = anchor.getBoundingClientRect()
    const gap = 4

    if (dropdownPlacement === 'top') {
      setDropdownStyle({
        position: 'fixed',
        left: rect.left,
        bottom: window.innerHeight - rect.top + gap,
        minWidth: compactDropdown ? '14rem' : rect.width,
        maxWidth: compactDropdown ? '20rem' : rect.width,
        width: compactDropdown ? 'max-content' : rect.width,
      })
      return
    }

    setDropdownStyle({
      position: 'fixed',
      left: rect.left,
      top: rect.bottom + gap,
      minWidth: compactDropdown ? '14rem' : rect.width,
      maxWidth: compactDropdown ? '20rem' : rect.width,
      width: compactDropdown ? 'max-content' : rect.width,
    })
  }, [compactDropdown, dropdownPlacement])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' })
  }, [selectedNames.length])

  useLayoutEffect(() => {
    if (!showDropdown) return
    syncDropdownPosition()
    window.addEventListener('resize', syncDropdownPosition)
    window.addEventListener('scroll', syncDropdownPosition, true)
    return () => {
      window.removeEventListener('resize', syncDropdownPosition)
      window.removeEventListener('scroll', syncDropdownPosition, true)
    }
  }, [showDropdown, syncDropdownPosition])

  useEffect(() => {
    if (!open) return

    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (anchorRef.current?.contains(target)) return
      if (dropdownRef.current?.contains(target)) return
      setOpen(false)
    }

    document.addEventListener('mousedown', onPointerDown, true)
    return () =>
      document.removeEventListener('mousedown', onPointerDown, true)
  }, [open])

  const addTag = (tagName: string) => {
    if (selectedNames.includes(tagName)) return
    onChange([...selectedNames, tagName])
    setQuery('')
    setHighlightIndex(0)
    inputRef.current?.focus()
  }

  const removeTag = (tagName: string) => {
    onChange(selectedNames.filter((name) => name !== tagName))
    inputRef.current?.focus()
  }

  const addFromQuery = () => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return

    const exact = filteredTags.find(
      (tag) => tag.name.toLowerCase() === normalized,
    )
    const pick = exact ?? filteredTags[activeHighlightIndex] ?? filteredTags[0]
    if (pick) addTag(pick.name)
  }

  const handleInputKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setOpen(true)
      setHighlightIndex((index) =>
        filteredTags.length === 0
          ? 0
          : Math.min(index + 1, filteredTags.length - 1),
      )
      return
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setHighlightIndex((index) => Math.max(index - 1, 0))
      return
    }

    if (event.key === 'Enter') {
      event.preventDefault()
      if (filteredTags.length > 0) addFromQuery()
      return
    }

    if (event.key === 'Escape') {
      setOpen(false)
      return
    }

    if (event.key === 'Backspace' && query === '' && selectedNames.length > 0) {
      onChange(selectedNames.slice(0, -1))
    }
  }

  const isInsidePicker = (node: Node | null) => {
    if (!node) return false
    return (
      anchorRef.current?.contains(node) === true ||
      dropdownRef.current?.contains(node) === true
    )
  }

  const dropdownList = (
    <ul
      ref={dropdownRef}
      id={listId}
      role="listbox"
      aria-multiselectable="true"
      style={dropdownStyle}
      className="z-[60] max-h-40 overflow-y-auto overscroll-contain rounded-md border border-secondary-200 bg-surface py-1 shadow-lg"
    >
      {filteredTags.length === 0 ? (
        <li className="px-3 py-2 text-sm text-secondary-500">
          No tags match your search.
        </li>
      ) : (
        filteredTags.map((tag, index) => (
          <li key={tag.name} role="option" aria-selected={false}>
            <button
              type="button"
              className={cn(
                'flex w-full items-center px-3 py-2 text-left text-sm hover:bg-primary-50',
                index === activeHighlightIndex && 'bg-primary-50',
              )}
              onMouseEnter={() => setHighlightIndex(index)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => addTag(tag.name)}
            >
              <TagBadge
                name={tag.name}
                backgroundColor={tag.backgroundColor}
                textColor={tag.textColor}
              />
            </button>
          </li>
        ))
      )}
    </ul>
  )

  return (
    <div className={cn('relative', className)}>
      <label
        htmlFor={inputId}
        className="mb-1 block text-sm font-medium text-secondary-800"
      >
        Tags
      </label>
      <div ref={anchorRef} className="relative">
        <div
          className={cn(
            'flex h-10 items-center gap-1 rounded-md border border-secondary-300 bg-surface px-1.5',
            'focus-within:border-primary-400 focus-within:outline focus-within:outline-2 focus-within:outline-offset-0 focus-within:outline-primary-400/40',
            disabled && 'cursor-not-allowed opacity-60',
          )}
          onClick={() => {
            if (disabled) return
            inputRef.current?.focus()
            setOpen(true)
          }}
        >
          <div
            ref={scrollRef}
            className={cn(
              'flex min-w-0 flex-1 items-center gap-1 overflow-x-auto overflow-y-hidden overscroll-x-contain',
              '[scrollbar-width:thin]',
            )}
          >
            {selectedNames.map((name) => {
              const tag = tagByName(tags, name)
              return (
                <span
                  key={name}
                  className="inline-flex shrink-0 items-center gap-0.5"
                >
                  {tag ? (
                    <TagBadge
                      name={tag.name}
                      backgroundColor={tag.backgroundColor}
                      textColor={tag.textColor}
                      className="shrink-0"
                    />
                  ) : (
                    <span className="shrink-0 rounded-md bg-secondary-100 px-2 py-0.5 text-xs font-medium text-secondary-800">
                      {name}
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={(event) => {
                      event.stopPropagation()
                      removeTag(name)
                    }}
                    className="rounded p-0.5 text-secondary-500 hover:bg-secondary-100 hover:text-secondary-800"
                    aria-label={`Remove tag ${name}`}
                  >
                    <X className="size-3.5" aria-hidden />
                  </button>
                </span>
              )
            })}
            <Input
              ref={inputRef}
              id={inputId}
              type="text"
              role="combobox"
              aria-expanded={showDropdown}
              aria-controls={listId}
              aria-autocomplete="list"
              placeholder={
                selectedNames.length === 0 ? 'Search tags…' : ''
              }
              value={query}
              disabled={disabled}
              autoComplete="off"
              className="h-8 min-w-[6.5rem] w-28 shrink-0 border-0 bg-transparent px-1 py-0 shadow-none focus-visible:outline-none focus-visible:ring-0 sm:min-w-[7.5rem] sm:w-36"
              onChange={(event) => {
                setQuery(event.target.value)
                setHighlightIndex(0)
                setOpen(true)
              }}
              onFocus={() => setOpen(true)}
              onBlur={(event) => {
                if (!isInsidePicker(event.relatedTarget)) {
                  setOpen(false)
                }
              }}
              onKeyDown={handleInputKeyDown}
            />
          </div>
        </div>
      </div>

      {showDropdown ? createPortal(dropdownList, document.body) : null}
    </div>
  )
}
