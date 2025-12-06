<script setup lang="ts">
import { FolderPlus, Upload, ArrowUpDown, List, Grid } from "lucide-vue-next"
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export type ViewMode = 'grid' | 'list'
export type SortOption = 'name' | 'size' | 'date' | 'type'

const props = defineProps<{
  viewMode: ViewMode
  sortBy?: SortOption
  selectedFolderId?: string | undefined
}>()

const emit = defineEmits<{
  'create-folder': []
  'upload-file': []
  'view-changed': [mode: ViewMode]
  'sort-changed': [option: SortOption]
}>()

function handleCreateFolder() {
  emit('create-folder')
}

function handleUploadFile() {
  emit('upload-file')
}

function handleViewChange(mode: ViewMode) {
  emit('view-changed', mode)
}

function handleSortChange(option: SortOption) {
  emit('sort-changed', option)
}
</script>

<template>
  <div class="flex items-center justify-between gap-3 px-6 py-3 bg-background/50 backdrop-blur-sm border-b border-border/50">
    <div class="flex items-center gap-1.5">
      <Button
        variant="ghost"
        size="sm"
        class="h-8 text-xs font-normal cursor-pointer"
        @click="handleCreateFolder"
      >
        <FolderPlus class="size-3.5 mr-1.5" />
        New Folder
      </Button>
      <Button
        v-if="props.selectedFolderId"
        variant="ghost"
        size="sm"
        class="h-8 text-xs font-normal cursor-pointer"
        @click="handleUploadFile"
      >
        <Upload class="size-3.5 mr-1.5" />
        Upload
      </Button>
      <div v-if="props.selectedFolderId" class="h-4 w-px bg-border mx-1" />
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <Button variant="ghost" size="sm" class="h-8 text-xs font-normal cursor-pointer">
            <ArrowUpDown class="size-3.5 mr-1.5" />
            Sort
            <span v-if="sortBy" class="ml-1 text-[10px] text-muted-foreground/70">({{ sortBy }})</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" class="w-40">
          <DropdownMenuLabel class="text-xs">Sort by</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem @click="handleSortChange('name')" class="text-xs cursor-pointer">
            Name
          </DropdownMenuItem>
          <DropdownMenuItem @click="handleSortChange('size')" class="text-xs cursor-pointer">
            Size
          </DropdownMenuItem>
          <DropdownMenuItem @click="handleSortChange('date')" class="text-xs cursor-pointer">
            Date Modified
          </DropdownMenuItem>
          <DropdownMenuItem @click="handleSortChange('type')" class="text-xs cursor-pointer">
            Type
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
    <div class="flex items-center gap-0.5 bg-muted/30 rounded-md p-0.5">
      <Button
        variant="ghost"
        size="sm"
        class="h-7 w-7 p-0 cursor-pointer"
        :class="viewMode === 'grid' ? 'bg-background shadow-sm' : ''"
        @click="handleViewChange('grid')"
      >
        <Grid class="size-3.5" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        class="h-7 w-7 p-0 cursor-pointer"
        :class="viewMode === 'list' ? 'bg-background shadow-sm' : ''"
        @click="handleViewChange('list')"
      >
        <List class="size-3.5" />
      </Button>
    </div>
  </div>
</template>
