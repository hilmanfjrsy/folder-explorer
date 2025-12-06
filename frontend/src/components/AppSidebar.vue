<script setup lang="ts">
import type { SidebarProps } from '@/components/ui/sidebar'
import { Folder, Trash2, FolderPlus } from "lucide-vue-next"

import FolderTree from '@/modules/FileExplorer/components/FolderTree.vue'
import { useFileManager } from '@/composables/useFileManager'
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
} from '@/components/ui/sidebar'

const props = withDefaults(defineProps<SidebarProps>(), {
  variant: "inset",
})

const { folders, selectedFolderId, selectFolder } = useFileManager()

const emit = defineEmits<{
  'show-trash': []
  'folder-selected': [folderId: string]
  'create-root-folder': []
}>()

function handleFolderSelected(folderId: string) {
  selectFolder(folderId)
  emit('folder-selected', folderId)
}

function handleShowTrash() {
  emit('show-trash')
}

function handleCreateRootFolder() {
  emit('create-root-folder')
}
</script>

<template>
  <Sidebar v-bind="props">
    <SidebarHeader>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton size="lg" as-child>
            <div class="flex items-center gap-2">
              <div class="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <Folder class="size-4" />
              </div>
              <div class="grid flex-1 text-left text-sm leading-tight">
                <span class="truncate font-medium">File Explorer</span>
                <span class="truncate text-xs">Manage your files</span>
              </div>
            </div>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>
    <SidebarContent>
      <FolderTree
        :folders="folders"
        :selected-folder-id="selectedFolderId"
        @folder-selected="handleFolderSelected"
      />
      <SidebarGroup>
        <SidebarGroupLabel>Actions</SidebarGroupLabel>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton @click="handleShowTrash" class="cursor-pointer">
              <Trash2 class="size-4" />
              <span>Trash</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
    </SidebarContent>
  </Sidebar>
</template>
