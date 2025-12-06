import { Elysia } from 'elysia'
import { FolderService } from './folder.service'
import type { CreateFolderDto, UpdateFolderDto } from './folder.interface'

const folderService = new FolderService()

export const folderRouter = new Elysia({ prefix: '/api/folders' })
  // Get all folders as tree (used by frontend)
  .get('/', async () => {
    const folders = await folderService.buildFolderTree()
    return { folders }
  })

  // Get child folders (used by frontend)
  .get('/:id/children', async ({ params }) => {
    const folders = await folderService.getChildFolders(params.id)
    return { folders }
  })

  // Get files in folder (used by frontend)
  .get('/:id/files', async ({ params, set }) => {
    try {
      const { FileService } = await import('../files/file.service')
      const fileService = new FileService()
      const files = await fileService.getFilesByFolderId(params.id)
      return { files }
    } catch (err: any) {
      set.status = 404
      return { message: err.message }
    }
  })

  // Create folder (used by frontend)
  .post('/', async ({ body, set }) => {
    try {
      const folder = await folderService.createFolder(body as CreateFolderDto)
      return folder
    } catch (err: any) {
      set.status = 400
      return { message: err.message }
    }
  })

  // Rename folder (used by frontend)
  .patch('/:id/rename', async ({ params, body, set }) => {
    try {
      const { name } = body as { name: string }
      const folder = await folderService.renameFolder(params.id, name)
      if (!folder) {
        set.status = 404
        return { message: 'Folder not found' }
      }
      return folder
    } catch (err: any) {
      set.status = 400
      return { message: err.message }
    }
  })

  // Delete folder (soft delete) (used by frontend)
  .delete('/:id', async ({ params, set }) => {
    try {
      const deleted = await folderService.deleteFolder(params.id)
      if (!deleted) {
        set.status = 404
        return { message: 'Folder not found' }
      }
      return { message: 'Folder deleted successfully' }
    } catch (err: any) {
      set.status = 400
      return { message: err.message }
    }
  })

  // Restore folder from trash (used by frontend)
  .post('/:id/restore', async ({ params, set }) => {
    try {
      const restored = await folderService.restoreFolder(params.id)
      if (!restored) {
        set.status = 404
        return { message: 'Folder not found' }
      }
      return { message: 'Folder restored successfully' }
    } catch (err: any) {
      set.status = 400
      return { message: err.message }
    }
  })

  // Get trash items (deleted folders) (used by frontend)
  .get('/trash', async () => {
    const folders = await folderService.getDeletedFolders()
    return { folders }
  })

  // Delete folder forever (permanent delete) (used by frontend)
  .delete('/:id/forever', async ({ params, set }) => {
    try {
      const deleted = await folderService.deleteFolderForever(params.id)
      if (!deleted) {
        set.status = 404
        return { message: 'Folder not found' }
      }
      return { message: 'Folder permanently deleted' }
    } catch (err: any) {
      set.status = 400
      return { message: err.message }
    }
  })

