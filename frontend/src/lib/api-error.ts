import axios from 'axios'

type LaravelErrorBody = {
  message?: string
  errors?: Record<string, string[]>
}

export function getApiErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error ? error.message : fallback
  }

  const data = error.response?.data as LaravelErrorBody | undefined

  if (data?.message) {
    return data.message
  }

  if (data?.errors) {
    const firstField = Object.values(data.errors)[0]
    const firstMessage = firstField?.[0]
    if (firstMessage) {
      return firstMessage
    }
  }

  return fallback
}
