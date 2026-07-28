export const DOCUMENT_TABLE_COLUMN_IDS = [
  'id',
  'name',
  'originalFilename',
  'storagePath',
  'size',
  'userId',
  'createdAt',
  'updatedAt',
  'tags',
] as const

export type DocumentTableColumnId = (typeof DOCUMENT_TABLE_COLUMN_IDS)[number]

export type DocumentTableColumnVisibility = Record<
  DocumentTableColumnId,
  boolean
>

export const DOCUMENT_TABLE_COLUMN_LABELS: Record<
  DocumentTableColumnId,
  string
> = {
  id: 'ID',
  name: 'Name',
  originalFilename: 'Original file',
  storagePath: 'Storage path',
  size: 'Size',
  userId: 'User',
  createdAt: 'Created',
  updatedAt: 'Updated',
  tags: 'Tags',
}

export const DEFAULT_DOCUMENT_TABLE_COLUMN_VISIBILITY: DocumentTableColumnVisibility =
  {
    id: true,
    name: true,
    originalFilename: true,
    storagePath: false,
    size: true,
    userId: true,
    createdAt: true,
    updatedAt: true,
    tags: true,
  }
