<template>
  <LgvButton
    :id="$props.anchor.id"
    ref="anchorRef"
    class="floating-anchor"
    :variant="$props.anchor.variant"
    :icon="$props.anchor.icon"
    :icon-width="$props.anchor.iconWidth"
    :class="[$props.anchor.class, $isOpen ? 'active' : '']"
    :style="$props.anchor.style"
    :a11y-label="$props.anchor.a11yLabel"
    @click="setPanelVisibility(!$isOpen)"
  />
  <Teleport to="body">
    <div :id="$props.panel.id" class="lgv floating-panel" ref="floatingRef" :style="floatingStyles">
      <slot></slot>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { autoUpdate, type Middleware, type Placement, useFloating } from '@floating-ui/vue';
import LgvButton from '@lib/components/base/LgvButton.vue';
import { onClickOutside, onKeyDown } from '@vueuse/core';
import { useTemplateRef } from 'vue';

const $isOpen = defineModel<boolean>();
const $props = defineProps<{
  anchor: {
    id?: string;
    variant?: string;
    class?: string;
    style?: string | object;
    icon?: string;
    iconWidth?: string;
    a11yLabel: string;
  };
  panel: {
    id: string;
  };
  placement: Placement;
  middleware: Middleware[];
}>();

const anchorRef = useTemplateRef('anchorRef');
const floatingRef = useTemplateRef('floatingRef');
const { floatingStyles } = useFloating(anchorRef, floatingRef, {
  whileElementsMounted: autoUpdate,
  open: $isOpen,
  placement: $props.placement,
  middleware: $props.middleware,
});

onKeyDown('Escape', () => setPanelVisibility(false));
onClickOutside(floatingRef, () => setPanelVisibility(false), { ignore: [anchorRef] });

function setPanelVisibility(value: boolean) {
  $isOpen.value = value;
  floatingRef.value!.style.visibility = value ? 'visible' : 'hidden';
}
</script>

<style lang="scss">
.floating-panel {
  z-index: 5;
  $corner-length: 8px;
  position: absolute;
  visibility: hidden; // will be overridden
  background: var(--lg-panel);
  border: 1px solid var(--lg-accent);
  border-radius: 2px;
  display: flex;
  flex-direction: column;
  justify-content: center;

  &.color-picker {
    z-index: 10;
    visibility: visible;
    padding: 0;
  }

  .floating-panel-content {
    display: flex;
    align-items: center;
    gap: 1rem;

    label {
      font-size: 1rem;
      font-weight: 300;
    }
    input {
      flex-grow: 1;
    }
  }

  .floating-panel-actions {
    display: flex;
    gap: 0.5rem;
    width: 100%;

    & > button {
      flex: 1 1 auto;
      text-align: center;
    }
  }

  & > button.lgv,
  & > button.lgv[variant='dark'],
  & > button.lgv[variant='icon'] {
    width: 100%;
    border: none;
    padding: 0 0.5rem;
    justify-content: flex-start;
  }
}

@media screen and (max-width: 1023px) {
  .floating-panel {
    .floating-panel-content {
      input {
        height: 2rem;
        font-size: 1rem;
      }
    }

    button {
      height: 2.5rem;
    }
    button.dark {
      font-size: 1rem;
      height: 2.5rem;
    }
  }
}
</style>
