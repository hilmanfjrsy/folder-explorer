export interface File {
  id: string
  name: string
  extension: string | null
  type: string
  size: number | null
  folderId: string
  deletedAt: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface CreateFileDto {
  name: string
  extension?: string | null
  type: string
  size?: number
  folderId: string
}

export interface UpdateFileDto {
  name?: string
  type?: string
  size?: number
  folderId?: string
}

