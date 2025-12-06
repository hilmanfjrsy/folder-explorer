import { db, files } from '@/db/index'
import { eq, and, isNull, isNotNull } from 'drizzle-orm'
import type { File, CreateFileDto, UpdateFileDto } from './file.interface'

export class FileRepository {
  async findAll(includeDeleted = false): Promise<File[]> {
    if (includeDeleted) {
      return db.select().from(files)
    }
    return db.select().from(files).where(isNull(files.deletedAt))
  }

  async findById(id: string, includeDeleted = false): Promise<File | null> {
    const conditions = [eq(files.id, id)]
    if (!includeDeleted) {
      conditions.push(isNull(files.deletedAt))
    }
    
    const result = await db
      .select()
      .from(files)
      .where(and(...conditions))
      .limit(1)
    
    return result[0] || null
  }

  async findByFolderId(folderId: string, includeDeleted = false): Promise<File[]> {
    const conditions = [eq(files.folderId, folderId)]
    if (!includeDeleted) {
      conditions.push(isNull(files.deletedAt))
    }
    return db.select().from(files).where(and(...conditions))
  }

  async findDeleted(): Promise<File[]> {
    return db.select().from(files).where(isNotNull(files.deletedAt))
  }

  async create(data: CreateFileDto): Promise<File> {
    const result = await db
      .insert(files)
      .values({
        name: data.name,
        extension: data.extension || null,
        type: data.type,
        size: data.size || null,
        folderId: data.folderId,
      })
      .returning()
    
    return result[0]
  }

  async update(id: string, data: UpdateFileDto): Promise<File | null> {
    const result = await db
      .update(files)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(files.id, id))
      .returning()
    
    return result[0] || null
  }

  async delete(id: string): Promise<boolean> {
    const result = await db
      .update(files)
      .set({
        deletedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(files.id, id))
      .returning()
    
    return result.length > 0
  }

  async restore(id: string): Promise<boolean> {
    const result = await db
      .update(files)
      .set({
        deletedAt: null,
        updatedAt: new Date(),
      })
      .where(eq(files.id, id))
      .returning()
    
    return result.length > 0
  }

  async hardDelete(id: string): Promise<boolean> {
    const result = await db
      .delete(files)
      .where(eq(files.id, id))
      .returning()
    
    return result.length > 0
  }

  async exists(id: string): Promise<boolean> {
    const file = await this.findById(id)
    return file !== null
  }
}

