import { Modal } from '@/components/ui'
import {
  DeleteModalActions,
  DeleteModalWarning,
} from '@/components/ui/delete-modal'
import { deleteModalModalProps } from '@/components/ui/delete-modal-styles'
import { TagBadge } from '@/features/tags/components/TagBadge'
import type { Tag as TagModel } from '@/features/tags/types'

type DeleteTagModalProps = {
  tag: TagModel | null
  onClose: () => void
  onConfirm: () => void
  isPending?: boolean
}

export function DeleteTagModal({
  tag,
  onClose,
  onConfirm,
  isPending = false,
}: DeleteTagModalProps) {
  const open = tag !== null

  const handleClose = () => {
    if (isPending) return
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Delete tag"
      {...deleteModalModalProps}
    >
      <div className="flex flex-col gap-4">
        <DeleteModalWarning
          primary="Documents using this tag will lose the association."
          secondary="You cannot undo this action."
        />

        {tag ? (
          <div className="flex justify-center py-0.5">
            <TagBadge
              name={tag.name}
              backgroundColor={tag.backgroundColor}
              textColor={tag.textColor}
              className="px-4 py-1.5 text-sm"
            />
          </div>
        ) : null}

        <DeleteModalActions
          onCancel={handleClose}
          onConfirm={onConfirm}
          confirmLabel="Delete tag"
          pendingLabel="Deleting…"
          isPending={isPending}
          confirmDisabled={!tag}
        />
      </div>
    </Modal>
  )
}
