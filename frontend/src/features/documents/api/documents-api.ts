import {
  buildDocumentsListQueryParams,
  mapDocumentFromApi,
  mapDocumentsListFromApi,
  type ApiDocument,
  type ApiDocumentsPaginator,
} from '@/features/documents/api/document-mappers'
import type {
  CreateDocumentPayload,
  DocumentListItem,
  DocumentListParams,
  DocumentsListResponse,
  UpdateDocumentPayload,
} from '@/features/documents/types'
import { apiClient } from '@/lib/api-client'

export async function fetchDocuments(
  params: DocumentListParams,
): Promise<DocumentsListResponse> {
  const { data } = await apiClient.get<ApiDocumentsPaginator>('/documents', {
    params: buildDocumentsListQueryParams(params),
  })
  return mapDocumentsListFromApi(data)
}

export async function fetchDocument(id: number): Promise<DocumentListItem> {
  const { data } = await apiClient.get<ApiDocument>(`/documents/${id}`)
  return mapDocumentFromApi(data)
}

export async function createDocument(
  payload: CreateDocumentPayload,
): Promise<DocumentListItem> {
  const body = new FormData()
  body.append('name', payload.name)
  body.append('file', payload.file)
  for (const tag of payload.tags) {
    body.append('tags[]', tag)
  }

  const { data } = await apiClient.post<ApiDocument>('/documents', body, {
    transformRequest: [(formData, headers) => {
      if (headers && typeof headers === 'object') {
        delete (headers as Record<string, unknown>)['Content-Type']
      }
      return formData
    }],
  })
  return mapDocumentFromApi(data)
}

export async function updateDocument(
  id: number,
  payload: UpdateDocumentPayload,
): Promise<DocumentListItem> {
  const { data } = await apiClient.put<ApiDocument>(`/documents/${id}`, payload)
  return mapDocumentFromApi(data)
}

export async function deleteDocument(id: number): Promise<void> {
  await apiClient.delete(`/documents/${id}`)
}

export async function downloadDocument(document: DocumentListItem): Promise<void> {
  const response = await apiClient.get<Blob>(
    `/documents/${document.id}/download`,
    { responseType: 'blob' },
  )

  const disposition = response.headers['content-disposition']
  const filenameFromHeader =
    typeof disposition === 'string'
      ? /filename="?([^"]+)"?/i.exec(disposition)?.[1]
      : undefined
  const filename = filenameFromHeader ?? document.originalFilename

  const url = window.URL.createObjectURL(response.data)
  const link = window.document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  window.URL.revokeObjectURL(url)
}
