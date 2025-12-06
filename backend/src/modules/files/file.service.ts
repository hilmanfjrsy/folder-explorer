import { FileRepository } from './file.repository'
import { FolderRepository } from '../folders/folder.repository'
import type { File, CreateFileDto, UpdateFileDto } from './file.interface'

export class FileService {
  private repository: FileRepository
  private folderRepository: FolderRepository

  constructor() {
    this.repository = new FileRepository()
    this.folderRepository = new FolderRepository()
  }

  async getAllFiles(): Promise<File[]> {
    return this.repository.findAll()
  }

  async getDeletedFiles(): Promise<File[]> {
    return this.repository.findDeleted()
  }

  async getFileById(id: string): Promise<File | null> {
    return this.repository.findById(id)
  }

  async getFilesByFolderId(folderId: string, includeDeleted = false): Promise<File[]> {
    // Validate folder exists (only if not including deleted)
    if (!includeDeleted) {
      const folderExists = await this.folderRepository.exists(folderId)
      if (!folderExists) {
        throw new Error('Folder not found')
      }
    }

    return this.repository.findByFolderId(folderId, includeDeleted)
  }

  async createFile(data: CreateFileDto): Promise<File> {
    // Validate folder exists
    const folderExists = await this.folderRepository.exists(data.folderId)
    if (!folderExists) {
      throw new Error('Folder not found')
    }

    return this.repository.create(data)
  }

  async updateFile(id: string, data: UpdateFileDto): Promise<File | null> {
    const exists = await this.repository.exists(id)
    if (!exists) {
      throw new Error('File not found')
    }

    // Validate folder if being updated
    if (data.folderId) {
      const folderExists = await this.folderRepository.exists(data.folderId)
      if (!folderExists) {
        throw new Error('Folder not found')
      }
    }

    return this.repository.update(id, data)
  }

  async deleteFile(id: string): Promise<boolean> {
    const exists = await this.repository.exists(id)
    if (!exists) {
      throw new Error('File not found')
    }

    return this.repository.delete(id)
  }

  async restoreFile(id: string): Promise<boolean> {
    const file = await this.repository.findById(id, true)
    if (!file) {
      throw new Error('File not found')
    }

    if (!file.deletedAt) {
      throw new Error('File is not deleted')
    }

    return this.repository.restore(id)
  }

  async deleteFileForever(id: string): Promise<boolean> {
    const file = await this.repository.findById(id, true)
    if (!file) {
      throw new Error('File not found')
    }

    if (!file.deletedAt) {
      throw new Error('File is not in trash')
    }

    return this.repository.hardDelete(id)
  }

  async renameFile(id: string, newName: string): Promise<File | null> {
    if (!newName || !newName.trim()) {
      throw new Error('File name cannot be empty')
    }

    // Get the current file to preserve extension
    const currentFile = await this.repository.findById(id)
    if (!currentFile) {
      throw new Error('File not found')
    }

    // If the file has an extension, preserve it
    let finalName = newName.trim()
    if (currentFile.extension) {
      // Remove any extension from the new name if user accidentally included it
      const nameWithoutExt = finalName.replace(new RegExp(`\\.${currentFile.extension}$`, 'i'), '')
      finalName = `${nameWithoutExt}.${currentFile.extension}`
    }

    return this.updateFile(id, { name: finalName })
  }
}

