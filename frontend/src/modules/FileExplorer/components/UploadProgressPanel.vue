<script setup lang="ts">
import { X, CheckCircle2, AlertCircle, Upload as UploadIcon, ChevronDown } from "lucide-vue-next"
import { computed, ref } from 'vue'
import { Button } from '@/components/ui/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import type { UploadProgress } from './FileList.vue'

const props = defineProps<{
  uploads: UploadProgress[]
}>()

const emit = defineEmits<{
  'cancel': [uploadId: string]
  'dismiss': [uploadId: string]
}>()

const isExpanded = ref(true)

const completedCount = computed(() => 
  props.uploads.filter(u => u.status === 'completed').length
)

const errorCount = computed(() => 
  props.uploads.filter(u => u.status === 'error').length
)

const overallProgress = computed(() => {
  if (props.uploads.length === 0) return 0
  const total = props.uploads.reduce((sum, u) => sum + u.progress, 0)
  return Math.round(total / props.uploads.length)
})

function handleCancel(uploadId: string) {
  emit('cancel', uploadId)
}

function handleDismiss(uploadId: string) {
  emit('dismiss', uploadId)
}
</script>

<template>
  <Transition
    enter-active-class="transition-all duration-300 ease-out"
    enter-from-class="opacity-0 translate-y-2"
    enter-to-class="opacity-100 translate-y-0"
    leave-active-class="transition-all duration-200 ease-in"
    leave-from-class="opacity-100 translate-y-0"
    leave-to-class="opacity-0 translate-y-2"
  >
    <div
      v-if="uploads.length > 0"
      class="fixed bottom-4 right-4 z-50 w-80 bg-background border border-border/50 rounded-lg shadow-lg backdrop-blur-sm"
    >
      <Collapsible v-model:open="isExpanded" class="w-full">
        <div class="px-4 py-3 border-b border-border/50">
          <CollapsibleTrigger as-child>
            <button class="flex items-center justify-between w-full cursor-pointer">
              <div class="flex items-center gap-2 text-xs">
                <UploadIcon class="size-4 text-muted-foreground" />
                <span class="font-medium">
                  {{ uploads.length }} {{ uploads.length === 1 ? 'file' : 'files' }}
                </span>
                <span v-if="completedCount > 0" class="text-muted-foreground/70">
                  ({{ completedCount }} done)
                </span>
                <span v-if="errorCount > 0" class="text-destructive/70">
                  ({{ errorCount }} failed)
                </span>
              </div>
              <div class="flex items-center gap-2">
                <div class="h-1.5 w-12 bg-muted rounded-full overflow-hidden">
                  <div
                    class="h-full bg-primary transition-all duration-300"
                    :style="{ width: `${overallProgress}%` }"
                  />
                </div>
                <span class="text-xs text-muted-foreground/70 font-mono min-w-[2rem] text-right">
                  {{ overallProgress }}%
                </span>
                <ChevronDown
                  class="size-3.5 text-muted-foreground transition-transform"
                  :class="isExpanded ? 'rotate-180' : ''"
                />
              </div>
            </button>
          </CollapsibleTrigger>
        </div>
        
        <CollapsibleContent>
          <div class="max-h-80 overflow-auto">
            <div class="px-4 py-2 space-y-1.5">
              <div
                v-for="upload in uploads"
                :key="upload.id"
                class="flex items-center gap-2 text-xs p-2 rounded hover:bg-muted/50 transition-colors"
              >
                <div class="flex-1 min-w-0">
                  <div class="flex items-center justify-between mb-1.5">
                    <div class="flex items-center gap-1.5 min-w-0 flex-1">
                      <CheckCircle2
                        v-if="upload.status === 'completed'"
                        class="size-3.5 text-primary shrink-0"
                      />
                      <AlertCircle
                        v-else-if="upload.status === 'error'"
                        class="size-3.5 text-destructive shrink-0"
                      />
                      <div
                        v-else
                        class="size-3.5 border-2 border-primary/60 border-t-transparent rounded-full animate-spin shrink-0"
                      />
                      <span class="truncate text-muted-foreground text-xs">{{ upload.fileName }}</span>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0 ml-2">
                      <span
                        v-if="upload.status === 'uploading'"
                        class="text-muted-foreground/70 font-mono text-[10px]"
                      >
                        {{ upload.progress }}%
                      </span>
                      <Button
                        v-if="upload.status === 'uploading'"
                        variant="ghost"
                        size="icon"
                        class="h-5 w-5 cursor-pointer"
                        @click.stop="handleCancel(upload.id)"
                      >
                        <X class="size-3" />
                      </Button>
                      <Button
                        v-if="upload.status === 'completed' || upload.status === 'error'"
                        variant="ghost"
                        size="icon"
                        class="h-5 w-5 cursor-pointer"
                        @click.stop="handleDismiss(upload.id)"
                      >
                        <X class="size-3" />
                      </Button>
                    </div>
                  </div>
                  <div
                    v-if="upload.status === 'uploading'"
                    class="h-1 bg-muted rounded-full overflow-hidden"
                  >
                    <div
                      class="h-full transition-all duration-200 bg-primary/60"
                      :style="{ width: `${upload.progress}%` }"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  </Transition>
</template>
