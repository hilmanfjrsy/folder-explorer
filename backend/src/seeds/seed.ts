import { db } from '../config/database'
import { folders, files } from '../db/schema'

async function seed() {
  console.log('🌱 Seeding database...')

  try {
    // Clear existing data
    await db.delete(files)
    await db.delete(folders)

    // Insert folders (UUIDs will be auto-generated)
    const rootFolders = await db.insert(folders).values([
      { name: 'Documents', parentId: null },
      { name: 'Images', parentId: null },
      { name: 'Downloads', parentId: null },
      { name: 'Videos', parentId: null },
    ]).returning()

    const docId = rootFolders[0].id
    const imgId = rootFolders[1].id
    const downId = rootFolders[2].id
    const vidId = rootFolders[3].id

    // Insert nested folders
    const nestedFolders = await db.insert(folders).values([
      { name: 'Projects', parentId: docId },
      { name: 'Reports', parentId: docId },
      { name: 'Photos', parentId: imgId },
      { name: 'Screenshots', parentId: imgId },
    ]).returning()

    const projId = nestedFolders[0].id

    const deepFolders = await db.insert(folders).values([
      { name: 'Web Development', parentId: projId },
      { name: 'Mobile Apps', parentId: projId },
    ]).returning()

    const webDevId = deepFolders[0].id
    const mobileId = deepFolders[1].id
    const reportsId = nestedFolders[1].id
    const photosId = nestedFolders[2].id
    const screenshotsId = nestedFolders[3].id

    // Helper function to extract extension and name
    function extractFileParts(filename: string): { name: string; extension: string | null } {
      const lastDotIndex = filename.lastIndexOf('.')
      if (lastDotIndex > 0 && lastDotIndex < filename.length - 1) {
        return {
          name: filename.substring(0, lastDotIndex),
          extension: filename.substring(lastDotIndex + 1).toLowerCase(),
        }
      }
      return { name: filename, extension: null }
    }

    // Insert files (UUIDs will be auto-generated)
    const fileData = [
      // Documents folder
      { name: 'project-plan.pdf', type: 'application/pdf', size: 2456789, folderId: docId },
      { name: 'meeting-notes.docx', type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', size: 123456, folderId: docId },
      // Projects folder
      { name: 'readme.md', type: 'text/markdown', size: 4567, folderId: projId },
      { name: 'package.json', type: 'application/json', size: 1234, folderId: projId },
      // Web Development folder
      { name: 'index.html', type: 'text/html', size: 2345, folderId: webDevId },
      { name: 'styles.css', type: 'text/css', size: 5678, folderId: webDevId },
      { name: 'app.js', type: 'application/javascript', size: 8901, folderId: webDevId },
      // Mobile Apps folder
      { name: 'app.tsx', type: 'application/typescript', size: 3456, folderId: mobileId },
      { name: 'config.json', type: 'application/json', size: 789, folderId: mobileId },
      // Reports folder
      { name: 'monthly-report.pdf', type: 'application/pdf', size: 3456789, folderId: reportsId },
      { name: 'annual-summary.pdf', type: 'application/pdf', size: 4567890, folderId: reportsId },
      // Images folder
      { name: 'nature.jpg', type: 'image/jpeg', size: 2345678, folderId: imgId },
      { name: 'cityscape.png', type: 'image/png', size: 3456789, folderId: imgId },
      // Photos folder
      { name: 'vacation-2024.jpg', type: 'image/jpeg', size: 4567890, folderId: photosId },
      { name: 'family-photo.jpg', type: 'image/jpeg', size: 3456789, folderId: photosId },
      { name: 'sunset.png', type: 'image/png', size: 2345678, folderId: photosId },
      // Screenshots folder
      { name: 'screenshot-1.png', type: 'image/png', size: 1234567, folderId: screenshotsId },
      { name: 'screenshot-2.png', type: 'image/png', size: 2345678, folderId: screenshotsId },
      // Downloads folder
      { name: 'document.pdf', type: 'application/pdf', size: 1234567, folderId: downId },
      { name: 'image.jpg', type: 'image/jpeg', size: 2345678, folderId: downId },
      // Videos folder
      { name: 'tutorial.mp4', type: 'video/mp4', size: 123456789, folderId: vidId },
      { name: 'presentation.mp4', type: 'video/mp4', size: 234567890, folderId: vidId },
    ]

    // Transform file data to extract extensions
    const filesToInsert = fileData.map(file => {
      const { name, extension } = extractFileParts(file.name)
      return {
        name,
        extension,
        type: file.type,
        size: file.size,
        folderId: file.folderId,
      }
    })

    await db.insert(files).values(filesToInsert)

    console.log('✅ Database seeded successfully!')
  } catch (error) {
    console.error('❌ Error seeding database:', error)
    throw error
  }
}

seed()
  .catch((error) => {
    console.error('❌ Error seeding database:', error)
    process.exit(1)
  })
  .finally(() => {
    process.exit(0)
  })

