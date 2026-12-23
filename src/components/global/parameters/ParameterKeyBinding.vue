<template>
  <div class="keybinds-label">
    <iconify-icon :icon="icon" width="1.5rem" aria-hidden="true" />
    <slot></slot>
  </div>
  <div class="keybinds-key-wrapper">
    <div class="keybinds-key" :class="{ unset: keyBind?.key === '[unset]' }">
      <iconify-icon
        v-if="tryGetKeyRepresentation(keyBind?.key)"
        :icon="tryGetKeyRepresentation(keyBind?.key)"
        width="1.25rem"
      />
      <span v-else>{{ selected ? '.....' : keyBind?.key }}</span>
    </div>
    <LgvButton
      class="sm"
      :icon="selected ? 'mingcute:close-line' : 'mingcute:edit-2-line'"
      :a11y-label="$t('a11y.action_edit_keybind')"
      @click="$emit('toggle')"
    />
  </div>
</template>
<script setup lang="ts">
import LgvButton from '@lib/components/base/LgvButton.vue';
import type { IDBKeyBinding } from '@/dexie.config';

const $emit = defineEmits(['toggle']);
defineProps<{ keyBind?: IDBKeyBinding; selected: boolean; icon: string }>();

function tryGetKeyRepresentation(key?: string) {
  if (!key) {
    return undefined;
  }
  switch (key) {
    case 'ARROWUP':
      return 'mingcute:arrow-up-line';
    case 'ARROWRIGHT':
      return 'mingcute:arrow-right-line';
    case 'ARROWDOWN':
      return 'mingcute:arrow-down-line';
    case 'ARROWLEFT':
      return 'mingcute:arrow-left-line';
    default:
      return undefined;
  }
}
</script>

<style scoped lang="scss">
.keybind {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}
.keybinds-label {
  flex: 1;
  grid-column: 1;
  padding-right: 0.5rem;

  font-size: 0.875rem;
  font-weight: 500;
  word-wrap: anywhere;

  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.keybinds-key-wrapper {
  grid-column: 2;
  min-width: 0;
  justify-self: end;
  display: flex;
  gap: 8px;
}

.keybinds-key {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 6rem;
  min-height: 2rem;
  background: var(--lg-panel);
  border: 1px solid var(--lg-accent);
  border-radius: 0.25rem;
  font-weight: 600;
  padding: 0 0.5rem;
  &.unset {
    border-color: var(--lg-warn-active);
  }
}

:root[dir='rtl'] {
  .keybinds-label {
    padding-right: unset;
    padding-left: 0.5rem;
  }
}
</style>
