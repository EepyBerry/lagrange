<template>
  <p>
    <slot>ParameterName</slot>
  </p>
  <div class="color-ramp-header">
    <div ref="htmlColorRamp" class="color-ramp" @click="togglePanel">
      <template v-for="step of lgColorRamp?.steps" :key="step.id">
        <span ref="htmlColorSteps" class="color-step" :style="{ left: `${step.factor * 100}%` }"> </span>
      </template>
      <div v-show="mode === 'rgba'" ref="htmlAlphaRamp" class="alpha-indicator__ramp" />
    </div>
    <LgvButton
      variant="dark"
      class="sm"
      :icon="isColorRampTableOpen ? 'mingcute:down-fill' : 'mingcute:right-fill'"
      :a11y-label="$t('a11y.action_edit_ramp')"
      @click="togglePanel"
    />
  </div>
  <!-- color ramp elements -->
  <table v-show="isColorRampTableOpen" class="color-ramp-table">
    <tr v-for="step of lgColorRamp?.steps" :key="step.id">
      <td class="action">
        <LgvButton
          v-if="mode !== 'opacity'"
          variant="icon"
          class="sm warn"
          icon="mingcute:delete-2-line"
          :disabled="currentCorrelationId === step.id || (lgColorRamp?.steps.length ?? 0) <= 1"
          :a11y-label="$t('a11y.action_open_colorpanel')"
          @click="removeStep(step.id)"
        />
      </td>
      <td>
        <div class="factor-wrapper">
          <span></span>
          <InputSliderElement
            :id="step.id"
            ref="htmlFactorInputs"
            v-model="step.factor"
            class="wrapper-input"
            :min="0"
            :max="1"
            :step="0.001"
            :aria-label="$t('a11y.editor_generic_input')"
            @input="updateStepFactor(step.id, $event)"
          />
        </div>
      </td>
      <td>
        <LgvButton
          :id="step.id"
          ref="stepAnchorRef"
          class="action-edit-color sm"
          :style="{ backgroundColor: `#${step.color.getHexString()}` }"
          @click="openColorPicker(step.id)"
        >
          <div
            v-show="mode === 'rgba'"
            class="alpha-indicator__color"
            :style="{ background: alphaToGrayscale(step.alpha, true) }"
          />
        </LgvButton>
      </td>
    </tr>
    <tr v-if="['rgb', 'rgba'].includes(mode ?? 'rgb')">
      <td colspan="4">
        <div class="add-step">
          <LgvButton class="sm" icon="ph:plus" @click="addStep()">
            {{ $t('editor.$action_add') }}
          </LgvButton>
          <LgvButton class="sm" icon="mingcute:numbers-09-sort-ascending-line" @click="sortSteps()">
            {{ $t('editor.$action_sort') }}
          </LgvButton>
        </div>
      </td>
    </tr>
  </table>
</template>

<script setup lang="ts">
import type { ColorPickedUIEvent, OpenColorPickerUIEvent } from '@core/composables/ui-event.types.ts';
import InputSliderElement from '@components/global/elements/InputSliderElement.vue';
import { useUIEventEmitter, useUIEventListener } from '@core/composables/ui-event.composable.ts';
import { EDITOR_STATE } from '@core/editor/state/editor.state.ts';
import { ColorRamp } from '@core/models/planet/color-ramp.model.ts';
import { alphaToGrayscale, colorRampToStyle } from '@core/utils/render-utils';
import LgvButton from '@lib/components/base/LgvButton.vue';
import { onMounted, ref, useTemplateRef, watch, type Ref, type ComponentPublicInstance } from 'vue';

const lgColorRamp = defineModel<ColorRamp>();
const $props = defineProps<{ mode?: 'rgb' | 'rgba' | 'opacity' }>();

const htmlColorRamp = useTemplateRef<HTMLElement>('htmlColorRamp');
const htmlAlphaRamp = useTemplateRef<HTMLElement>('htmlAlphaRamp');
const stepAnchors = useTemplateRef<ComponentPublicInstance[]>('stepAnchorRef');

const isColorRampTableOpen = ref(false);
const currentAnchorRef = ref<HTMLElement | undefined>(undefined);
const currentCorrelationId: Ref<string> = ref('');

const colorPickerEmitter = useUIEventEmitter<OpenColorPickerUIEvent>('color-picker');
useUIEventListener<ColorPickedUIEvent>('color-picked', correlateAndSetColor);

onMounted(() => updateRamp());
watch(
  () => lgColorRamp.value?.hash,
  () => updateRamp(),
);

function updateRamp() {
  if (!lgColorRamp.value) return;
  const rampStyle = colorRampToStyle(lgColorRamp.value!);
  htmlColorRamp.value!.style.background = rampStyle.color;
  htmlAlphaRamp.value!.style.background = rampStyle.alpha;
}

function togglePanel(): void {
  isColorRampTableOpen.value = !isColorRampTableOpen.value;
}

function openColorPicker(stepId: string) {
  const step = lgColorRamp.value!.getStep(stepId);
  if (!step) return;

  currentAnchorRef.value = stepAnchors.value!.find((el) => el.$el.id === stepId)?.$el ?? undefined;
  currentCorrelationId.value = step.id;

  const panelPlacementX = EDITOR_STATE.value.inspectorSide === 'left' ? 'right' : 'left';
  const panelPlacementY = EDITOR_STATE.value.inspectorOrdering === 'standard' ? 'end' : 'start';
  colorPickerEmitter.emit({
    correlationId: stepId,
    alphaChannel: $props.mode === 'rgba' ? 'show' : 'hide', // 'opacity' mode is RGB-only
    anchor: currentAnchorRef.value!,
    initColor: step.color,
    placement: `${panelPlacementX}-${panelPlacementY}`,
  });
}

function correlateAndSetColor(evt: ColorPickedUIEvent) {
  if (evt.correlationId !== currentCorrelationId.value) return;
  const step = lgColorRamp.value!.getStep(currentCorrelationId.value);

  const hex = evt.colorChangeDetail.color.toString({ format: 'hex', collapse: false, alpha: false });
  const alpha = $props.mode === 'rgba' ? Number.parseFloat(evt.colorChangeDetail.color.alpha.toFixed(2)) : 1;
  lgColorRamp.value?.updateStep(step.id, { color: hex, alpha });
  updateRamp();
}

// Step operations

function sortSteps() {
  lgColorRamp.value?.sortSteps();
  setTimeout(updateRamp, 20);
}

function addStep() {
  lgColorRamp.value?.addStep();
  setTimeout(updateRamp, 20);
}

function removeStep(id: string) {
  if ((lgColorRamp.value?.steps.length ?? 0) <= 1) return;
  lgColorRamp.value?.removeStep(id);
  updateRamp();
}

function updateStepFactor(id: string, e: Event) {
  const htmlInput = e.target as HTMLInputElement;
  if (Number.isNaN(htmlInput.valueAsNumber)) {
    return;
  }
  lgColorRamp.value?.updateStep(id, { factor: htmlInput.valueAsNumber });
  updateRamp();
}
</script>

<style scoped lang="scss">
p {
  grid-column: span 2;
  font-size: 0.875rem;
  font-weight: 500;
}
.color-ramp-header {
  grid-column: span 2;
  width: 100%;
  white-space: nowrap;

  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;

  & > .color-ramp {
    position: relative;
    height: 2rem;
    border: 1px solid var(--lg-accent);
    width: 100%;
    overflow: hidden;
    cursor: pointer;

    & > .color-step {
      position: absolute;
      z-index: 1;
      top: 0;
      bottom: 0;
      border-left: 1px solid var(--lg-accent);
      border-right: 1px solid var(--lg-accent);
      background: white;
      width: 4px;
    }
  }
}
.color-ramp-table {
  grid-column: span 2;
  width: 100%;
  border-spacing: 0.5rem 0.125rem;
  padding: 0.375rem 0;

  border-radius: 2px;
  border: 1px solid var(--lg-accent);
  background: var(--lg-panel);

  td {
    text-align: end;
  }
  .factor-wrapper {
    font-size: 0.875rem;
    display: flex;
    justify-content: space-between;
    flex: 1;
    .wrapper-input {
      flex: 1;
      & > :deep(.input-wrapper-slider) {
        flex: 1;
        input {
          flex: 1;
        }
      }
    }
  }
  .color-wrapper {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 0.5rem;
    height: 100%;
    justify-self: end;
  }
  .action-edit-color {
    position: relative;
    display: inline-flex;
    align-self: center;
    border-radius: 2px;
    border: 1px solid var(--lg-accent);
    box-shadow: none;
    cursor: pointer;
  }
  .add-step {
    margin-top: 0.5rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    & > button {
      flex: 1;
    }
  }

  input {
    text-align: end;
  }
  input:not([type='checkbox'], [type='radio']) {
    width: 3rem;
  }
}

.floating.color-picker {
  z-index: 10;
  visibility: visible;
  padding: 0;
}

.alpha-indicator__ramp,
.alpha-indicator__color {
  position: absolute;
  inset: auto 0 0;
  height: 4px;
  border-top: 1px solid var(--lg-input);
}

button.edit {
  border: none;
  border-radius: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 2rem;

  .icon {
    color: white;
    padding: 4px;
  }
}

@media screen and (max-width: 1023px) {
  .color-ramp-table {
    border-spacing: 0.5rem;
    font-size: 1rem;
  }
}
</style>
