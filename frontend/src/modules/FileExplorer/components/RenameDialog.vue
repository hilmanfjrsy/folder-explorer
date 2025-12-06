<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const props = defineProps<{
  open: boolean
  currentName: string
  type: 'folder' | 'file'
  extension?: string | null
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  'confirm': [name: string]
}>()

const newName = ref('')

// Extract filename without extension for files
const fileNameWithoutExt = computed(() => {
  if (props.type === 'file' && props.extension) {
    const ext = `.${props.extension}`
    if (props.currentName.endsWith(ext)) {
      return props.currentName.slice(0, -ext.length)
    }
  }
  return props.currentName
})

watch(() => props.open, (newVal) => {
  if (newVal) {
    // For files, show only the name without extension
    newName.value = fileNameWithoutExt.value
  }
})

function handleConfirm() {
  if (!newName.value.trim()) return

  let finalName = newName.value.trim()
  
  // For files, append extension if it exists
  if (props.type === 'file' && props.extension) {
    // Remove extension if user accidentally added it
    const ext = `.${props.extension}`
    if (finalName.endsWith(ext)) {
      finalName = finalName.slice(0, -ext.length)
    }
    finalName = `${finalName}.${props.extension}`
  }

  if (finalName !== props.currentName) {
    emit('confirm', finalName)
    emit('update:open', false)
  }
}

function handleCancel() {
  emit('update:open', false)
  newName.value = fileNameWithoutExt.value
}
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Rename {{ type === 'folder' ? 'Folder' : 'File' }}</DialogTitle>
        <DialogDescription>
          Enter a new name for this {{ type }}.
          <span v-if="type === 'file' && extension" class="block mt-1 text-xs text-muted-foreground">
            Extension (.{{ extension }}) will be preserved automatically.
          </span>
        </DialogDescription>
      </DialogHeader>
      <div class="py-4">
        <div class="flex items-center gap-2">
          <Input
            v-model="newName"
            :placeholder="`${type === 'folder' ? 'Folder' : 'File'} name`"
            @keyup.enter="handleConfirm"
            class="flex-1"
          />
          <span v-if="type === 'file' && extension" class="text-sm text-muted-foreground">.{{ extension }}</span>
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" @click="handleCancel">
          Cancel
        </Button>
        <Button @click="handleConfirm" :disabled="!newName.trim() || (type === 'file' && extension ? `${newName.trim()}.${extension}` === currentName : newName.trim() === currentName)">
          Rename
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

