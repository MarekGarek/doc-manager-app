export const TABLE_PAGE_SIZE_OPTIONS = [5, 10, 20, 50, 100] as const

export type TablePageSize = (typeof TABLE_PAGE_SIZE_OPTIONS)[number]

export function buildPageItems(
  current: number,
  last: number,
): (number | 'ellipsis')[] {
  if (last <= 0) return []
  if (last === 1) return [1]

  const items: (number | 'ellipsis')[] = []
  const add = (value: number | 'ellipsis') => {
    if (items[items.length - 1] === value) return
    items.push(value)
  }

  add(1)

  const windowStart = Math.max(2, current - 1)
  const windowEnd = Math.min(last - 1, current + 1)

  if (windowStart > 2) add('ellipsis')
  for (let p = windowStart; p <= windowEnd; p += 1) add(p)
  if (windowEnd < last - 1) add('ellipsis')

  if (last > 1) add(last)

  return items
}
