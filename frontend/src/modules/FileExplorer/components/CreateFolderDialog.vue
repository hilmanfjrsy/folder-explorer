<script setup lang="ts">
import { ref, watch } from 'vue'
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
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  'confirm': [name: string]
}>()

const folderName = ref('')

watch(() => props.open, (newVal) => {
  if (newVal) {
    folderName.value = ''
  }
})

function handleConfirm() {
  if (folderName.value.trim()) {
    emit('confirm', folderName.value.trim())
    emit('update:open', false)
    folderName.value = ''
  }
}

function handleCancel() {
  emit('update:open', false)
  folderName.value = ''
}
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Create New Folder</DialogTitle>
        <DialogDescription>
          Enter a name for the new folder.
        </DialogDescription>
      </DialogHeader>
      <div class="py-4">
        <Input
          v-model="folderName"
          placeholder="Folder name"
          @keyup.enter="handleConfirm"
        />
      </div>
      <DialogFooter>
        <Button variant="outline" @click="handleCancel">
          Cancel
        </Button>
        <Button @click="handleConfirm" :disabled="!folderName.trim()">
          Create
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

