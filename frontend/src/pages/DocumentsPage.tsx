import { AppPageBackdrop } from '@/components/layout/AppPageBackdrop'
import { PageHeading } from '@/components/ui'

export function DocumentsPage() {
  return (
    <AppPageBackdrop>
      <PageHeading>Documents</PageHeading>
      <p className="mt-2 text-secondary-600">
        Document workspace will go here.
      </p>
    </AppPageBackdrop>
  )
}
