import { FileText } from 'lucide-react'
import { Modal } from '@/components/ui'
import {
  DeleteModalActions,
  DeleteModalWarning,
} from '@/components/ui/delete-modal'
import { deleteModalModalProps } from '@/components/ui/delete-modal-styles'
import { TagBadge } from '@/features/tags/components/TagBadge'
import type { DocumentListItem } from '@/features/documents/types'
import { formatBytes } from '@/features/documents/utils/format-bytes'

type DeleteDocumentModalProps = {
  document: DocumentListItem | null
  onClose: () => void
  onConfirm: () => void
  isPending?: boolean
}

export function DeleteDocumentModal({
  document,
  onClose,
  onConfirm,
  isPending = false,
}: DeleteDocumentModalProps) {
  const open = document !== null

  const handleClose = () => {
    if (isPending) return
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Delete document"
      {...deleteModalModalProps}
    >
      <div className="flex flex-col gap-4">
        <DeleteModalWarning
          primary="This will permanently remove the file from storage."
          secondary="You cannot undo this action."
        >
          {document ? (
            <div className="space-y-2 rounded-md border border-secondary-200 bg-primary-50/60 px-3 py-2.5">
              <div className="flex items-start gap-2">
                <FileText
                  className="mt-0.5 size-4 shrink-0 text-primary-700"
                  aria-hidden
                />
                <div className="min-w-0">
                  <p className="truncate font-medium text-secondary-900">
                    {document.name}
                  </p>
                  <p className="truncate font-mono text-xs text-secondary-600">
                    {document.originalFilename}
                  </p>
                  <p className="mt-1 text-xs text-secondary-500">
                    {formatBytes(document.size)}
                    {document.userLogin ? ` · ${document.userLogin}` : null}
                  </p>
                </div>
              </div>
              {document.tags.length > 0 ? (
                <div className="flex flex-wrap gap-1 border-t border-secondary-200/80 pt-2">
                  {document.tags.map((tag) => (
                    <TagBadge
                      key={tag.name}
                      name={tag.name}
                      backgroundColor={tag.backgroundColor}
                      textColor={tag.textColor}
                    />
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </DeleteModalWarning>

        <DeleteModalActions
          onCancel={handleClose}
          onConfirm={onConfirm}
          confirmLabel="Delete document"
          pendingLabel="Deleting…"
          isPending={isPending}
        />
      </div>
    </Modal>
  )
}
