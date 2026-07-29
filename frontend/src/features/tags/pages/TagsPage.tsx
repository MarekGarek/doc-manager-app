import { useState } from 'react'
import { Plus } from 'lucide-react'
import { AppPageBackdrop } from '@/components/layout/AppPageBackdrop'
import {
  PageHeading,
  PrimarySweepButton,
  TablePagination,
  listPageActionsRowClass,
  primaryListActionButtonClass,
  primaryListActionIconClass,
  type TablePageSize,
} from '@/components/ui'
import { CreateTagModal } from '@/features/tags/components/CreateTagModal'
import { DeleteTagModal } from '@/features/tags/components/DeleteTagModal'
import { EditTagModal } from '@/features/tags/components/EditTagModal'
import { TagsTable } from '@/features/tags/components/TagsTable'
import { TagsTableColumnSettings } from '@/features/tags/components/TagsTableColumnSettings'
import { useDeleteTag, useTagsList } from '@/features/tags/tags.hooks'
import {
  DEFAULT_TAG_TABLE_COLUMN_VISIBILITY,
  type Tag,
} from '@/features/tags/types'

export function TagsPage() {
  const [createOpen, setCreateOpen] = useState(false)
  const [editingTag, setEditingTag] = useState<Tag | null>(null)
  const [deletingTag, setDeletingTag] = useState<Tag | null>(null)
  const [columnVisibility, setColumnVisibility] = useState(
    DEFAULT_TAG_TABLE_COLUMN_VISIBILITY,
  )
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState<TablePageSize>(10)

  const { data, isLoading, isFetching, isError } = useTagsList({
    page,
    perPage,
  })
  const deleteTag = useDeleteTag()

  const handlePerPageChange = (nextPerPage: TablePageSize) => {
    setPerPage(nextPerPage)
    setPage(1)
  }

  const handleDeleteRequest = (tag: Tag) => {
    setDeletingTag(tag)
  }

  const handleDeleteConfirm = () => {
    if (!deletingTag) return
    deleteTag.mutate(deletingTag.name, {
      onSuccess: () => setDeletingTag(null),
    })
  }

  const listBusy = isLoading || isFetching
  const tags = data?.items ?? []
  const showPaginationFooter = (data?.total ?? 0) > 0

  return (
    <AppPageBackdrop>
      <div className="mx-auto flex w-full min-w-0 max-w-[90rem] flex-1 flex-col gap-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <PageHeading className="min-w-0 flex-1">Tags</PageHeading>
          <div className={listPageActionsRowClass}>
            <PrimarySweepButton
              type="button"
              className={primaryListActionButtonClass}
              onClick={() => setCreateOpen(true)}
            >
              <Plus className={primaryListActionIconClass} aria-hidden />
              <span className="truncate">New tag</span>
            </PrimarySweepButton>
            <TagsTableColumnSettings
              className="shrink-0"
              visibility={columnVisibility}
              onChange={setColumnVisibility}
            />
          </div>
        </div>

        {isError && (
          <p className="text-sm text-danger-700" role="alert">
            Could not load tags. Please try again.
          </p>
        )}

        <TagsTable
          tags={tags}
          columnVisibility={columnVisibility}
          onEdit={setEditingTag}
          onDelete={handleDeleteRequest}
          editingName={editingTag?.name ?? null}
          deletingName={deletingTag?.name ?? null}
          isLoading={listBusy}
          footer={
            showPaginationFooter ? (
              <TablePagination
                page={data?.page ?? 1}
                lastPage={data?.lastPage ?? 1}
                perPage={perPage}
                onPageChange={setPage}
                onPerPageChange={handlePerPageChange}
                disabled={listBusy}
                ariaLabel="Tags pagination"
              />
            ) : undefined
          }
        />
      </div>

      <CreateTagModal open={createOpen} onClose={() => setCreateOpen(false)} />

      <EditTagModal tag={editingTag} onClose={() => setEditingTag(null)} />

      <DeleteTagModal
        tag={deletingTag}
        onClose={() => setDeletingTag(null)}
        onConfirm={handleDeleteConfirm}
        isPending={deleteTag.isPending}
      />
    </AppPageBackdrop>
  )
}
