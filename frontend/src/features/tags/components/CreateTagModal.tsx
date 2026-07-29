import { useEffect, useId, useState, type FormEvent } from 'react'
import { Button, Input, Modal, modalFormBodyClass, modalFormPanelClass } from '@/components/ui'
import { TagBadge } from '@/features/tags/components/TagBadge'
import { TagColorField } from '@/features/tags/components/TagColorField'
import { useCreateTag } from '@/features/tags/tags.hooks'
import { cn } from '@/lib/utils'
import {
  DEFAULT_TAG_BACKGROUND_COLOR,
  DEFAULT_TAG_TEXT_COLOR,
} from '@/features/tags/types'

type CreateTagModalProps = {
  open: boolean
  onClose: () => void
}

export function CreateTagModal({ open, onClose }: CreateTagModalProps) {
  const nameId = useId()
  const [name, setName] = useState('')
  const [backgroundColor, setBackgroundColor] = useState(
    DEFAULT_TAG_BACKGROUND_COLOR,
  )
  const [textColor, setTextColor] = useState(DEFAULT_TAG_TEXT_COLOR)
  const createTag = useCreateTag()

  const resetForm = () => {
    setName('')
    setBackgroundColor(DEFAULT_TAG_BACKGROUND_COLOR)
    setTextColor(DEFAULT_TAG_TEXT_COLOR)
  }

  useEffect(() => {
    if (!open) resetForm()
  }, [open])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    createTag.mutate(
      {
        name: name.trim(),
        background_color: backgroundColor.trim(),
        text_color: textColor.trim(),
      },
      {
        onSuccess: () => {
          resetForm()
          onClose()
        },
      },
    )
  }

  const handleClose = () => {
    if (createTag.isPending) return
    resetForm()
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="New tag"
      className={cn('max-w-xl', modalFormPanelClass)}
      bodyClassName={modalFormBodyClass}
    >
      <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={nameId}
            className="text-sm font-medium text-secondary-800"
          >
            Name
          </label>
          <Input
            id={nameId}
            name="name"
            required
            maxLength={100}
            autoComplete="off"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>

        <TagColorField
          label="Background color"
          value={backgroundColor}
          onChange={setBackgroundColor}
        />

        <TagColorField
          label="Text color"
          value={textColor}
          onChange={setTextColor}
        />

        <div className="rounded-md border border-secondary-200 bg-primary-50/60 px-2.5 py-2">
          <p className="text-[11px] font-medium uppercase tracking-wide text-secondary-500">
            Preview
          </p>
          <div className="mt-1.5">
            <TagBadge
              name={name}
              backgroundColor={backgroundColor}
              textColor={textColor}
            />
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 pt-0.5 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="secondary"
            onClick={handleClose}
            disabled={createTag.isPending}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={createTag.isPending}>
            {createTag.isPending ? 'Creating…' : 'Create tag'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
