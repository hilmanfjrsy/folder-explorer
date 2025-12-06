export interface Folder {
  id: string
  name: string
  parentId: string | null
  deletedAt: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface CreateFolderDto {
  name: string
  parentId?: string | null
}

export interface UpdateFolderDto {
  name?: string
  parentId?: string | null
}

export interface FolderTree extends Folder {
  type?: 'folder'
  children?: FolderTree[]
}

