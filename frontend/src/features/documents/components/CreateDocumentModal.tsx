import { useId, useState, type FormEvent } from 'react'
import { Button, Input, Modal } from '@/components/ui'
import { DocumentTagsPicker } from '@/features/documents/components/DocumentTagsPicker'
import { mockTags } from '@/features/documents/mock-tags'

type CreateDocumentModalProps = {
  open: boolean
  onClose: () => void
}

export function CreateDocumentModal({ open, onClose }: CreateDocumentModalProps) {
  const nameId = useId()
  const fileId = useId()
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>([])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSelectedTagIds([])
    onClose()
  }

  const handleClose = () => {
    setSelectedTagIds([])
    onClose()
  }

  return (
    <Modal open={open} onClose={handleClose} title="Create new document">
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <p className="text-sm text-secondary-600">
          Upload a file and give it a display name. Saving to the server will be
          wired up later.
        </p>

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
            placeholder="e.g. Q2 budget summary"
            required
            autoComplete="off"
          />
        </div>

        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
          <label
            htmlFor={fileId}
            className="shrink-0 text-xs font-semibold uppercase tracking-wide text-primary-600"
          >
            File
          </label>
          <input
            id={fileId}
            name="file"
            type="file"
            required
            className="min-w-0 flex-1 text-sm text-secondary-700 file:mr-2 file:rounded-md file:border-0 file:bg-primary-100 file:px-2.5 file:py-1.5 file:text-xs file:font-medium file:text-primary-900 hover:file:bg-primary-200"
          />
        </div>

        <DocumentTagsPicker
          tags={mockTags}
          selectedIds={selectedTagIds}
          onChange={setSelectedTagIds}
        />

        <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit">Create document</Button>
        </div>
      </form>
    </Modal>
  )
}
