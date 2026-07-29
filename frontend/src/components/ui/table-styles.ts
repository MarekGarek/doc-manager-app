/** BG only: table header row, pagination bar, documents filter toolbar (`tableChromeBgClass`). */
export const tableChromeBgClass =
  'bg-[color-mix(in_srgb,color-mix(in_srgb,var(--color-secondary-700)_40%,var(--color-secondary-600)_60%)_50%,var(--color-secondary-500)_50%)]'

export const tableChromeBorderClass = 'border-secondary-600'

export const tableHeaderRowClass = tableChromeBgClass

/** Labels and static text on the chrome (pagination, etc.). */
export const tableChromeTextClass = 'text-secondary-100'

/** White fields on the filter bar (tag / sort selects). */
export const tableChromeSelectClass =
  'border-secondary-300 bg-surface text-secondary-900 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-400/35'

/** Search field — same white surface as tag/sort selects. */
export const tableChromeSearchClass = tableChromeSelectClass

/** Settings gear next to “New …” on list pages (larger from sm up). */
export const listPageIconButtonClass = 'size-10 shrink-0 p-0 sm:size-12'

export const listPageIconClass = 'size-5 sm:size-7'

/** @deprecated Use `listPageIconButtonClass`. */
export const tableChromeIconButtonClass = listPageIconButtonClass

/** @deprecated Use `listPageIconClass`. */
export const tableChromeIconClass = listPageIconClass

/** Prev/next controls in table pagination footer. */
export const tablePaginationNavButtonClass =
  'inline-flex items-center justify-center rounded-md p-2 sm:p-2.5'

export const tablePaginationNavIconClass = 'size-4 sm:size-6'

export const tableThClass =
  'whitespace-nowrap px-2 py-2 text-left text-[0.6875rem] font-semibold uppercase tracking-wide text-secondary-100 first:pl-3 last:pr-3 sm:px-3'

export const tableTdClass = 'px-2 py-2 first:pl-3 last:pr-3 sm:px-3'

/** Body row: hover one step above the former primary-50 highlight. */
export const tableBodyRowClass =
  'cursor-pointer border-t border-secondary-100 transition-colors hover:bg-primary-100'

/** Single selected row: two steps above the old hover (primary-50 → primary-200). */
export const tableBodyRowSelectedClass = 'bg-primary-200 hover:bg-primary-200'

/** Row tied to an in-flight edit/delete action. */
export const tableBodyRowActiveClass =
  'bg-primary-100/80 ring-1 ring-inset ring-primary-300'

export const tableCheckboxClass =
  'size-4 rounded border-secondary-400 accent-primary-400 text-primary-500 focus:ring-primary-300'
