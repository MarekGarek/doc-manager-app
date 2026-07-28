import { AppPageBackdrop } from '@/components/layout/AppPageBackdrop'
import { PageHeading } from '@/components/ui'

export function UsersPage() {
  return (
    <AppPageBackdrop>
      <PageHeading>Users</PageHeading>
      <p className="mt-2 text-secondary-600">
        User management will go here. <br /> <br></br>
        UserLogin, isSignedIn, fileCount, fileSize, ....
      </p>
    </AppPageBackdrop>
  )
}
