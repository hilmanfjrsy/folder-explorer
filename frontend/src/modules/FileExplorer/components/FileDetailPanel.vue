<script setup lang="ts">
import { computed } from 'vue'
import { X, FileText, Image, File, Folder, Calendar, HardDrive } from "lucide-vue-next"
import { Button } from '@/components/ui/button'
import type { FileItem } from './FileList.vue'
import type { FolderItem } from './FolderTree.vue'

const props = defineProps<{
  item: FileItem | FolderItem | null
}>()

const emit = defineEmits<{
  'close': []
}>()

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

function formatDate(dateString?: string): string {
  if (!dateString) return 'Unknown'
  try {
    return new Date(dateString).toLocaleString()
  } catch {
    return dateString
  }
}

const isFolder = computed(() => {
  return props.item && 'type' in props.item && props.item.type === 'folder'
})
</script>

<template>
  <div v-if="item" class="flex flex-col h-full w-72 border-l border-border/50 bg-background/50 backdrop-blur-sm">
    <div class="flex items-center justify-between px-5 py-3 border-b border-border/50">
      <h3 class="text-sm font-semibold">Details</h3>
      <Button variant="ghost" size="icon" class="h-7 w-7 cursor-pointer" @click="emit('close')">
        <X class="size-3.5" />
      </Button>
    </div>
    <div class="flex-1 overflow-auto">
      <div class="p-5 space-y-6">
        <!-- Icon and Name -->
        <div class="flex flex-col items-center gap-3">
          <div class="flex items-center justify-center size-16 rounded-lg bg-muted/50">
            <component
              v-if="isFolder"
              :is="Folder"
              class="size-8 text-primary/80"
            />
            <component
              v-else
              :is="getFileIcon((item as FileItem).type)"
              class="size-8 text-primary/80"
            />
          </div>
          <div class="text-center space-y-1">
            <h4 class="font-semibold text-sm leading-tight px-2">
              {{ isFolder ? item.name : (item as FileItem).extension ? `${(item as FileItem).name}.${(item as FileItem).extension}` : item.name }}
            </h4>
            <p v-if="!isFolder" class="text-xs text-muted-foreground/70">
              {{ (item as FileItem).type }}
            </p>
          </div>
        </div>

        <!-- Information -->
        <div class="space-y-3 pt-2 border-t border-border/50">
          <h5 class="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Information</h5>
          <div class="space-y-2.5 text-xs">
            <div class="flex items-center justify-between">
              <span class="text-muted-foreground/70">Type</span>
              <span class="font-medium text-foreground">
                {{ isFolder ? 'Folder' : (item as FileItem).type }}
              </span>
            </div>
            <div v-if="!isFolder && (item as FileItem).size != null" class="flex items-center justify-between">
              <span class="text-muted-foreground/70 flex items-center gap-1.5">
                Size
              </span>
              <span class="font-medium text-foreground font-mono">
                {{ formatFileSize((item as FileItem).size ?? undefined) }}
              </span>
            </div>
            <div v-if="!isFolder && ((item as FileItem).modified || (item as FileItem).updatedAt)" class="flex items-center justify-between">
              <span class="text-muted-foreground/70 flex items-center gap-1.5">
                Modified
              </span>
              <span class="font-medium text-foreground text-[10px]">
                {{ formatDate((item as FileItem).modified || (item as FileItem).updatedAt) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div v-else class="flex items-center justify-center h-full w-72 border-l border-border/50 bg-muted/20">
    <p class="text-xs text-muted-foreground/60">Select an item to view details</p>
  </div>
</template>
