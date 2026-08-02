import { useId, useState, type FormEvent } from 'react'
import { Button, Input, Modal, modalFormBodyClass, modalFormPanelClass } from '@/components/ui'
import { useAuthSession } from '@/features/auth/auth.hooks'
import { DocumentTagsPicker } from '@/features/documents/components/DocumentTagsPicker'
import { useCreateDocument } from '@/features/documents/documents.hooks'
import { formatBytes } from '@/features/documents/utils/format-bytes'
import { useTags } from '@/features/tags/tags.hooks'
import { getDocumentNameError } from '@/features/documents/validate-document-name'
import { cn } from '@/lib/utils'

type CreateDocumentModalProps = {
  open: boolean
  onClose: () => void
  onCreated?: () => void
}

function displayNameFromFile(file: File): string {
  const base = file.name
  const lastDot = base.lastIndexOf('.')
  if (lastDot <= 0) return base
  return base.slice(0, lastDot)
}

export function CreateDocumentModal({
  open,
  onClose,
  onCreated,
}: CreateDocumentModalProps) {
  const nameId = useId()
  const fileId = useId()
  const [name, setName] = useState('')
  const [nameTouched, setNameTouched] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [selectedTagNames, setSelectedTagNames] = useState<string[]>([])
  const { data: currentUser } = useAuthSession()
  const { data: tags = [], isLoading: tagsLoading } = useTags()
  const createDocument = useCreateDocument()
  const nameError = getDocumentNameError(name)
  const showNameError = (nameTouched || submitted) && nameError !== null

  const resetForm = () => {
    setName('')
    setNameTouched(false)
    setSubmitted(false)
    setFile(null)
    setSelectedTagNames([])
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    if (!file || nameError !== null) return

    createDocument.mutate(
      { name: name.trim(), file, tags: selectedTagNames },
      {
        onSuccess: () => {
          resetForm()
          onCreated?.()
          onClose()
        },
      },
    )
  }

  const handleClose = () => {
    if (createDocument.isPending) return
    resetForm()
    onClose()
  }

  const handleFileChange = (next: File | null) => {
    setFile(next)
    if (next && !nameTouched) {
      setName(displayNameFromFile(next))
    }
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Create new document"
      className={cn('max-w-xl', modalFormPanelClass)}
      bodyClassName={modalFormBodyClass}
    >
      <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={fileId}
            className="text-sm font-medium text-secondary-800"
          >
            Original file
          </label>
          <input
            id={fileId}
            name="file"
            type="file"
            required
            onChange={(event) => {
              handleFileChange(event.target.files?.[0] ?? null)
            }}
            className="w-full rounded-md border border-secondary-300 bg-surface px-2.5 py-2 text-sm text-secondary-700 file:mr-2 file:rounded-md file:border-0 file:bg-primary-100 file:px-2.5 file:py-1 file:text-sm file:font-medium file:text-primary-900 hover:file:bg-primary-200"
          />
          {file && (
            <p className="text-xs text-secondary-500">
              Stored as{' '}
              <span className="font-mono text-secondary-700">
                {file.name}
              </span>
              {' · '}
              {formatBytes(file.size)}
            </p>
          )}
        </div>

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
            placeholder="Taken from the file name — you can edit it"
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

        <div className="rounded-md border border-secondary-200 bg-primary-50/60 px-2.5 py-2">
          <p className="text-[11px] font-medium uppercase tracking-wide text-secondary-500">
            Set automatically on save
          </p>
          <dl className="mt-1.5 grid gap-1.5 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-secondary-500">Owner</dt>
              <dd className="font-medium text-secondary-900">
                {currentUser?.login ?? '—'}
              </dd>
            </div>
            <div>
              <dt className="text-secondary-500">File size</dt>
              <dd className="font-medium text-secondary-900">
                {file ? formatBytes(file.size) : 'From uploaded file'}
              </dd>
            </div>
          </dl>
        </div>

        <DocumentTagsPicker
          tags={tags}
          selectedNames={selectedTagNames}
          onChange={setSelectedTagNames}
          disabled={tagsLoading}
          compactDropdown
        />
        {tagsLoading && (
          <p className="-mt-2 text-xs text-secondary-500">Loading tags…</p>
        )}

        <div className="flex flex-col-reverse gap-2 pt-0.5 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="secondary"
            onClick={handleClose}
            disabled={createDocument.isPending}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={createDocument.isPending || !file}>
            {createDocument.isPending ? 'Creating…' : 'Create document'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
