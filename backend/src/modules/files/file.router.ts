import { Elysia } from 'elysia'
import { FileService } from './file.service'
import type { CreateFileDto, UpdateFileDto } from './file.interface'

const fileService = new FileService()

export const fileRouter = new Elysia({ prefix: '/api/files' })
  // Upload file (save metadata from file upload) - used by frontend
  .post('/upload', async ({ request, set }) => {
    try {
      const formData = await request.formData()
      const files = formData.getAll('files') as File[]
      const folderId = formData.get('folderId') as string
      
      if (!files || files.length === 0) {
        set.status = 400
        return { message: 'No files provided' }
      }

      if (!folderId) {
        set.status = 400
        return { message: 'Folder ID is required' }
      }

      const createdFiles = await Promise.all(
        Array.from(files).map(async (file: File) => {
          // Extract extension from filename
          const lastDotIndex = file.name.lastIndexOf('.')
          const extension = lastDotIndex > 0 && lastDotIndex < file.name.length - 1
            ? file.name.substring(lastDotIndex + 1).toLowerCase()
            : null

          return fileService.createFile({
            name: file.name,
            extension,
            type: file.type || 'application/octet-stream',
            size: file.size,
            folderId,
          })
        })
      )

      return { files: createdFiles }
    } catch (err: any) {
      set.status = 400
      return { message: err.message }
    }
  })

  // Rename file (used by frontend)
  .patch('/:id/rename', async ({ params, body, set }) => {
    try {
      const { name } = body as { name: string }
      const file = await fileService.renameFile(params.id, name)
      if (!file) {
        set.status = 404
        return { message: 'File not found' }
      }
      return file
    } catch (err: any) {
      set.status = 400
      return { message: err.message }
    }
  })

  // Delete file (soft delete) (used by frontend)
  .delete('/:id', async ({ params, set }) => {
    try {
      const deleted = await fileService.deleteFile(params.id)
      if (!deleted) {
        set.status = 404
        return { message: 'File not found' }
      }
      return { message: 'File deleted successfully' }
    } catch (err: any) {
      set.status = 400
      return { message: err.message }
    }
  })

  // Restore file from trash (used by frontend)
  .post('/:id/restore', async ({ params, set }) => {
    try {
      const restored = await fileService.restoreFile(params.id)
      if (!restored) {
        set.status = 404
        return { message: 'File not found' }
      }
      return { message: 'File restored successfully' }
    } catch (err: any) {
      set.status = 400
      return { message: err.message }
    }
  })

  // Get trash items (deleted files) (used by frontend)
  .get('/trash', async () => {
    const files = await fileService.getDeletedFiles()
    return { files }
  })

  // Delete file forever (permanent delete) (used by frontend)
  .delete('/:id/forever', async ({ params, set }) => {
    try {
      const deleted = await fileService.deleteFileForever(params.id)
      if (!deleted) {
        set.status = 404
        return { message: 'File not found' }
      }
      return { message: 'File permanently deleted' }
    } catch (err: any) {
      set.status = 400
      return { message: err.message }
    }
  })

