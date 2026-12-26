<template>
  <div
    ref="container"
    class="lgv resizable-container"
    :class="{ flipped: $props.flipped }"
    @pointermove="calculateResizeHandlePosition"
    @pointerup="isResizeHandleDragging = false"
  >
    <div ref="leftPanel" class="resizable-container__left" :style="{ width: leftPanelWidth, maxWidth: maxLeftWidth }">
      <slot name="left"></slot>
    </div>
    <button
      class="resizable-container-handle"
      @pointerdown="isResizeHandleDragging = true"
      @keydown.left="stepResizeHandlePosition('left')"
      @keydown.right="stepResizeHandlePosition('right')"
      :aria-label="$t('a11y.action_resize_horizontal')"
    >
      <span class="handle__inner"><iconify-icon icon="material-symbols:drag-handle" width="1.5rem" /></span>
    </button>
    <div class="resizable-container__right">
      <slot name="right"></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useDirection } from '@core/composables/direction.composable.ts';
import { useEventListener } from '@vueuse/core';
import { ref, useTemplateRef, type Ref } from 'vue';

const container = useTemplateRef('container');
const leftPanel = useTemplateRef('leftPanel');

const direction = useDirection();

const $props = withDefaults(defineProps<{ flipped?: boolean; startingLeftWidth?: string; maxLeftWidth?: string }>(), {
  flipped: false,
  maxLeftWidth: 'calc(100% - 6rem)',
});

const isResizeHandleDragging: Ref<boolean> = ref(false);
const leftPanelWidth: Ref<string | undefined> = ref<string | undefined>($props.startingLeftWidth);

useEventListener(window, 'pointerup', disableDragging);
useEventListener(window, 'pointermove', calculateResizeHandlePosition);

function disableDragging() {
  isResizeHandleDragging.value = false;
}

function calculateResizeHandlePosition($event: PointerEvent) {
  if (!isResizeHandleDragging.value) return;
  const containerRect = container.value!.getBoundingClientRect();
  let pointerRelativeX;
  switch (direction.value) {
    case 'ltr':
      pointerRelativeX = $props.flipped ? containerRect.right - $event.clientX : $event.clientX - containerRect.left;
      break;
    case 'rtl':
      pointerRelativeX = $props.flipped ? $event.clientX - containerRect.left : containerRect.right - $event.clientX;
      break;
  }
  leftPanelWidth.value = `clamp(6rem, ${pointerRelativeX}px, calc(100% - 6.375rem))`;
}

function stepResizeHandlePosition(stepDirection: 'left' | 'right') {
  const currentLeftPanelWidth = getComputedStyle(leftPanel.value!).width;
  const reducedClamp = `clamp(6rem, calc(${currentLeftPanelWidth} - 1rem), calc(100% - 6.375rem))`;
  const increasedClamp = `clamp(6rem, calc(${currentLeftPanelWidth} + 1rem), calc(100% - 6.375rem))`;
  const stepPredicates: (string | undefined)[] = [
    direction.value === 'ltr' && stepDirection === 'left' && !$props.flipped ? reducedClamp : undefined,
    direction.value === 'ltr' && stepDirection === 'right' && !$props.flipped ? increasedClamp : undefined,
    direction.value === 'ltr' && stepDirection === 'left' && $props.flipped ? increasedClamp : undefined,
    direction.value === 'ltr' && stepDirection === 'right' && $props.flipped ? reducedClamp : undefined,
    direction.value === 'rtl' && stepDirection === 'left' && !$props.flipped ? increasedClamp : undefined,
    direction.value === 'rtl' && stepDirection === 'right' && !$props.flipped ? reducedClamp : undefined,
    direction.value === 'rtl' && stepDirection === 'left' && $props.flipped ? reducedClamp : undefined,
    direction.value === 'rtl' && stepDirection === 'right' && $props.flipped ? increasedClamp : undefined,
  ];
  const matchingPredicateIndex = stepPredicates.findIndex((p) => !!p);
  if (matchingPredicateIndex < 0) {
    console.error(
      '<Lagrange> Could not run stepResizeHandlePosition, no action found for the given predicate parameters',
      [direction.value, stepDirection, $props.flipped],
    );
    return;
  }
  leftPanelWidth.value = stepPredicates[matchingPredicateIndex];
}
</script>

<style scoped lang="scss">
.resizable-container {
  user-select: none;
  overflow: hidden;
  min-width: 0;
  width: 100%;
  flex: 1 1 auto;

  display: flex;

  & > .resizable-container__left {
    position: relative;
    user-select: none;
    flex: 0 0 auto;
    min-width: 6rem;
    overflow-y: auto;
  }
  & > .resizable-container__right {
    position: relative;
    user-select: none;
    flex: 1 1 0;
    min-width: 6rem;
    overflow-y: auto;
  }

  & > .resizable-container-handle {
    flex-shrink: 0;
    position: relative;
    width: 3px;
    padding: 0;
    background: var(--lg-accent);
    border: none;
    color: white;

    display: flex;
    align-items: center;
    justify-content: center;

    .handle__bounding-box {
      z-index: 2;
      position: absolute;
      inset: 0 -1rem;
    }

    .handle__inner {
      z-index: 1;
      position: absolute;
      inset: auto -0.5rem;

      padding: 0.5rem 0;
      background: var(--lg-primary);
      border: var(--lg-var-border-width) solid var(--lg-accent);
      border-radius: 4px;

      display: flex;
      align-items: center;
      justify-content: center;

      & > iconify-icon {
        transform: rotate(90deg);
      }
    }

    &:hover {
      cursor: ew-resize;
    }
  }

  &.flipped {
    & > .resizable-container__left {
      order: 2;
    }
    & > .resizable-container-handle {
      order: 1;
    }
    & > .resizable-container__right {
      order: 0;
    }
  }
}
</style>
