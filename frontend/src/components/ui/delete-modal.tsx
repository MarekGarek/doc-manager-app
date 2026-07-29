import { AlertTriangle } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/Button'

export { deleteModalModalProps } from '@/components/ui/delete-modal-styles'

type DeleteModalWarningProps = {
  primary: string
  secondary: string
  children?: ReactNode
}

export function DeleteModalWarning({
  primary,
  secondary,
  children,
}: DeleteModalWarningProps) {
  return (
    <div className="flex gap-3">
      <span
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-danger-600/10 text-danger-700"
        aria-hidden
      >
        <AlertTriangle className="size-5" />
      </span>
      <div className="min-w-0 flex-1 space-y-3">
        <div className="space-y-1 text-sm leading-relaxed text-secondary-800">
          <p>{primary}</p>
          <p>{secondary}</p>
        </div>
        {children}
      </div>
    </div>
  )
}

type DeleteModalActionsProps = {
  onCancel: () => void
  onConfirm: () => void
  confirmLabel: string
  pendingLabel: string
  isPending?: boolean
  confirmDisabled?: boolean
}

export function DeleteModalActions({
  onCancel,
  onConfirm,
  confirmLabel,
  pendingLabel,
  isPending = false,
  confirmDisabled = false,
}: DeleteModalActionsProps) {
  return (
    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      <Button
        type="button"
        variant="secondary"
        onClick={onCancel}
        disabled={isPending}
      >
        Cancel
      </Button>
      <Button
        type="button"
        variant="danger"
        disabled={isPending || confirmDisabled}
        onClick={onConfirm}
      >
        {isPending ? pendingLabel : confirmLabel}
      </Button>
    </div>
  )
}
