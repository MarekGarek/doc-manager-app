import { useState } from 'react'
import { Plus } from 'lucide-react'
import { AppPageBackdrop } from '@/components/layout/AppPageBackdrop'
import { PageHeading, PrimarySweepButton } from '@/components/ui'
import { CreateDocumentModal } from '@/features/documents/components/CreateDocumentModal'
import { DocumentsPagination } from '@/features/documents/components/DocumentsPagination'
import { DocumentsTable } from '@/features/documents/components/DocumentsTable'
import { DocumentsTableColumnSettings } from '@/features/documents/components/DocumentsTableColumnSettings'
import { DEFAULT_DOCUMENT_TABLE_COLUMN_VISIBILITY } from '@/features/documents/document-table-columns'
import { mockDocuments } from '@/features/documents/mock-documents'

export function DocumentsPage() {
  const [createOpen, setCreateOpen] = useState(false)
  const [columnVisibility, setColumnVisibility] = useState(
    DEFAULT_DOCUMENT_TABLE_COLUMN_VISIBILITY,
  )

  return (
    <AppPageBackdrop>
      <div className="mx-auto flex w-full min-w-0 max-w-[90rem] flex-1 flex-col gap-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <PageHeading className="min-w-0 flex-1">Documents</PageHeading>
          <div className="relative z-10 flex w-full min-w-0 items-center gap-2 sm:w-auto sm:shrink-0">
            <PrimarySweepButton
              type="button"
              className="min-w-0 flex-1 sm:flex-none sm:w-auto"
              onClick={() => setCreateOpen(true)}
            >
              <Plus className="size-4 shrink-0" aria-hidden />
              <span className="truncate">New document</span>
            </PrimarySweepButton>
            <DocumentsTableColumnSettings
              className="shrink-0"
              visibility={columnVisibility}
              onChange={setColumnVisibility}
            />
          </div>
        </div>

        <DocumentsTable
          documents={mockDocuments}
          columnVisibility={columnVisibility}
        />

        <DocumentsPagination />
      </div>

      <CreateDocumentModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
    </AppPageBackdrop>
  )
}
