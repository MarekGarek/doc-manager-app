import { useId, useState, type FormEvent } from 'react'
import { Button, Input, Modal, modalFormBodyClass, modalFormPanelClass } from '@/components/ui'
import { DocumentTagsPicker } from '@/features/documents/components/DocumentTagsPicker'
import { useUpdateDocument } from '@/features/documents/documents.hooks'
import { useTags } from '@/features/tags/tags.hooks'
import { getDocumentNameError } from '@/features/documents/validate-document-name'
import type { DocumentListItem } from '@/features/documents/types'
import { cn } from '@/lib/utils'

type EditDocumentModalProps = {
  document: DocumentListItem | null
  onClose: () => void
}

type EditDocumentFormProps = {
  document: DocumentListItem
  onClose: () => void
  updateDocument: ReturnType<typeof useUpdateDocument>
}

function EditDocumentForm({
  document,
  onClose,
  updateDocument,
}: EditDocumentFormProps) {
  const nameId = useId()
  const [name, setName] = useState(document.name)
  const [nameTouched, setNameTouched] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [selectedTagNames, setSelectedTagNames] = useState(() =>
    document.tags.map((tag) => tag.name),
  )
  const { data: tags = [] } = useTags()
  const nameError = getDocumentNameError(name)
  const showNameError = (nameTouched || submitted) && nameError !== null

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    if (nameError !== null) return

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
          aria-invalid={showNameError}
          className={cn(showNameError && 'border-danger-600')}
          value={name}
          onChange={(event) => {
            setNameTouched(true)
            setName(event.target.value)
          }}
        />
        {showNameError && (
          <p className="text-xs text-danger-700" role="alert">
            {nameError}
          </p>
        )}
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
  )
}

export function EditDocumentModal({
  document,
  onClose,
}: EditDocumentModalProps) {
  const updateDocument = useUpdateDocument()
  const open = document !== null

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
      {document ? (
        <EditDocumentForm
          key={document.id}
          document={document}
          onClose={handleClose}
          updateDocument={updateDocument}
        />
      ) : null}
    </Modal>
  )
}
