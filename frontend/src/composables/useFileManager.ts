import { ref, computed } from 'vue'
import { useQueryClient } from '@tanstack/vue-query'
import type { FolderItem } from '@/modules/FileExplorer/components/FolderTree.vue'
import { useFoldersQuery, useFilesQuery, useChildFoldersQuery, queryKeys } from '@/modules/FileExplorer/hooks/queries'

const selectedFolderId = ref<string | undefined>(undefined)

function findFolderById(folderId: string, folderList: FolderItem[]): FolderItem | null {
  for (const folder of folderList) {
    if (folder.id === folderId) {
      return folder
    }
    if (folder.children) {
      const found = findFolderById(folderId, folder.children)
      if (found) return found
    }
  }
  return null
}

function findFolderPath(folderId: string, folderList: FolderItem[], path: Array<{ id: string; name: string }> = []): Array<{ id: string; name: string }> | null {
  for (const folder of folderList) {
    const currentPath = [...path, { id: folder.id, name: folder.name }]
    
    if (folder.id === folderId) {
      return currentPath
    }
    
    if (folder.children) {
      const found = findFolderPath(folderId, folder.children, currentPath)
      if (found) return found
    }
  }
  return null
}

export function useFileManager() {
  const queryClient = useQueryClient()
  const { data: foldersData, isLoading: foldersLoading } = useFoldersQuery()
  const { data: filesData, isLoading: filesLoading } = useFilesQuery(selectedFolderId)
  const { data: childFoldersData, isLoading: childFoldersLoading } = useChildFoldersQuery(selectedFolderId)

  const folders = computed(() => foldersData.value || [])
  const currentFiles = computed(() => filesData.value || [])
  const currentChildFolders = computed(() => childFoldersData.value || [])

const selectedFolder = computed(() => {
  if (!selectedFolderId.value) return null
  return findFolderById(selectedFolderId.value, folders.value)
})

const breadcrumbPath = computed(() => {
  if (!selectedFolderId.value) return []
  return findFolderPath(selectedFolderId.value, folders.value) || []
})

function selectFolder(folderId: string | undefined) {
  selectedFolderId.value = folderId
  if (folderId) {
    queryClient.invalidateQueries({ queryKey: queryKeys.files(folderId) })
    queryClient.invalidateQueries({ queryKey: queryKeys.childFolders(folderId) })
  } else {
    queryClient.setQueryData(queryKeys.files(''), [])
    queryClient.setQueryData(queryKeys.childFolders(''), [])
  }
}

  return {
    folders,
    selectedFolderId,
    selectedFolder,
    breadcrumbPath,
    currentFiles,
    currentChildFolders,
    selectFolder,
    isLoading: computed(() => foldersLoading.value || filesLoading.value || childFoldersLoading.value),
  }
}
