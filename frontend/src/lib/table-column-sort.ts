type ColumnSortDirection = 'asc' | 'desc'

type ColumnSortState<TField extends string> = {
  field: TField
  direction: ColumnSortDirection
} | null

function cycleColumnSort<TField extends string>(
  current: ColumnSortState<TField>,
  field: TField,
): ColumnSortState<TField> {
  if (current?.field !== field) {
    return { field, direction: 'asc' }
  }

  if (current.direction === 'asc') {
    return { field, direction: 'desc' }
  }

  return null
}

export { cycleColumnSort }
export type { ColumnSortDirection, ColumnSortState }
