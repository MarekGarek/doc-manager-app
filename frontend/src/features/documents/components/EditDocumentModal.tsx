import { useEffect, useId, useState, type FormEvent } from 'react'
import { Button, Input, Modal, modalFormBodyClass, modalFormPanelClass } from '@/components/ui'
import { DocumentTagsPicker } from '@/features/documents/components/DocumentTagsPicker'
import { useUpdateDocument } from '@/features/documents/documents.hooks'
import { useTags } from '@/features/tags/tags.hooks'
import type { DocumentListItem } from '@/features/documents/types'
import { cn } from '@/lib/utils'

type EditDocumentModalProps = {
  document: DocumentListItem | null
  onClose: () => void
}

export function EditDocumentModal({
  document,
  onClose,
}: EditDocumentModalProps) {
  const nameId = useId()
  const [name, setName] = useState('')
  const [selectedTagNames, setSelectedTagNames] = useState<string[]>([])
  const { data: tags = [] } = useTags()
  const updateDocument = useUpdateDocument()

  const open = document !== null

  useEffect(() => {
    if (!document) return
    setName(document.name)
    setSelectedTagNames(document.tags.map((tag) => tag.name))
  }, [document])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!document) return

    updateDocument.mutate(
      {
        id: document.id,
        payload: { name, tags: selectedTagNames },
      },
      { onSuccess: () => onClose() },
    )
  }

  const handleClose = () => {
    if (updateDocument.isPending) return
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Edit document"
      className={cn('max-w-lg', modalFormPanelClass)}
      bodyClassName={modalFormBodyClass}
    >
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={nameId}
            className="text-sm font-medium text-secondary-800"
          >
            Display name
          </label>
          <Input
            id={nameId}
            name="name"
            required
            autoComplete="off"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>

        <DocumentTagsPicker
          tags={tags}
          selectedNames={selectedTagNames}
          onChange={setSelectedTagNames}
          compactDropdown
        />

        <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="secondary"
            onClick={handleClose}
            disabled={updateDocument.isPending}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={updateDocument.isPending}>
            {updateDocument.isPending ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
