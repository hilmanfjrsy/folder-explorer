<script setup lang="ts">
import { ref, computed } from 'vue'
import { FileText, Image, File, FileType, Folder, MoreVertical, Trash2, Edit2 } from "lucide-vue-next"
import FileListToolbar, { type ViewMode, type SortOption } from './FileListToolbar.vue'
import FileDetailPanel from './FileDetailPanel.vue'
import UploadProgressPanel from './UploadProgressPanel.vue'
import CreateFolderDialog from './CreateFolderDialog.vue'
import RenameDialog from './RenameDialog.vue'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { useCreateFolderMutation, useUploadFilesMutation, useRenameFolderMutation, useDeleteFolderMutation, useRenameFileMutation, useDeleteFileMutation } from '../hooks/queries'
import { useFileManager } from '@/composables/useFileManager'
import type { FolderItem } from './FolderTree.vue'

export interface FileItem {
  id: string
  name: string
  extension?: string | null
  type: string
  size?: number | null
  createdAt?: string
  updatedAt?: string
  modified?: string
}

function getDisplayName(item: FileItem | FolderItem): string {
  if ('type' in item && item.type === 'folder') {
    return item.name
  }
  const fileItem = item as FileItem
  if (fileItem.extension) {
    return `${fileItem.name}.${fileItem.extension}`
  }
  return fileItem.name
}

export interface UploadProgress {
  id: string
  fileName: string
  progress: number
  status: 'uploading' | 'completed' | 'error'
  fileSize?: number
  speed?: number
}

const props = defineProps<{
  files: FileItem[]
  folders?: FolderItem[]
  folderName?: string
  breadcrumbPath?: Array<{ id: string; name: string }>
}>()

const emit = defineEmits<{
  'folder-clicked': [folderId: string]
  'file-clicked': [file: FileItem]
  'folder-selected': [folder: FolderItem]
  'refresh': []
}>()

const { selectedFolderId } = useFileManager()
const createFolderMutation = useCreateFolderMutation()
const uploadFilesMutation = useUploadFilesMutation()
const renameFolderMutation = useRenameFolderMutation()
const deleteFolderMutation = useDeleteFolderMutation()
const renameFileMutation = useRenameFileMutation()
const deleteFileMutation = useDeleteFileMutation()

const viewMode = ref<ViewMode>('grid')
const sortBy = ref<SortOption>('name')
const selectedItem = ref<FileItem | FolderItem | null>(null)
const showDetailPanel = ref(false)
const uploadProgress = ref<UploadProgress[]>([])
const showCreateFolderDialog = ref(false)
const showRenameDialog = ref(false)
const itemToRename = ref<FileItem | FolderItem | null>(null)
const showDeleteAlert = ref(false)
const itemToDelete = ref<FileItem | FolderItem | null>(null)
const showNoFolderAlert = ref(false)

const allItems = computed(() => {
  const items: Array<FileItem | FolderItem> = []
  if (props.folders) {
    items.push(...props.folders)
  }
  items.push(...props.files)
  return items
})

const sortedItems = computed(() => {
  const items = [...allItems.value]
  
  if (sortBy.value === 'name') {
    return items.sort((a, b) => a.name.localeCompare(b.name))
  }
  
  if (sortBy.value === 'size') {
    return items.sort((a, b) => {
      const aSize = 'size' in a ? (a.size || 0) : 0
      const bSize = 'size' in b ? (b.size || 0) : 0
      return bSize - aSize
    })
  }
  
  if (sortBy.value === 'date') {
    return items.sort((a, b) => {
      const aItem = a as any
      const bItem = b as any
      const aDate = aItem.modified || aItem.updatedAt || aItem.createdAt || ''
      const bDate = bItem.modified || bItem.updatedAt || bItem.createdAt || ''
      return bDate.localeCompare(aDate)
    })
  }
  
  if (sortBy.value === 'type') {
    return items.sort((a, b) => {
      if ('type' in a && a.type === 'folder' && 'type' in b && b.type === 'folder') return 0
      if ('type' in a && a.type === 'folder') return -1
      if ('type' in b && b.type === 'folder') return 1
      const aType = 'type' in a ? a.type : ''
      const bType = 'type' in b ? b.type : ''
      return aType.localeCompare(bType)
    })
  }
  
  return items
})

function getFileIcon(type: string) {
  if (type.startsWith('image/')) {
    return Image
  }
  if (type === 'application/pdf') {
    return FileText
  }
  return File
}

function formatFileSize(bytes?: number): string {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function handleItemClick(item: FileItem | FolderItem) {
  selectedItem.value = item
  showDetailPanel.value = true
  
  if ('type' in item && item.type === 'folder') {
    emit('folder-selected', item as FolderItem)
  } else {
    emit('file-clicked', item as FileItem)
  }
}

function handleViewChange(mode: ViewMode) {
  viewMode.value = mode
}

function handleSortChange(option: SortOption) {
  sortBy.value = option
}

function handleCreateFolder() {
  showCreateFolderDialog.value = true
}

async function handleCreateFolderConfirm(name: string) {
  try {
    await createFolderMutation.mutateAsync({
      name,
      parentId: selectedFolderId.value || null,
    })
    emit('refresh')
  } catch (error: any) {
    alert(`Failed to create folder: ${error.message}`)
  }
}

function handleUploadFile() {
  if (!selectedFolderId.value) {
    showNoFolderAlert.value = true
    return
  }

  const fileInput = document.createElement('input')
  fileInput.type = 'file'
  fileInput.multiple = true
  fileInput.onchange = async (e) => {
    const files = (e.target as HTMLInputElement).files
    if (!files || files.length === 0) return

    const fileArray = Array.from(files)
    
    fileArray.forEach((file, index) => {
      const uploadId = `upload-${Date.now()}-${index}-${Math.random()}`
      const upload: UploadProgress = {
        id: uploadId,
        fileName: file.name,
        progress: 0,
        status: 'uploading',
        fileSize: file.size,
        speed: 0
      }
      uploadProgress.value.push(upload)
    })

    try {
      if (!selectedFolderId.value) {
        throw new Error('No folder selected')
      }
      await uploadFilesMutation.mutateAsync({
        files: fileArray,
        folderId: selectedFolderId.value,
      })

      uploadProgress.value.forEach((upload) => {
        if (upload.status === 'uploading') {
          upload.progress = 100
          upload.status = 'completed'
        }
      })

      setTimeout(() => {
        uploadProgress.value = uploadProgress.value.filter(u => u.status !== 'completed')
      }, 3000)

      emit('refresh')
    } catch (error: any) {
      uploadProgress.value.forEach((upload) => {
        if (upload.status === 'uploading') {
          upload.status = 'error'
        }
      })
      alert(`Failed to upload files: ${error.message}`)
    }
  }
  fileInput.click()
}

function handleCancelUpload(uploadId: string) {
  const index = uploadProgress.value.findIndex(u => u.id === uploadId)
  if (index !== -1 && uploadProgress.value[index]) {
    uploadProgress.value[index].status = 'error'
    uploadProgress.value[index].progress = 0
    setTimeout(() => {
      const idx = uploadProgress.value.findIndex(u => u.id === uploadId)
      if (idx !== -1) {
        uploadProgress.value.splice(idx, 1)
      }
    }, 2000)
  }
}

function handleDismissUpload(uploadId: string) {
  const index = uploadProgress.value.findIndex(u => u.id === uploadId)
  if (index !== -1) {
    uploadProgress.value.splice(index, 1)
  }
}

function handleRename(item: FileItem | FolderItem) {
  itemToRename.value = item
  showRenameDialog.value = true
}

async function handleRenameConfirm(newName: string) {
  if (!itemToRename.value) return

  try {
    if ('type' in itemToRename.value && itemToRename.value.type === 'folder') {
      await renameFolderMutation.mutateAsync({
        folderId: itemToRename.value.id,
        newName,
      })
    } else {
      await renameFileMutation.mutateAsync({
        fileId: itemToRename.value.id,
        newName,
      })
    }
    emit('refresh')
    itemToRename.value = null
  } catch (error: any) {
    alert(`Failed to rename: ${error.message}`)
  }
}

function handleDelete(item: FileItem | FolderItem) {
  itemToDelete.value = item
  showDeleteAlert.value = true
}

async function handleDeleteConfirm() {
  if (!itemToDelete.value) return

  try {
    if ('type' in itemToDelete.value && itemToDelete.value.type === 'folder') {
      await deleteFolderMutation.mutateAsync(itemToDelete.value.id)
    } else {
      await deleteFileMutation.mutateAsync(itemToDelete.value.id)
    }
    emit('refresh')
    itemToDelete.value = null
  } catch (error: any) {
    alert(`Failed to delete: ${error.message}`)
  }
}
</script>

<template>
  <div class="flex flex-1 flex-col h-full relative">
    <FileListToolbar
      :view-mode="viewMode"
      :sort-by="sortBy"
      :selected-folder-id="selectedFolderId"
      @create-folder="handleCreateFolder"
      @upload-file="handleUploadFile"
      @view-changed="handleViewChange"
      @sort-changed="handleSortChange"
    />
    
    <div class="flex flex-1 overflow-hidden">
      <div class="flex-1 overflow-auto">
        <div v-if="sortedItems.length === 0" class="flex-1 flex items-center justify-center h-full">
          <div class="text-center space-y-2">
            <FileType class="size-10 mx-auto text-muted-foreground/40" />
            <p class="text-sm text-muted-foreground/70">No items in this folder</p>
          </div>
        </div>
        <div v-else-if="viewMode === 'grid'" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 p-4">
          <div
            v-for="item in sortedItems"
            :key="item.id"
            class="group relative flex flex-col items-center justify-center p-4 rounded-lg transition-all cursor-pointer"
            :class="selectedItem?.id === item.id ? 'bg-accent' : 'hover:bg-muted/50'"
            @click="handleItemClick(item)"
          >
            <div class="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10" @click.stop>
              <DropdownMenu>
                <DropdownMenuTrigger as-child>
                  <Button variant="ghost" size="icon-sm" class="h-6 w-6">
                    <MoreVertical class="size-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem @click="handleRename(item)" class="cursor-pointer">
                    <Edit2 class="size-3.5 mr-2" />
                    Rename
                  </DropdownMenuItem>
                  <DropdownMenuItem @click="handleDelete(item)" class="cursor-pointer text-destructive">
                    <Trash2 class="size-3.5 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <div class="mb-2.5">
              <component
                :is="'type' in item && item.type === 'folder' ? Folder : getFileIcon((item as FileItem).type)"
                class="size-8 transition-colors"
                :class="selectedItem?.id === item.id ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'"
              />
            </div>
            <p class="text-xs font-medium text-center truncate w-full leading-tight" :title="getDisplayName(item)">
              {{ getDisplayName(item) }}
            </p>
            <p v-if="'size' in item && item.size" class="text-[10px] text-muted-foreground/60 mt-1">
              {{ formatFileSize(item.size) }}
            </p>
          </div>
        </div>
        <div v-else class="flex flex-col divide-y divide-border/50">
          <div
            v-for="item in sortedItems"
            :key="item.id"
            class="group flex items-center gap-3 px-6 py-2.5 transition-colors cursor-pointer"
            :class="selectedItem?.id === item.id ? 'bg-accent' : 'hover:bg-muted/30'"
            @click="handleItemClick(item)"
          >
            <component
              :is="'type' in item && item.type === 'folder' ? Folder : getFileIcon((item as FileItem).type)"
              class="size-4 shrink-0 transition-colors"
              :class="selectedItem?.id === item.id ? 'text-primary' : 'text-muted-foreground'"
            />
            <span class="flex-1 truncate text-sm font-medium">{{ getDisplayName(item) }}</span>
            <span v-if="'size' in item && item.size" class="text-xs text-muted-foreground/60 font-mono">
              {{ formatFileSize(item.size) }}
            </span>
            <div class="opacity-0 group-hover:opacity-100 transition-opacity" @click.stop>
              <DropdownMenu>
                <DropdownMenuTrigger as-child>
                  <Button variant="ghost" size="icon-sm" class="h-7 w-7">
                    <MoreVertical class="size-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem @click="handleRename(item)" class="cursor-pointer">
                    <Edit2 class="size-3.5 mr-2" />
                    Rename
                  </DropdownMenuItem>
                  <DropdownMenuItem @click="handleDelete(item)" class="cursor-pointer text-destructive">
                    <Trash2 class="size-3.5 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>
      
      <FileDetailPanel
        v-if="showDetailPanel && selectedItem"
        :item="selectedItem"
        @close="showDetailPanel = false"
      />
    </div>
    <UploadProgressPanel
      :uploads="uploadProgress"
      @cancel="handleCancelUpload"
      @dismiss="handleDismissUpload"
    />
    <CreateFolderDialog
      v-model:open="showCreateFolderDialog"
      @confirm="handleCreateFolderConfirm"
    />
    <RenameDialog
      v-model:open="showRenameDialog"
      :current-name="itemToRename?.name || ''"
      :type="itemToRename && 'type' in itemToRename && itemToRename.type === 'folder' ? 'folder' : 'file'"
      :extension="itemToRename && 'extension' in itemToRename ? (itemToRename as FileItem).extension : null"
      @confirm="handleRenameConfirm"
    />
    <AlertDialog v-model:open="showDeleteAlert">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This will move {{ itemToDelete && 'type' in itemToDelete && itemToDelete.type === 'folder' ? 'the folder' : 'the file' }} "{{ itemToDelete ? getDisplayName(itemToDelete) : '' }}" to the trash. You can restore it later.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction @click="handleDeleteConfirm" class="bg-destructive text-destructive-foreground hover:bg-destructive/90">
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    <AlertDialog v-model:open="showNoFolderAlert">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>No Folder Selected</AlertDialogTitle>
          <AlertDialogDescription>
            Please select a folder first before uploading files.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction @click="showNoFolderAlert = false">OK</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>
