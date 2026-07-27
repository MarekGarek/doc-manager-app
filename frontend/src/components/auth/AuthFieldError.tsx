type AuthFieldErrorProps = {
  id?: string
  message: string
}

export function AuthFieldError({ id, message }: AuthFieldErrorProps) {
  return (
    <p id={id} className="text-sm font-medium text-danger-600" role="alert">
      {message}
    </p>
  )
}
