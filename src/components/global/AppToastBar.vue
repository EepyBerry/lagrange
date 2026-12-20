<template>
  <div id="toast-bar" :aria-hidden="!isToastShown">
    <ToastElement :visible="isToastShown" :type="toastType" @close="closeToast">
      <span v-if="toastMessageRaw.length > 0">{{ $t(toastMessageRaw) }}</span>
    </ToastElement>
  </div>
</template>

<script setup lang="ts">
import type { OpenToastUIEvent } from '@core/composables/ui-event.types.ts';
import type { EditorMessageLevel } from '@core/types';
import ToastElement from '@components/global/elements/ToastElement.vue';
import { useUIEventListener } from '@core/composables/ui-event.composable.ts';
import { ref, type Ref } from 'vue';

const toastType: Ref<EditorMessageLevel> = ref('info');
const toastMessageRaw: Ref<string> = ref('');
const isToastShown: Ref<boolean> = ref(false);

useUIEventListener('toast', (evt: OpenToastUIEvent) => {
  showToast(evt.type, evt.translationKey, evt.timeoutMillis);
});

let timeoutId: NodeJS.Timeout | null = null;

function showToast(type: EditorMessageLevel, translationKey: string, millis: number) {
  if (timeoutId !== null) {
    // if a timeout is currently running, clear it
    clearTimeout(timeoutId);
    closeToast();
  }

  toastType.value = type;
  toastMessageRaw.value = translationKey;
  isToastShown.value = true;
  timeoutId = setTimeout(closeToast, millis);
}

function closeToast() {
  isToastShown.value = false;
  timeoutId = null;
}
</script>

<style scoped lang="scss">
#toast-bar {
  z-index: 10;
  position: fixed;
  inset: auto 1rem 4.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}
@media screen and (max-width: 1199px) {
  #toast-bar {
    inset: auto 0.5rem 3.75rem;
  }
}
@media screen and (max-width: 767px) {
  #toast-bar {
    inset: auto 0.5rem 1.5rem;
  }
}
</style>
