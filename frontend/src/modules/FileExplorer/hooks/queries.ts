import { computed, unref, type Ref } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { fetchFolders, fetchFiles, fetchChildFolders, createFolder, uploadFiles, renameFolder, deleteFolder, renameFile, deleteFile, restoreFolder, restoreFile, fetchTrash, deleteFolderForever, deleteFileForever } from '../api/api'

export const queryKeys = {
  folders: ['folders'] as const,
  files: (folderId: string) => ['files', folderId] as const,
  childFolders: (folderId: string) => ['childFolders', folderId] as const,
}

export function useFoldersQuery() {
  return useQuery({
    queryKey: queryKeys.folders,
    queryFn: async () => {
      const response = await fetchFolders()
      return response.folders
    },
  })
}

export function useFilesQuery(folderId: string | undefined | Ref<string | undefined>) {
  const folderIdValue = computed(() => unref(folderId))
  
  return useQuery({
    queryKey: computed(() => queryKeys.files(folderIdValue.value || '')),
    queryFn: async () => {
      const id = folderIdValue.value
      if (!id) return []
      const response = await fetchFiles(id)
      return response.files
    },
    enabled: computed(() => !!folderIdValue.value),
  })
}

export function useChildFoldersQuery(folderId: string | undefined | Ref<string | undefined>) {
  const folderIdValue = computed(() => unref(folderId))
  
  return useQuery({
    queryKey: computed(() => queryKeys.childFolders(folderIdValue.value || '')),
    queryFn: async () => {
      const id = folderIdValue.value
      if (!id) return []
      const response = await fetchChildFolders(id)
      return response.folders
    },
    enabled: computed(() => !!folderIdValue.value),
  })
}

export function useCreateFolderMutation() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ name, parentId }: { name: string; parentId?: string | null }) =>
      createFolder(name, parentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.folders })
    },
  })
}

export function useUploadFilesMutation() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ files, folderId }: { files: File[]; folderId: string }) =>
      uploadFiles(files, folderId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.files(variables.folderId) })
      queryClient.invalidateQueries({ queryKey: queryKeys.folders })
    },
  })
}

export function useRenameFolderMutation() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ folderId, newName }: { folderId: string; newName: string }) =>
      renameFolder(folderId, newName),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.folders })
    },
  })
}

export function useDeleteFolderMutation() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (folderId: string) => deleteFolder(folderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.folders })
      queryClient.invalidateQueries({ queryKey: ['trash'] })
    },
  })
}

export function useRenameFileMutation() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ fileId, newName }: { fileId: string; newName: string }) =>
      renameFile(fileId, newName),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.files(variables.fileId) })
    },
  })
}

export function useDeleteFileMutation() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (fileId: string) => deleteFile(fileId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.folders })
      queryClient.invalidateQueries({ queryKey: ['trash'] })
    },
  })
}

export function useRestoreFolderMutation() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (folderId: string) => restoreFolder(folderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.folders })
      queryClient.invalidateQueries({ queryKey: ['trash'] })
    },
  })
}

export function useRestoreFileMutation() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (fileId: string) => restoreFile(fileId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.folders })
      queryClient.invalidateQueries({ queryKey: ['trash'] })
    },
  })
}

export function useTrashQuery() {
  return useQuery({
    queryKey: ['trash'],
    queryFn: fetchTrash,
  })
}

export function useDeleteFolderForeverMutation() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (folderId: string) => deleteFolderForever(folderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trash'] })
    },
  })
}

export function useDeleteFileForeverMutation() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (fileId: string) => deleteFileForever(fileId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trash'] })
    },
  })
}

