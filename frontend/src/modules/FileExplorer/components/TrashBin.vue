<script setup lang="ts">
import { ref } from 'vue'
import { Trash2, Folder, File, RotateCcw, AlertTriangle } from 'lucide-vue-next'
import { useTrashQuery, useRestoreFolderMutation, useRestoreFileMutation, useDeleteFolderForeverMutation, useDeleteFileForeverMutation } from '../hooks/queries'
import { Button } from '@/components/ui/button'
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

const { data: trashData, isLoading, refetch } = useTrashQuery()
const restoreFolderMutation = useRestoreFolderMutation()
const restoreFileMutation = useRestoreFileMutation()
const deleteFolderForeverMutation = useDeleteFolderForeverMutation()
const deleteFileForeverMutation = useDeleteFileForeverMutation()

const showDeleteForeverAlert = ref(false)
const itemToDeleteForever = ref<{ type: 'folder' | 'file'; id: string; name: string } | null>(null)

async function handleRestoreFolder(folderId: string) {
  try {
    await restoreFolderMutation.mutateAsync(folderId)
    refetch()
  } catch (error: any) {
    alert(`Failed to restore folder: ${error.message}`)
  }
}

async function handleRestoreFile(fileId: string) {
  try {
    await restoreFileMutation.mutateAsync(fileId)
    refetch()
  } catch (error: any) {
    alert(`Failed to restore file: ${error.message}`)
  }
}

function handleDeleteForever(type: 'folder' | 'file', id: string, name: string) {
  itemToDeleteForever.value = { type, id, name }
  showDeleteForeverAlert.value = true
}

async function handleDeleteForeverConfirm() {
  if (!itemToDeleteForever.value) return

  try {
    if (itemToDeleteForever.value.type === 'folder') {
      await deleteFolderForeverMutation.mutateAsync(itemToDeleteForever.value.id)
    } else {
      await deleteFileForeverMutation.mutateAsync(itemToDeleteForever.value.id)
    }
    refetch()
    itemToDeleteForever.value = null
  } catch (error: any) {
    alert(`Failed to delete forever: ${error.message}`)
  }
}

function formatDate(dateString?: string): string {
  if (!dateString) return 'Unknown'
  try {
    return new Date(dateString).toLocaleString()
  } catch {
    return dateString
  }
}
</script>

<template>
  <div class="flex flex-1 flex-col h-full">
    <div v-if="isLoading" class="flex-1 flex items-center justify-center">
      <p class="text-sm text-muted-foreground">Loading...</p>
    </div>

    <div v-else-if="!trashData || (trashData.folders.length === 0 && trashData.files.length === 0)" class="flex-1 flex items-center justify-center">
      <div class="text-center space-y-2">
        <Trash2 class="size-10 mx-auto text-muted-foreground/40" />
        <p class="text-sm text-muted-foreground/70">Trash is empty</p>
      </div>
    </div>

    <div v-else class="flex-1 overflow-auto p-4 space-y-4">
      <!-- Deleted Folders -->
      <div v-if="trashData && trashData.folders && trashData.folders.length > 0">
        <h3 class="text-sm font-semibold mb-2">Folders</h3>
        <div class="space-y-2">
          <div
            v-for="folder in trashData.folders"
            :key="folder.id"
            class="flex items-center gap-3 px-4 py-3 rounded-lg border bg-background hover:bg-muted/50 transition-colors"
          >
            <Folder class="size-5 text-muted-foreground" />
            <div class="flex-1">
              <p class="text-sm font-medium">{{ folder.name }}</p>
              <p class="text-xs text-muted-foreground">Deleted: {{ formatDate((folder as any).deletedAt) }}</p>
            </div>
            <div class="flex items-center gap-2">
              <Button variant="outline" size="sm" @click="handleRestoreFolder(folder.id)">
                <RotateCcw class="size-3.5 mr-2" />
                Restore
              </Button>
              <Button variant="destructive" size="sm" @click="handleDeleteForever('folder', folder.id, folder.name)">
                <Trash2 class="size-3.5 mr-2" />
                Delete Forever
              </Button>
            </div>
          </div>
        </div>
      </div>

      <!-- Deleted Files -->
      <div v-if="trashData && trashData.files && trashData.files.length > 0">
        <h3 class="text-sm font-semibold mb-2">Files</h3>
        <div class="space-y-2">
          <div
            v-for="file in trashData.files"
            :key="file.id"
            class="flex items-center gap-3 px-4 py-3 rounded-lg border bg-background hover:bg-muted/50 transition-colors"
          >
            <File class="size-5 text-muted-foreground" />
            <div class="flex-1">
              <p class="text-sm font-medium">{{ file.name }}</p>
              <p class="text-xs text-muted-foreground">Deleted: {{ formatDate((file as any).deletedAt) }}</p>
            </div>
            <div class="flex items-center gap-2">
              <Button variant="outline" size="sm" @click="handleRestoreFile(file.id)">
                <RotateCcw class="size-3.5 mr-2" />
                Restore
              </Button>
              <Button variant="destructive" size="sm" @click="handleDeleteForever('file', file.id, file.name)">
                <Trash2 class="size-3.5 mr-2" />
                Delete Forever
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Forever Alert Dialog -->
    <AlertDialog v-model:open="showDeleteForeverAlert">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle class="flex items-center gap-2">
            <AlertTriangle class="size-5 text-destructive" />
            Delete Forever?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete {{ itemToDeleteForever?.type === 'folder' ? 'the folder' : 'the file' }} "{{ itemToDeleteForever?.name }}". This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction @click="handleDeleteForeverConfirm" class="bg-destructive text-destructive-foreground hover:bg-destructive/90">
            Delete Forever
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>

