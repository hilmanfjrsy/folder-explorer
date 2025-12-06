import { FolderRepository } from './folder.repository'
import type { Folder, CreateFolderDto, UpdateFolderDto, FolderTree } from './folder.interface'

export class FolderService {
  private repository: FolderRepository

  constructor() {
    this.repository = new FolderRepository()
  }

  async getAllFolders(): Promise<Folder[]> {
    return this.repository.findAll()
  }

  async getFolderById(id: string): Promise<Folder | null> {
    return this.repository.findById(id)
  }

  async getRootFolders(): Promise<Folder[]> {
    return this.repository.findByParentId(null)
  }

  async getDeletedFolders(): Promise<Folder[]> {
    return this.repository.findDeleted()
  }

  async getChildFolders(parentId: string): Promise<FolderTree[]> {
    const folders = await this.repository.findByParentId(parentId)
    return folders.map(folder => ({
      ...folder,
      type: 'folder' as const,
    }))
  }

  async buildFolderTree(parentId: string | null = null): Promise<FolderTree[]> {
    const folders = await this.repository.findByParentId(parentId)
    
    const tree: FolderTree[] = await Promise.all(
      folders.map(async (folder) => ({
        ...folder,
        type: 'folder' as const,
        children: await this.buildFolderTree(folder.id),
      }))
    )
    
    return tree
  }

  async createFolder(data: CreateFolderDto): Promise<Folder> {
    // Validate parent exists if provided
    if (data.parentId) {
      const parentExists = await this.repository.exists(data.parentId)
      if (!parentExists) {
        throw new Error('Parent folder does not exist')
      }
    }

    return this.repository.create(data)
  }

  async updateFolder(id: string, data: UpdateFolderDto): Promise<Folder | null> {
    const exists = await this.repository.exists(id)
    if (!exists) {
      throw new Error('Folder not found')
    }

    // Validate parent if being updated
    if (data.parentId !== undefined) {
      if (data.parentId === id) {
        throw new Error('Folder cannot be its own parent')
      }
      if (data.parentId !== null) {
        const parentExists = await this.repository.exists(data.parentId)
        if (!parentExists) {
          throw new Error('Parent folder does not exist')
        }
      }
    }

    return this.repository.update(id, data)
  }

  async deleteFolder(id: string): Promise<boolean> {
    const exists = await this.repository.exists(id)
    if (!exists) {
      throw new Error('Folder not found')
    }

    // Soft delete folder and all children recursively
    await this.softDeleteRecursive(id)

    return true
  }

  private async softDeleteRecursive(folderId: string): Promise<void> {
    // Soft delete the folder
    await this.repository.delete(folderId)

    // Soft delete all children
    const children = await this.repository.findByParentId(folderId, true)
    for (const child of children) {
      await this.softDeleteRecursive(child.id)
    }

    // Soft delete all files in this folder
    const { FileService } = await import('../files/file.service')
    const fileService = new FileService()
    const folderFiles = await fileService.getFilesByFolderId(folderId, true)
    for (const file of folderFiles) {
      await fileService.deleteFile(file.id)
    }
  }

  async restoreFolder(id: string): Promise<boolean> {
    const folder = await this.repository.findById(id, true)
    if (!folder) {
      throw new Error('Folder not found')
    }

    if (!folder.deletedAt) {
      throw new Error('Folder is not deleted')
    }

    return this.repository.restore(id)
  }

  async deleteFolderForever(id: string): Promise<boolean> {
    const folder = await this.repository.findById(id, true)
    if (!folder) {
      throw new Error('Folder not found')
    }

    if (!folder.deletedAt) {
      throw new Error('Folder is not in trash')
    }

    return this.repository.hardDelete(id)
  }

  async renameFolder(id: string, newName: string): Promise<Folder | null> {
    if (!newName || !newName.trim()) {
      throw new Error('Folder name cannot be empty')
    }

    return this.updateFolder(id, { name: newName.trim() })
  }
}

