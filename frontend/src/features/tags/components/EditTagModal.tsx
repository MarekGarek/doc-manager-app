import { useId, useState, type FormEvent } from 'react'
import { Button, Input, Modal, modalFormBodyClass, modalFormPanelClass } from '@/components/ui'
import { TagBadge } from '@/features/tags/components/TagBadge'
import { TagColorField } from '@/features/tags/components/TagColorField'
import { useUpdateTag } from '@/features/tags/tags.hooks'
import type { Tag } from '@/features/tags/types'
import { cn } from '@/lib/utils'

type EditTagModalProps = {
  tag: Tag | null
  onClose: () => void
}

type EditTagFormProps = {
  tag: Tag
  onClose: () => void
  updateTag: ReturnType<typeof useUpdateTag>
}

function EditTagForm({ tag, onClose, updateTag }: EditTagFormProps) {
  const nameId = useId()
  const [name, setName] = useState(tag.name)
  const [backgroundColor, setBackgroundColor] = useState(tag.backgroundColor)
  const [textColor, setTextColor] = useState(tag.textColor)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const trimmedName = name.trim()
    const trimmedBackground = backgroundColor.trim()
    const trimmedText = textColor.trim()

    const payload =
      trimmedName === tag.name
        ? {
            background_color: trimmedBackground,
            text_color: trimmedText,
          }
        : {
            name: trimmedName,
            background_color: trimmedBackground,
            text_color: trimmedText,
          }

    updateTag.mutate(
      { name: tag.name, payload },
      { onSuccess: () => onClose() },
    )
  }

  const handleClose = () => {
    if (updateTag.isPending) return
    onClose()
  }

  return (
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
          disabled={updateTag.isPending}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={updateTag.isPending}>
          {updateTag.isPending ? 'Saving…' : 'Save changes'}
        </Button>
      </div>
    </form>
  )
}

export function EditTagModal({ tag, onClose }: EditTagModalProps) {
  const updateTag = useUpdateTag()
  const open = tag !== null

  const handleClose = () => {
    if (updateTag.isPending) return
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Edit tag"
      className={cn('max-w-xl', modalFormPanelClass)}
      bodyClassName={modalFormBodyClass}
    >
      {tag ? (
        <EditTagForm
          key={tag.name}
          tag={tag}
          onClose={handleClose}
          updateTag={updateTag}
        />
      ) : null}
    </Modal>
  )
}
