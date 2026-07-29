import { TableColumnSettings } from '@/components/ui/TableColumnSettings'
import {
  TAG_TABLE_COLUMN_IDS,
  TAG_TABLE_COLUMN_LABELS,
  type TagTableColumnId,
  type TagTableColumnVisibility,
} from '@/features/tags/types'

type TagsTableColumnSettingsProps = {
  visibility: TagTableColumnVisibility
  onChange: (visibility: TagTableColumnVisibility) => void
  className?: string
}

const LOCKED_COLUMNS: TagTableColumnId[] = ['name']

export function TagsTableColumnSettings({
  visibility,
  onChange,
  className,
}: TagsTableColumnSettingsProps) {
  return (
    <TableColumnSettings
      className={className}
      columnIds={TAG_TABLE_COLUMN_IDS}
      labels={TAG_TABLE_COLUMN_LABELS}
      visibility={visibility}
      onChange={onChange}
      lockedColumns={LOCKED_COLUMNS}
      ariaLabel="Tag table column settings"
    />
  )
}
