<template>
  <LgvFloatingPanel
    ref="floatingPanelRef"
    :panel-id="floatingParams.panelId"
    :anchor="floatingParams.anchor"
    :placement="floatingParams.placement"
    :middleware="floatingParams.middleware"
    @close="colorPickerClosedEmitter.emit({ correlationId: pickerAnchorCorrelationId })"
  >
    <ColorPicker
      default-format="hex"
      :visible-formats="['hex']"
      :alpha-channel="pickerAlphaMode"
      :color="pickerInitColor"
      @color-change="setColor($event)"
    >
      <template #hue-range-input-label>
        <span class="a11y--visually-hidden"></span>
      </template>
      <template #alpha-range-input-label>
        <span class="a11y--visually-hidden"></span>
      </template>
    </ColorPicker>
  </LgvFloatingPanel>
</template>

<script setup lang="ts">
import type {
  ColorPickerClosedUIEvent,
  ColorPickedUIEvent,
  OpenColorPickerUIEvent,
} from '@core/composables/ui-event.types.ts';
import type { LgvFloatingPanelParams } from '@lib/components/floating/LgvFloatingPanel.types.ts';
import { useUIEventEmitter, useUIEventListener } from '@core/composables/ui-event.composable.ts';
import { offset, shift } from '@floating-ui/vue';
import LgvFloatingPanel from '@lib/components/floating/LgvFloatingPanel.vue';
import { nextTick, type Ref, ref, useTemplateRef } from 'vue';
import { type ColorChangeDetail, ColorPicker } from 'vue-accessible-color-picker';

const floatingPanelRef = useTemplateRef('floatingPanelRef');
const floatingParams: Ref<LgvFloatingPanelParams> = ref({
  panelId: 'color-picker',
  anchor: undefined,
  placement: 'right-end',
  middleware: [offset(8), shift({ padding: 8 })],
});
const pickerAlphaMode: Ref<'hide' | 'show'> = ref('hide');
const pickerInitColor: Ref<string> = ref('');
const pickerAnchorCorrelationId: Ref<string> = ref('');

useUIEventListener<OpenColorPickerUIEvent>('color-picker', openPicker);
const colorPickedEmitter = useUIEventEmitter<ColorPickedUIEvent>('color-picked');
const colorPickerClosedEmitter = useUIEventEmitter<ColorPickerClosedUIEvent>('floating-closed');

async function openPicker(evt: OpenColorPickerUIEvent) {
  pickerAnchorCorrelationId.value = evt.correlationId;
  pickerAlphaMode.value = evt.alphaChannel ?? 'hide';
  pickerInitColor.value = '#' + (evt.initColor.getHexString() ?? 'ffffff');

  floatingParams.value.anchor = evt.anchor;
  floatingParams.value.placement = evt.placement ?? floatingParams.value.placement;
  floatingParams.value.middleware = evt.middleware ?? floatingParams.value.middleware;
  await nextTick(() => floatingPanelRef.value?.setPanelVisibility(true));
}

function setColor(detail: ColorChangeDetail): void {
  colorPickedEmitter.emit({ correlationId: pickerAnchorCorrelationId.value, colorChangeDetail: detail });
}
</script>

<style scoped lang="scss"></style>
