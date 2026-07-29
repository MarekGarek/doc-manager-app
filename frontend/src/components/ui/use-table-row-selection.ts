import { useCallback, useState } from 'react'

type RowKey = string | number

function useTableRowSelection<T>(getKey: (item: T) => RowKey) {
  const [selectedKey, setSelectedKey] = useState<RowKey | null>(null)

  const isSelected = useCallback(
    (item: T) => selectedKey !== null && selectedKey === getKey(item),
    [getKey, selectedKey],
  )

  const handleRowClick = useCallback(
    (item: T) => {
      const key = getKey(item)
      setSelectedKey((prev) => (prev === key ? null : key))
    },
    [getKey],
  )

  return { isSelected, handleRowClick }
}

export { useTableRowSelection }
