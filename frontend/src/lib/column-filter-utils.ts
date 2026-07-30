type ColumnFilterEntry = {
  search?: string
  /** @deprecated Use `tags` for multi-select. */
  tag?: string | null
  tags?: string[]
}

type ColumnFilters = Record<string, ColumnFilterEntry | undefined>

function hasActiveColumnFilters(columns: ColumnFilters | undefined): boolean {
  if (!columns) {
    return false
  }

  for (const value of Object.values(columns)) {
    if (!value) {
      continue
    }

    if ((value.search?.trim().length ?? 0) > 0) {
      return true
    }

    if ((value.tags?.length ?? 0) > 0) {
      return true
    }

    if (value.tag) {
      return true
    }
  }

  return false
}

function hasActiveTableFilters(options: {
  columns: ColumnFilters | undefined
  sort?: string | null
}): boolean {
  return hasActiveColumnFilters(options.columns) || options.sort != null
}

function setColumnSearchFilter(
  columns: ColumnFilters,
  key: string,
  search: string,
): ColumnFilters {
  const next = { ...columns }
  const trimmed = search.trim()

  if (trimmed.length > 0) {
    next[key] = { search: trimmed }
  } else {
    delete next[key]
  }

  return next
}

function setColumnTagFilter(
  columns: ColumnFilters,
  key: string,
  tag: string | null,
): ColumnFilters {
  return setColumnTagsFilter(columns, key, tag ? [tag] : [])
}

function setColumnTagsFilter(
  columns: ColumnFilters,
  key: string,
  tags: string[],
): ColumnFilters {
  const next = { ...columns }
  const selected = tags.map((tag) => tag.trim()).filter((tag) => tag.length > 0)

  if (selected.length > 0) {
    next[key] = { tags: selected }
  } else {
    delete next[key]
  }

  return next
}

function clearColumnFilters(): ColumnFilters {
  return {}
}

function getColumnTagFilterValues(
  columns: ColumnFilters | undefined,
  key: string,
): string[] {
  const entry = columns?.[key]
  if (!entry) {
    return []
  }

  if ((entry.tags?.length ?? 0) > 0) {
    return entry.tags ?? []
  }

  if (entry.tag) {
    return [entry.tag]
  }

  return []
}

export {
  clearColumnFilters,
  getColumnTagFilterValues,
  hasActiveColumnFilters,
  hasActiveTableFilters,
  setColumnSearchFilter,
  setColumnTagFilter,
  setColumnTagsFilter,
}
export type { ColumnFilterEntry, ColumnFilters }
