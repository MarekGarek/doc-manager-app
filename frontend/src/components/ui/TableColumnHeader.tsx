import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { createPortal } from 'react-dom'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Filter,
  Search,
  X,
} from 'lucide-react'
import { Input } from '@/components/ui/Input'
import {
  tableChromeSearchClass,
  tableChromeSelectClass,
  tableThClass,
} from '@/components/ui/table-styles'
import { TagBadge } from '@/features/tags/components/TagBadge'
import { cn } from '@/lib/utils'
import type { ColumnSortDirection } from '@/lib/table-column-sort'

type TableColumnHeaderSortState = ColumnSortDirection | 'none'

type TableColumnSelectOption = {
  value: string
  label: string
  backgroundColor?: string
  textColor?: string
}

type TableColumnHeaderProps = {
  columnKey: string
  label: string
  align?: 'left' | 'right'
  searchable?: boolean
  selectFilter?: boolean
  multiSelectFilter?: boolean
  selectOptions?: TableColumnSelectOption[]
  selectValue?: string | null
  selectValues?: string[]
  onSelectApply?: (value: string | null) => void
  onMultiSelectApply?: (values: string[]) => void
  sortable?: boolean
  appliedSearch?: string
  onSearchApply?: (value: string) => void
  sortState?: TableColumnHeaderSortState
  onSortClick?: () => void
  searchPlaceholder?: string
  selectPlaceholder?: string
  className?: string
}

function TableColumnHeader({
  columnKey,
  label,
  align = 'left',
  searchable = false,
  selectFilter = false,
  multiSelectFilter = false,
  selectOptions = [],
  selectValue = null,
  selectValues = [],
  onSelectApply,
  onMultiSelectApply,
  sortable = false,
  appliedSearch = '',
  onSearchApply,
  sortState = 'none',
  onSortClick,
  searchPlaceholder = 'Search…',
  selectPlaceholder = 'All',
  className,
}: TableColumnHeaderProps) {
  const inputId = useId()
  const selectId = useId()
  const anchorRef = useRef<HTMLButtonElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [filterOpen, setFilterOpen] = useState(false)
  const [draftSearch, setDraftSearch] = useState(appliedSearch)
  const [popoverStyle, setPopoverStyle] = useState<CSSProperties>({})

  const hasFilterControl = searchable || selectFilter || multiSelectFilter
  const hasActiveSearch = appliedSearch.trim().length > 0
  const hasActiveSelect =
    (selectValue !== null && selectValue !== '') || selectValues.length > 0
  const hasActiveFilter = hasActiveSearch || hasActiveSelect

  useEffect(() => {
    setDraftSearch(appliedSearch)
  }, [appliedSearch, columnKey])

  useLayoutEffect(() => {
    if (!filterOpen || !anchorRef.current) {
      return
    }

    const updatePosition = (event?: Event) => {
      // Scrolling *inside* the popover itself (e.g. the scrollable tag
      // checklist) must not reposition the popover — otherwise every
      // internal scroll makes it jump relative to the anchor.
      if (
        event &&
        popoverRef.current &&
        event.target instanceof Node &&
        popoverRef.current.contains(event.target)
      ) {
        return
      }

      if (!anchorRef.current) {
        return
      }

      const rect = anchorRef.current.getBoundingClientRect()
      const popoverWidth = selectFilter || multiSelectFilter ? 260 : 240
      const margin = 8
      const gap = 6

      const maxLeft = window.innerWidth - popoverWidth - margin
      const left = Math.min(Math.max(margin, rect.left), maxLeft)

      const popoverHeight =
        popoverRef.current?.getBoundingClientRect().height ?? 0
      const spaceBelow = window.innerHeight - rect.bottom - gap - margin
      const spaceAbove = rect.top - gap - margin
      const shouldFlipAbove =
        popoverHeight > spaceBelow && spaceAbove > spaceBelow

      const top = shouldFlipAbove
        ? Math.max(margin, rect.top - gap - popoverHeight)
        : rect.bottom + gap

      setPopoverStyle({
        position: 'fixed',
        top,
        left,
        width: popoverWidth,
        maxHeight: Math.max(
          120,
          (shouldFlipAbove ? spaceAbove : spaceBelow) + margin,
        ),
        zIndex: 60,
      })
    }

    updatePosition()
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)

    const resizeObserver = new ResizeObserver(() => updatePosition())
    if (popoverRef.current) {
      resizeObserver.observe(popoverRef.current)
    }

    return () => {
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
      resizeObserver.disconnect()
    }
  }, [filterOpen, selectFilter, multiSelectFilter])

  useEffect(() => {
    if (!filterOpen) {
      return
    }

    if (searchable) {
      inputRef.current?.focus()
    }

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (
        anchorRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return
      }
      setFilterOpen(false)
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setFilterOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [filterOpen, searchable])

  const openFilter = () => {
    setDraftSearch(appliedSearch)
    setFilterOpen(true)
  }

  const closeFilter = () => {
    setFilterOpen(false)
    setDraftSearch(appliedSearch)
  }

  const applySearch = () => {
    onSearchApply?.(draftSearch.trim())
    setFilterOpen(false)
  }

  const clearSearch = () => {
    setDraftSearch('')
    onSearchApply?.('')
    setFilterOpen(false)
  }

  const iconButtonClass = cn(
    'rounded p-1 transition-colors',
    'text-secondary-300 hover:bg-secondary-600/50 hover:text-white',
    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-400',
  )

  const activeIconButtonClass = cn(
    iconButtonClass,
    'bg-secondary-600/70 text-white',
  )

  const SortIcon =
    sortState === 'desc'
      ? ArrowDown
      : sortState === 'asc'
        ? ArrowUp
        : ArrowUpDown

  const FilterIcon = selectFilter || multiSelectFilter ? Filter : Search

  const toggleMultiSelectValue = (value: string) => {
    const next = selectValues.includes(value)
      ? selectValues.filter((item) => item !== value)
      : [...selectValues, value]
    onMultiSelectApply?.(next)
  }

  const clearMultiSelect = () => {
    onMultiSelectApply?.([])
    setFilterOpen(false)
  }

  const popover = filterOpen
    ? createPortal(
        <div
          ref={popoverRef}
          style={popoverStyle}
          className="flex flex-col overflow-y-auto rounded-md border border-secondary-600 bg-surface p-2 shadow-lg"
          role="dialog"
          aria-label={`Filter ${label}`}
        >
          {searchable && (
            <div className="flex items-center gap-1">
              <Input
                ref={inputRef}
                id={inputId}
                type="search"
                value={draftSearch}
                onChange={(event) => setDraftSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    applySearch()
                  }
                }}
                placeholder={searchPlaceholder}
                aria-label={`Search ${label}`}
                autoComplete="off"
                className={cn('min-w-0 flex-1 px-2 py-1.5 text-sm', tableChromeSearchClass)}
              />
              {draftSearch.length > 0 && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="rounded p-1 text-secondary-500 hover:bg-secondary-100 hover:text-secondary-900"
                  aria-label={`Clear ${label} filter`}
                >
                  <X className="size-4" aria-hidden />
                </button>
              )}
            </div>
          )}

          {selectFilter && (
            <select
              id={selectId}
              aria-label={`Filter ${label}`}
              value={selectValue ?? ''}
              onChange={(event) => {
                const next =
                  event.target.value === '' ? null : event.target.value
                onSelectApply?.(next)
                setFilterOpen(false)
              }}
              className={cn(
                'w-full rounded-md border px-2.5 py-1.5 text-sm',
                tableChromeSelectClass,
              )}
            >
              <option value="">{selectPlaceholder}</option>
              {selectOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          )}

          {multiSelectFilter && (
            <div className="flex min-h-0 flex-col gap-1 overflow-y-auto">
              {selectOptions.length === 0 ? (
                <p className="px-1 py-1 text-sm text-secondary-500">
                  No tags available.
                </p>
              ) : (
                selectOptions.map((option) => {
                  const checked = selectValues.includes(option.value)
                  const hasColors =
                    option.backgroundColor !== undefined &&
                    option.textColor !== undefined

                  return (
                    <label
                      key={option.value}
                      className={cn(
                        'flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 transition-colors',
                        checked
                          ? 'bg-primary-50'
                          : 'hover:bg-secondary-100',
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleMultiSelectValue(option.value)}
                        className="size-3.5 shrink-0 rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
                      />
                      {hasColors ? (
                        <TagBadge
                          name={option.label}
                          backgroundColor={option.backgroundColor!}
                          textColor={option.textColor!}
                          className="max-w-[12rem]"
                        />
                      ) : (
                        <span className="truncate text-sm text-secondary-800">
                          {option.label}
                        </span>
                      )}
                    </label>
                  )
                })
              )}
              {selectValues.length > 0 && (
                <button
                  type="button"
                  onClick={clearMultiSelect}
                  className="mt-1 rounded-md px-1.5 py-1 text-left text-xs font-medium text-primary-700 hover:bg-primary-50"
                >
                  Clear selection
                </button>
              )}
            </div>
          )}

          {searchable && (
            <p className="mt-1.5 text-[0.6875rem] text-secondary-500">
              Press Enter to search
            </p>
          )}
        </div>,
        document.body,
      )
    : null

  return (
    <th
      scope="col"
      className={cn(
        tableThClass,
        align === 'right' && 'text-right',
        className,
      )}
    >
      <div
        className={cn(
          'flex items-center gap-1',
          align === 'right' ? 'justify-end' : 'justify-start',
        )}
      >
        <span
          className={cn(
            'truncate',
            hasActiveFilter &&
              'text-primary-200 underline decoration-primary-300 decoration-2 underline-offset-[3px]',
          )}
        >
          {label}
        </span>
        <div className="inline-flex shrink-0 items-center gap-0.5">
          {hasFilterControl && (
            <button
              ref={anchorRef}
              type="button"
              onClick={() => (filterOpen ? closeFilter() : openFilter())}
              className={
                hasActiveFilter || filterOpen
                  ? activeIconButtonClass
                  : iconButtonClass
              }
              aria-label={
                hasActiveFilter
                  ? `Filter ${label} (active)`
                  : `Filter ${label}`
              }
              aria-expanded={filterOpen}
            >
              <FilterIcon className="size-3.5" aria-hidden />
            </button>
          )}
          {sortable && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                onSortClick?.()
              }}
              className={
                sortState !== 'none' ? activeIconButtonClass : iconButtonClass
              }
              aria-label={
                sortState === 'desc'
                  ? `Sort ${label} descending`
                  : sortState === 'asc'
                    ? `Sort ${label} ascending`
                    : `Sort ${label}`
              }
            >
              <SortIcon className="size-3.5" aria-hidden />
            </button>
          )}
        </div>
      </div>
      {popover}
    </th>
  )
}

export { TableColumnHeader }
export type {
  TableColumnHeaderProps,
  TableColumnHeaderSortState,
  TableColumnSelectOption,
}
