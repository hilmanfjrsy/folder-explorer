<script setup lang="ts">
import { ChevronRight, Folder, FolderOpen } from "lucide-vue-next"
import { ref } from "vue"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/components/ui/sidebar'

export interface FolderItem {
  id: string
  name: string
  type: 'folder'
  children?: FolderItem[]
}

const props = defineProps<{
  folders: FolderItem[]
  selectedFolderId?: string
}>()

const emit = defineEmits<{
  'folder-selected': [folderId: string]
}>()

const expandedFolders = ref<Set<string>>(new Set())

function toggleFolder(folderId: string, open: boolean) {
  if (open) {
    expandedFolders.value.add(folderId)
  } else {
    expandedFolders.value.delete(folderId)
  }
}

function selectFolder(folderId: string) {
  emit('folder-selected', folderId)
}

function isExpanded(folderId: string): boolean {
  return expandedFolders.value.has(folderId)
}

function hasChildren(folder: FolderItem): boolean {
  return folder.children !== undefined && folder.children.length > 0
}
</script>

<template>
  <SidebarGroup>
    <SidebarGroupLabel>Folders</SidebarGroupLabel>
    <SidebarMenu>
      <template v-for="folder in folders" :key="folder.id">
        <SidebarMenuItem>
          <div class="flex items-center w-full">
            <Collapsible
              v-if="hasChildren(folder)"
              as-child
              :open="isExpanded(folder.id)"
              @update:open="(open: boolean) => toggleFolder(folder.id, open)"
            >
              <CollapsibleTrigger as-child>
                <button
                  type="button"
                  class="flex items-center justify-center size-6 p-0 -ml-1 rounded-md hover:bg-sidebar-accent transition-colors cursor-pointer"
                  @click.stop
                >
                  <ChevronRight
                    class="size-4 transition-transform"
                    :class="isExpanded(folder.id) ? 'rotate-90' : ''"
                  />
                </button>
              </CollapsibleTrigger>
            </Collapsible>
            <div v-else class="size-6 -ml-1" />
            <SidebarMenuButton
              as-child
              :class="selectedFolderId === folder.id ? 'bg-sidebar-accent' : ''"
              @click="selectFolder(folder.id)"
              class="flex-1 cursor-pointer"
            >
              <div class="flex items-center gap-2 w-full">
                <FolderOpen
                  v-if="hasChildren(folder) && isExpanded(folder.id)"
                  class="size-4 text-sidebar-primary"
                />
                <Folder
                  v-else
                  class="size-4 text-sidebar-primary"
                />
                <span class="flex-1 truncate">{{ folder.name }}</span>
              </div>
            </SidebarMenuButton>
          </div>
          <Collapsible
            v-if="hasChildren(folder)"
            as-child
            :open="isExpanded(folder.id)"
            @update:open="(open: boolean) => toggleFolder(folder.id, open)"
          >
            <CollapsibleContent>
              <SidebarMenuSub class="gap-0.5">
                <template v-for="child in folder.children" :key="child.id">
                  <SidebarMenuSubItem>
                    <div class="flex items-center w-full">
                      <Collapsible
                        v-if="hasChildren(child)"
                        as-child
                        :open="isExpanded(child.id)"
                        @update:open="(open: boolean) => toggleFolder(child.id, open)"
                      >
                        <CollapsibleTrigger as-child>
                          <button
                            type="button"
                            class="flex items-center justify-center size-6 p-0 -ml-1 rounded-md hover:bg-sidebar-accent transition-colors cursor-pointer"
                            @click.stop
                          >
                            <ChevronRight
                              class="size-4 transition-transform"
                              :class="isExpanded(child.id) ? 'rotate-90' : ''"
                            />
                          </button>
                        </CollapsibleTrigger>
                      </Collapsible>
                      <div v-else class="size-6 -ml-1" />
                      <SidebarMenuSubButton
                        as-child
                        :class="selectedFolderId === child.id ? 'bg-sidebar-accent' : ''"
                        @click="selectFolder(child.id)"
                        class="flex-1 cursor-pointer"
                      >
                        <div class="flex items-center gap-2 w-full">
                          <FolderOpen
                            v-if="hasChildren(child) && isExpanded(child.id)"
                            class="size-4 text-sidebar-primary"
                          />
                          <Folder
                            v-else
                            class="size-4 text-sidebar-primary"
                          />
                          <span class="flex-1 truncate">{{ child.name }}</span>
                        </div>
                      </SidebarMenuSubButton>
                    </div>
                    <Collapsible
                      v-if="hasChildren(child)"
                      as-child
                      :open="isExpanded(child.id)"
                      @update:open="(open: boolean) => toggleFolder(child.id, open)"
                    >
                      <CollapsibleContent>
                        <SidebarMenuSub class="gap-0.5">
                          <template v-for="grandchild in child.children" :key="grandchild.id">
                            <SidebarMenuSubItem>
                              <div class="flex items-center w-full">
                                <div class="size-6 -ml-1" />
                                <SidebarMenuSubButton
                                  as-child
                                  :class="selectedFolderId === grandchild.id ? 'bg-sidebar-accent' : ''"
                                  @click="selectFolder(grandchild.id)"
                                  class="flex-1 cursor-pointer"
                                >
                                  <div class="flex items-center gap-2 w-full">
                                    <Folder class="size-4 text-sidebar-primary" />
                                    <span class="flex-1 truncate">{{ grandchild.name }}</span>
                                  </div>
                                </SidebarMenuSubButton>
                              </div>
                            </SidebarMenuSubItem>
                          </template>
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </Collapsible>
                  </SidebarMenuSubItem>
                </template>
              </SidebarMenuSub>
            </CollapsibleContent>
          </Collapsible>
        </SidebarMenuItem>
      </template>
    </SidebarMenu>
  </SidebarGroup>
</template>

