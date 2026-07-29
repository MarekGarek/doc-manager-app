import {
  DOCUMENT_TABLE_COLUMN_IDS,
  DOCUMENT_TABLE_COLUMN_LABELS,
  type DocumentTableColumnId,
  type DocumentTableColumnVisibility,
} from '@/features/documents/document-table-columns'
import { TableColumnSettings } from '@/components/ui/TableColumnSettings'

type DocumentsTableColumnSettingsProps = {
  visibility: DocumentTableColumnVisibility
  onChange: (visibility: DocumentTableColumnVisibility) => void
  className?: string
}

const LOCKED_COLUMNS: DocumentTableColumnId[] = ['name']

export function DocumentsTableColumnSettings({
  visibility,
  onChange,
  className,
}: DocumentsTableColumnSettingsProps) {
  return (
    <TableColumnSettings
      className={className}
      columnIds={DOCUMENT_TABLE_COLUMN_IDS}
      labels={DOCUMENT_TABLE_COLUMN_LABELS}
      visibility={visibility}
      onChange={onChange}
      lockedColumns={LOCKED_COLUMNS}
      ariaLabel="Document table column settings"
    />
  )
}
