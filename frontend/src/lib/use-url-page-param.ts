import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

function parsePageParam(value: string | null): number {
  if (!value) {
    return 1
  }

  const parsed = Number.parseInt(value, 10)
  if (!Number.isInteger(parsed) || parsed < 1) {
    return 1
  }

  return parsed
}

function useUrlPageParam(): [number, (nextPage: number) => void] {
  const [searchParams, setSearchParams] = useSearchParams()

  const page = useMemo(
    () => parsePageParam(searchParams.get('page')),
    [searchParams],
  )

  const setPage = useCallback(
    (nextPage: number) => {
      setSearchParams(
        (current) => {
          const params = new URLSearchParams(current)

          if (nextPage <= 1) {
            params.delete('page')
          } else {
            params.set('page', String(nextPage))
          }

          return params
        },
        { replace: false },
      )
    },
    [setSearchParams],
  )

  return [page, setPage]
}

export { useUrlPageParam }
