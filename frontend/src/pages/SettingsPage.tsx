import { AppPageBackdrop } from '@/components/layout/AppPageBackdrop'
import { PageHeading } from '@/components/ui'

export function SettingsPage() {
  return (
    <AppPageBackdrop>
      <PageHeading>System settings</PageHeading>
      <p className="mt-2 text-secondary-600">
        Configuration options will go here.
      </p>
    </AppPageBackdrop>
  )
}
