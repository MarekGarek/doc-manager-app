import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  createDocument,
  deleteDocument,
  downloadDocument,
  fetchDocuments,
  updateDocument,
} from '@/features/documents/api/documents-api'
import { documentKeys } from '@/features/documents/api/query-keys'
import type {
  CreateDocumentPayload,
  DocumentListItem,
  DocumentListParams,
  UpdateDocumentPayload,
} from '@/features/documents/types'
import { getApiErrorMessage } from '@/lib/api-error'

function useDocumentsList(params: DocumentListParams, enabled = true) {
  return useQuery({
    queryKey: documentKeys.list(params),
    queryFn: () => fetchDocuments(params),
    placeholderData: (previous) => previous,
    enabled,
  })
}

function useCreateDocument() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateDocumentPayload) => createDocument(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: documentKeys.lists() })
      toast.success('Document created')
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Could not create document'))
    },
  })
}

type UpdateDocumentVariables = {
  id: number
  payload: UpdateDocumentPayload
}

function useUpdateDocument() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: UpdateDocumentVariables) =>
      updateDocument(id, payload),
    onSuccess: (document) => {
      queryClient.invalidateQueries({ queryKey: documentKeys.lists() })
      queryClient.setQueryData(documentKeys.detail(document.id), document)
      toast.success('Document updated')
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Could not update document'))
    },
  })
}

function useDeleteDocument() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => deleteDocument(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: documentKeys.lists() })
      toast.success('Document deleted')
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Could not delete document'))
    },
  })
}

function useDownloadDocument() {
  return useMutation({
    mutationFn: (document: DocumentListItem) => downloadDocument(document),
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Could not download document'))
    },
  })
}

export {
  useCreateDocument,
  useDeleteDocument,
  useDownloadDocument,
  useDocumentsList,
  useUpdateDocument,
}
