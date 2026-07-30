import type { ReactNode } from 'react'
import { Check, X } from 'lucide-react'
import { DataTable } from '@/components/ui/DataTable'
import { TableColumnHeader } from '@/components/ui/TableColumnHeader'
import {
  tableBodyRowClass,
  tableBodyRowSelectedClass,
  tableTdClass,
  tableHeaderRowClass,
} from '@/components/ui/table-styles'
import { useTableRowSelection } from '@/components/ui/use-table-row-selection'
import { formatBytes } from '@/features/documents/utils/format-bytes'
import type {
  UserListItem,
  UserSortDirection,
  UserSortField,
  UsersColumnFilters,
} from '@/features/users/types'
import { cn } from '@/lib/utils'
import { TableHeaderActionsCell } from '@/components/ui/TableHeaderActionsCell'
import { hasActiveTableFilters } from '@/lib/column-filter-utils'

type UsersTableProps = {
  users: UserListItem[]
  sort: UserSortField | null
  direction: UserSortDirection
  columnFilters: UsersColumnFilters
  onColumnSearchApply: (column: 'login', value: string) => void
  onSortClick: (field: UserSortField) => void
  onResetFilters?: () => void
  isLoading?: boolean
  isRefreshing?: boolean
  footer?: ReactNode
}

function userRowKey(user: UserListItem): number {
  return user.id
}

function SignedInBadge({ signedIn }: { signedIn: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
        signedIn
          ? 'bg-primary-100 text-primary-800'
          : 'bg-secondary-100 text-secondary-700',
      )}
    >
      {signedIn ? (
        <Check className="size-3.5" aria-hidden />
      ) : (
        <X className="size-3.5" aria-hidden />
      )}
      {signedIn ? 'Yes' : 'No'}
    </span>
  )
}

export function UsersTable({
  users,
  sort,
  direction,
  columnFilters,
  onColumnSearchApply,
  onSortClick,
  onResetFilters,
  isLoading = false,
  isRefreshing = false,
  footer,
}: UsersTableProps) {
  const { isSelected, handleRowClick } = useTableRowSelection(userRowKey)
  const showResetFilters = hasActiveTableFilters({
    columns: columnFilters,
    sort,
  })

  return (
    <DataTable
      minWidthClass="min-w-[36rem]"
      isEmpty={users.length === 0}
      isLoading={isLoading}
      isRefreshing={isRefreshing}
      emptyMessage="No users found."
      loadingMessage="Loading users…"
      footer={footer}
    >
      <thead>
        <tr className={tableHeaderRowClass}>
          <TableColumnHeader
            columnKey="login"
            label="Login"
            searchable
            sortable
            appliedSearch={columnFilters.login?.search ?? ''}
            onSearchApply={(value) => onColumnSearchApply('login', value)}
            sortState={sort === 'login' ? direction : 'none'}
            onSortClick={() => onSortClick('login')}
            searchPlaceholder="Filter login…"
          />
          <TableColumnHeader
            columnKey="isSignedIn"
            label="Signed in"
            sortable
            sortState={sort === 'isSignedIn' ? direction : 'none'}
            onSortClick={() => onSortClick('isSignedIn')}
          />
          <TableColumnHeader
            columnKey="fileCount"
            label="Files"
            align="right"
            sortable
            sortState={sort === 'fileCount' ? direction : 'none'}
            onSortClick={() => onSortClick('fileCount')}
          />
          <TableColumnHeader
            columnKey="fileSize"
            label="Total size"
            align="right"
            sortable
            sortState={sort === 'fileSize' ? direction : 'none'}
            onSortClick={() => onSortClick('fileSize')}
          />
          {showResetFilters && (
            <TableHeaderActionsCell
              label={null}
              showResetFilters
              onResetFilters={onResetFilters}
            />
          )}
        </tr>
      </thead>
      <tbody>
        {users.map((user) => (
          <tr
            key={user.id}
            onClick={() => handleRowClick(user)}
            className={cn(
              tableBodyRowClass,
              isSelected(user) && tableBodyRowSelectedClass,
            )}
          >
            <td
              className={cn(
                tableTdClass,
                'max-w-[14rem] truncate font-medium text-secondary-900 sm:max-w-none',
              )}
            >
              {user.login}
            </td>
            <td className={tableTdClass}>
              <SignedInBadge signedIn={user.isSignedIn} />
            </td>
            <td className={cn(tableTdClass, 'text-right tabular-nums')}>
              {user.fileCount}
            </td>
            <td className={cn(tableTdClass, 'text-right tabular-nums')}>
              {formatBytes(user.fileSize)}
            </td>
            {showResetFilters && <td className="w-px p-0" aria-hidden />}
          </tr>
        ))}
      </tbody>
    </DataTable>
  )
}
