import type { FolderItem } from '../components/FolderTree.vue'
import type { FileItem } from '../components/FileList.vue'

const API_BASE_URL = '/api'

export interface ApiResponse<T> {
  data: T
}

export interface FoldersResponse {
  folders: FolderItem[]
}

export interface FilesResponse {
  files: FileItem[]
}

export interface ChildFoldersResponse {
  folders: FolderItem[]
}

export async function fetchFolders(): Promise<FoldersResponse> {
  const response = await fetch(`${API_BASE_URL}/folders`)
  if (!response.ok) {
    throw new Error('Failed to fetch folders')
  }
  return response.json()
}

export async function fetchFiles(folderId: string): Promise<FilesResponse> {
  const response = await fetch(`${API_BASE_URL}/folders/${folderId}/files`)
  if (!response.ok) {
    throw new Error('Failed to fetch files')
  }
  return response.json()
}

export async function fetchChildFolders(folderId: string): Promise<ChildFoldersResponse> {
  const response = await fetch(`${API_BASE_URL}/folders/${folderId}/children`)
  if (!response.ok) {
    throw new Error('Failed to fetch child folders')
  }
  return response.json()
}

export async function createFolder(name: string, parentId?: string | null): Promise<FolderItem> {
  const response = await fetch(`${API_BASE_URL}/folders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name, parentId: parentId || null }),
  })
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to create folder')
  }
  return response.json()
}

export async function uploadFiles(files: File[], folderId: string): Promise<FilesResponse> {
  const formData = new FormData()
  files.forEach((file) => {
    formData.append('files', file)
  })
  formData.append('folderId', folderId)

  const response = await fetch(`${API_BASE_URL}/files/upload`, {
    method: 'POST',
    body: formData,
  })
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to upload files')
  }
  return response.json()
}

export async function renameFolder(folderId: string, newName: string): Promise<FolderItem> {
  const response = await fetch(`${API_BASE_URL}/folders/${folderId}/rename`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name: newName }),
  })
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to rename folder')
  }
  return response.json()
}

export async function deleteFolder(folderId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/folders/${folderId}`, {
    method: 'DELETE',
  })
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to delete folder')
  }
}

export async function renameFile(fileId: string, newName: string): Promise<FileItem> {
  const response = await fetch(`${API_BASE_URL}/files/${fileId}/rename`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name: newName }),
  })
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to rename file')
  }
  return response.json()
}

export async function deleteFile(fileId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/files/${fileId}`, {
    method: 'DELETE',
  })
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to delete file')
  }
}

export async function restoreFolder(folderId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/folders/${folderId}/restore`, {
    method: 'POST',
  })
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to restore folder')
  }
}

export async function restoreFile(fileId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/files/${fileId}/restore`, {
    method: 'POST',
  })
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to restore file')
  }
}

export async function fetchTrash(): Promise<{ folders: FolderItem[]; files: FileItem[] }> {
  const [foldersResponse, filesResponse] = await Promise.all([
    fetch(`${API_BASE_URL}/folders/trash`),
    fetch(`${API_BASE_URL}/files/trash`),
  ])

  if (!foldersResponse.ok || !filesResponse.ok) {
    throw new Error('Failed to fetch trash')
  }

  const foldersData = await foldersResponse.json()
  const filesData = await filesResponse.json()

  return {
    folders: foldersData.folders || [],
    files: filesData.files || [],
  }
}

export async function deleteFolderForever(folderId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/folders/${folderId}/forever`, {
    method: 'DELETE',
  })
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to delete folder forever')
  }
}

export async function deleteFileForever(fileId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/files/${fileId}/forever`, {
    method: 'DELETE',
  })
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to delete file forever')
  }
}

