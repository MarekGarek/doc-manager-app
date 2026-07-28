export type DocumentTag = {
  id: number
  name: string
}

export type DocumentListItem = {
  id: number
  userId: number
  name: string
  storagePath: string
  originalFilename: string
  size: number
  createdAt: string
  updatedAt: string
  tags: DocumentTag[]
}

/** Legacy placeholder — prefer DocumentListItem for the documents table. */
export type Document = {
  id: string
  name: string
  createdAt: string
  updatedAt: string
}
