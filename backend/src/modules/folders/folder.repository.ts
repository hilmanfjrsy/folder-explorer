import { db, folders } from '@/db/index'
import { eq, isNull, isNotNull, and } from 'drizzle-orm'
import type { Folder, CreateFolderDto, UpdateFolderDto } from './folder.interface'

export class FolderRepository {
  async findAll(includeDeleted = false): Promise<Folder[]> {
    if (includeDeleted) {
      return db.select().from(folders) as unknown as Promise<Folder[]>
    }
    return db.select().from(folders).where(isNull(folders.deletedAt)) as unknown as Promise<Folder[]>
  }

  async findById(id: string, includeDeleted = false): Promise<Folder | null> {
    const conditions = [eq(folders.id, id)]
    if (!includeDeleted) {
      conditions.push(isNull(folders.deletedAt))
    }
    
    const result = await db
      .select()
      .from(folders)
      .where(and(...conditions))
      .limit(1)
    
    return (result[0] as unknown as Folder) || null
  }

  async findByParentId(parentId: string | null, includeDeleted = false): Promise<Folder[]> {
    const conditions = includeDeleted ? [] : [isNull(folders.deletedAt)]
    
    if (parentId === null) {
      if (conditions.length > 0) {
        return db.select().from(folders).where(and(isNull(folders.parentId), ...conditions)) as unknown as Promise<Folder[]>
      }
      return db.select().from(folders).where(isNull(folders.parentId)) as unknown as Promise<Folder[]>
    }
    
    if (conditions.length > 0) {
      return db.select().from(folders).where(and(eq(folders.parentId, parentId), ...conditions)) as unknown as Promise<Folder[]>
    }
    return db.select().from(folders).where(eq(folders.parentId, parentId)) as unknown as Promise<Folder[]>
  }

  async findDeleted(): Promise<Folder[]> {
    return db.select().from(folders).where(isNotNull(folders.deletedAt)) as unknown as Promise<Folder[]>
  }

  async create(data: CreateFolderDto): Promise<Folder> {
    const result = await db
      .insert(folders)
      .values({
        name: data.name,
        parentId: data.parentId || null,
      })
      .returning()
    
    return result[0] as unknown as Folder
  }

  async update(id: string, data: UpdateFolderDto): Promise<Folder | null> {
    const result = await db
      .update(folders)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(folders.id, id))
      .returning()
    
    return (result[0] as Folder) || null
  }

  async delete(id: string): Promise<boolean> {
    const result = await db
      .update(folders)
      .set({
        deletedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(folders.id, id))
      .returning()
    
    return result.length > 0
  }

  async restore(id: string): Promise<boolean> {
    const result = await db
      .update(folders)
      .set({
        deletedAt: null,
        updatedAt: new Date(),
      })
      .where(eq(folders.id, id))
      .returning()
    
    return result.length > 0
  }

  async hardDelete(id: string): Promise<boolean> {
    const result = await db
      .delete(folders)
      .where(eq(folders.id, id))
      .returning()
    
    return result.length > 0
  }

  async exists(id: string): Promise<boolean> {
    const folder = await this.findById(id)
    return folder !== null
  }
}

