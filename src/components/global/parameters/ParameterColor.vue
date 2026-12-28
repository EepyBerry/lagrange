<template>
  <p>
    <slot>ParameterName</slot>
  </p>
  <LgvButton
    ref="anchorRef"
    class="action-edit-color sm"
    :style="{ backgroundColor: `#${lgColor?.getHexString()}` }"
    @click="openColorPicker"
  ></LgvButton>
</template>

<script setup lang="ts">
import type { ColorPickedUIEvent, OpenColorPickerUIEvent } from '@core/composables/ui-event.types.ts';
import type { Placement } from '@floating-ui/vue';
import { useDirection } from '@core/composables/direction.composable.ts';
import { useUIEventEmitter, useUIEventListener } from '@core/composables/ui-event.composable.ts';
import { EDITOR_STATE } from '@core/editor/state/editor.state.ts';
import { nanoid } from 'nanoid';
import { Color } from 'three';
import { useTemplateRef } from 'vue';

const lgColor = defineModel<Color>();
const $emit = defineEmits(['update:modelValue']);

const correlationId: string = nanoid();
const anchorRef = useTemplateRef<HTMLButtonElement>('anchorRef');
const direction = useDirection();

const colorPickerEmitter = useUIEventEmitter<OpenColorPickerUIEvent>('color-picker');
useUIEventListener<ColorPickedUIEvent>('color-picked', correlateAndSetColor);

function openColorPicker() {
  let panelPlacementX;
  switch (direction.value) {
    case 'ltr':
      panelPlacementX = EDITOR_STATE.value.inspectorSide === 'left' ? 'right' : 'left';
      break;
    case 'rtl':
      panelPlacementX = EDITOR_STATE.value.inspectorSide === 'left' ? 'left' : 'right';
      break;
  }
  const panelPlacementY = EDITOR_STATE.value.inspectorOrdering === 'standard' ? 'end' : 'start';

  colorPickerEmitter.emit({
    correlationId: correlationId,
    alphaChannel: 'hide',
    anchor: anchorRef.value!,
    initColor: lgColor.value ?? new Color(0xffffff),
    placement: `${panelPlacementX}-${panelPlacementY}` as Placement,
  });
}

function correlateAndSetColor(evt: ColorPickedUIEvent) {
  if (evt.correlationId !== correlationId) return;
  const hex = evt.colorChangeDetail.color.toString({ format: 'hex', collapse: false, alpha: false });
  lgColor.value?.set(hex);
  // note: changing the components doesn't trigger an update event, so we fire it manually
  $emit('update:modelValue', lgColor.value);
}
</script>

<style scoped lang="scss">
p {
  font-size: 0.875rem;
  font-weight: 500;
}

button.action-edit-color {
  width: 100%;
  border-radius: 2px;
  border: 1px solid var(--lg-accent);
  box-shadow: none;
  cursor: pointer;
}
</style>
