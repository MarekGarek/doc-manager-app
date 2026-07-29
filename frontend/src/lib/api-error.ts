import axios from 'axios'

type LaravelErrorBody = {
  message?: string
  errors?: Record<string, string[]>
}

const GENERIC_LARAVEL_VALIDATION_MESSAGES = new Set([
  'The given data was invalid.',
  'Validation failed.',
])

function collectValidationMessages(
  errors: Record<string, string[]>,
): string[] {
  const messages: string[] = []

  for (const fieldErrors of Object.values(errors)) {
    for (const message of fieldErrors) {
      const trimmed = message?.trim()
      if (!trimmed || messages.includes(trimmed)) continue
      messages.push(trimmed)
    }
  }

  return messages
}

function messageFromLaravelBody(
  data: LaravelErrorBody | undefined,
  fallback: string,
): string {
  if (data?.errors) {
    const validationMessages = collectValidationMessages(data.errors)
    if (validationMessages.length > 0) {
      return validationMessages.join(' ')
    }
  }

  const message = data?.message?.trim()
  if (message && !GENERIC_LARAVEL_VALIDATION_MESSAGES.has(message)) {
    return message
  }

  return fallback
}

export function getApiErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error ? error.message : fallback
  }

  const data = error.response?.data as LaravelErrorBody | undefined
  return messageFromLaravelBody(data, fallback)
}
