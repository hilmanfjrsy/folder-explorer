<script setup lang="ts">
import { ref } from 'vue'
import { useQueryClient } from '@tanstack/vue-query'
import { Home } from 'lucide-vue-next'
import AppSidebar from './components/AppSidebar.vue'
import FileList from './modules/FileExplorer/components/FileList.vue'
import TrashBin from './modules/FileExplorer/components/TrashBin.vue'
import CreateFolderDialog from './modules/FileExplorer/components/CreateFolderDialog.vue'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { useFileManager } from '@/composables/useFileManager'
import { useCreateFolderMutation } from '@/modules/FileExplorer/hooks/queries'
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'

const { selectedFolder, breadcrumbPath, currentFiles, currentChildFolders, selectFolder } = useFileManager()
const queryClient = useQueryClient()
const createFolderMutation = useCreateFolderMutation()
const showTrash = ref(false)
const showCreateRootFolderDialog = ref(false)

function handleBreadcrumbClick(folderId: string) {
  showTrash.value = false
  selectFolder(folderId)
}

function handleFileListBreadcrumbClick(folderId: string) {
  showTrash.value = false
  selectFolder(folderId)
}

function handleFolderSelected(folder: any) {
  if (folder && folder.id) {
    showTrash.value = false
    selectFolder(folder.id)
  }
}

function handleRefresh() {
  if (selectedFolder.value?.id) {
    selectFolder(selectedFolder.value.id)
  } else {
    queryClient.invalidateQueries({ queryKey: ['folders'] })
  }
}

function handleShowTrash() {
  showTrash.value = true
}

function handleSidebarFolderSelected(folderId: string) {
  showTrash.value = false
  selectFolder(folderId)
}

function handleCreateRootFolder() {
  showCreateRootFolderDialog.value = true
}

async function handleCreateRootFolderConfirm(name: string) {
  try {
    await createFolderMutation.mutateAsync({
      name,
      parentId: null,
    })
    queryClient.invalidateQueries({ queryKey: ['folders'] })
    showCreateRootFolderDialog.value = false
  } catch (error: any) {
    alert(`Failed to create folder: ${error.message}`)
  }
}

function handleGoToRoot() {
  showTrash.value = false
  selectFolder(undefined)
}
</script>

<template>
  <SidebarProvider>
    <AppSidebar @show-trash="handleShowTrash" @folder-selected="handleSidebarFolderSelected" @create-root-folder="handleCreateRootFolder" />
    <SidebarInset>
      <header class="flex h-10 shrink-0 items-center gap-2 border-b px-3">
        <SidebarTrigger class="-ml-1" />
        <Button
          v-if="!showTrash && breadcrumbPath.length > 0"
          variant="ghost"
          size="sm"
          class="h-7 px-2 cursor-pointer"
          @click="handleGoToRoot"
        >
          <Home class="size-3.5 mr-1.5" />
          <span class="text-xs">Root</span>
        </Button>
        <Breadcrumb
          v-if="!showTrash && breadcrumbPath.length > 0"
          class="flex-1"
        >
          <BreadcrumbList>
            <BreadcrumbItem v-for="(item, index) in breadcrumbPath" :key="item.id">
              <BreadcrumbLink
                v-if="index < breadcrumbPath.length - 1"
                @click="handleBreadcrumbClick(item.id)"
                class="cursor-pointer hover:underline"
              >
                {{ item.name }}
              </BreadcrumbLink>
              <BreadcrumbPage v-else>
                {{ item.name }}
              </BreadcrumbPage>
              <BreadcrumbSeparator v-if="index < breadcrumbPath.length - 1" />
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <span v-else-if="!showTrash" class="text-sm text-muted-foreground">Select a folder</span>
        <span v-else class="text-sm font-medium">Trash</span>
      </header>
      <div class="flex flex-1 flex-col overflow-hidden">
        <TrashBin v-if="showTrash" />
        <FileList
          v-else
          :files="currentFiles"
          :folders="currentChildFolders"
          :folder-name="selectedFolder?.name"
          :breadcrumb-path="breadcrumbPath"
          @folder-clicked="handleFileListBreadcrumbClick"
          @folder-selected="handleFolderSelected"
          @refresh="handleRefresh"
        />
      </div>
    </SidebarInset>
    <CreateFolderDialog
      v-model:open="showCreateRootFolderDialog"
      @confirm="handleCreateRootFolderConfirm"
    />
  </SidebarProvider>
</template>
