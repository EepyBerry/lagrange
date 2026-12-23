<template>
  <h1 class="a11y--visually-hidden">{{ $t('main.nav.editor') }}</h1>
  <EditorHeader
    @inspector-side-change="toggleInspectorSide"
    @inspector-ordering-change="toggleInspectorOrdering"
    @rename="patchMetaHead"
    @save="savePlanet"
    @copy="savePlanet(true)"
    @reset="resetPlanet"
    @extract-textures="exportPlanetTextures"
    @gltf="exportPlanet"
    @random="randPlanet"
  />

  <OverlayLoader :load="showSpinner" />
  <LgvResizableHContainer
    id="editor-root"
    startingLeftWidth="20rem"
    maxLeftWidth="30rem"
    :flipped="inspectorSide === 'right'"
  >
    <template #left>
      <EditorInspector :inspectorOrdering="inspectorOrdering" />
    </template>
    <template #right>
      <SVGGizmoPlanetEdition />
      <div ref="threeCanvasWrapper" id="scene-canvas__wrapper">
        <canvas ref="threeCanvas" id="scene-canvas" />
      </div>
      <SVGGizmoBorderNotch class="tl" />
      <SVGGizmoBorderNotch class="bl" />
      <SVGGizmoBorderNotch class="br" />
    </template>
  </LgvResizableHContainer>

  <!-- floating elements -->
  <FloatingColorPicker />

  <!-- dialogs -->
  <EditorInitErrorDialog ref="editorErrorDialogRef" @close="handleEditorInitError" />
  <WarnSaveDialog ref="warnSaveDialogRef" @save-confirm="saveAndRedirectToCodex" @confirm="redirectToCodex" />
  <ExportProgressDialog ref="exportProgressDialogRef" />
</template>

<script setup lang="ts">
import type { EditorInitErrorDialogExposes } from '@components/editor/dialogs/EditorInitErrorDialog.types.ts';
import type { ExportProgressDialogExposes } from '@components/editor/dialogs/ExportProgressDialog.types.ts';
import type { WarnSaveDialogExposes } from '@components/editor/dialogs/WarnSaveDialog.types.ts';
import type { OpenToastUIEvent } from '@core/composables/ui-event.types.ts';
import type { EditorBackendType } from '@core/types.ts';
import EditorInitErrorDialog from '@components/editor/dialogs/EditorInitErrorDialog.vue';
import ExportProgressDialog from '@components/editor/dialogs/ExportProgressDialog.vue';
import WarnSaveDialog from '@components/editor/dialogs/WarnSaveDialog.vue';
import EditorHeader from '@components/editor/EditorHeader.vue';
import EditorInspector from '@components/editor/inspector/EditorInspector.vue';
import OverlayLoader from '@components/global/elements/OverlayLoader.vue';
import FloatingColorPicker from '@components/global/floating/FloatingColorPicker.vue';
import SVGGizmoBorderNotch from '@components/global/svg/SVGGizmoBorderNotch.vue';
import SVGGizmoPlanetEdition from '@components/global/svg/SVGGizmoPlanetEdition.vue';
import { getGraphicsCapabilities } from '@core/capabilities/capabilities.ts';
import { useUIEventEmitter } from '@core/composables/ui-event.composable.ts';
import {
  bootstrapEditor,
  dollyCamera,
  exportPlanetPreview,
  exportPlanetToGLTF,
  extractPlanetTextures,
  randomizePlanet,
  resetPlanet,
  setInspectorOrdering,
  setInspectorSide,
  takePlanetScreenshot,
  unloadEditor,
  updateCameraRendering,
} from '@core/editor/editor.service.ts';
import { EDITOR_STATE, EditorStatusCode } from '@core/editor/state/editor.state';
import PlanetData from '@core/models/planet/planet-data.model.ts';
import { resetPlanetData } from '@core/models/planet/planet-data.utils.ts';
import * as DexieService from '@core/services/dexie.service';
import { regeneratePRNGIfNecessary } from '@core/utils/math-utils';
import LgvResizableHContainer from '@lib/components/layout/LgvResizableHContainer.vue';
import { useHead } from '@unhead/vue';
import { useElementSize, useEventListener, useResizeObserver } from '@vueuse/core';
import { nanoid } from 'nanoid';
import { onMounted, onUnmounted, ref, type Ref, toRaw, useTemplateRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router';
import { idb, type IDBPlanet, KeyBindingAction } from '@/dexie.config';

const route = useRoute();
const router = useRouter();
const i18n = useI18n();
const head = useHead({
  title: i18n.t('editor.$title') + ' · ' + i18n.t('main.$title'),
  meta: [{ name: 'description', content: 'Planet editor' }],
})!;

// Dialogs
const editorErrorDialogRef = useTemplateRef<EditorInitErrorDialogExposes>('editorErrorDialogRef');
const warnSaveDialogRef = useTemplateRef<WarnSaveDialogExposes>('warnSaveDialogRef');
const exportProgressDialogRef = useTemplateRef<ExportProgressDialogExposes>('exportProgressDialogRef');

// Layout
const inspectorSide: Ref<'left' | 'right'> = ref('left');
const inspectorOrdering: Ref<'standard' | 'flipped'> = ref('standard');

// Data
let loadedCorrectly = false;
const $planetEntityId: Ref<string> = ref('');
const $planetEntityPreviewDataURL: Ref<string | undefined> = ref('');

// THREE canvas/scene root
const threeCanvasWrapper = useTemplateRef('threeCanvasWrapper');
const threeCanvas = useTemplateRef('threeCanvas');
const threeCanvasSize = useElementSize(threeCanvasWrapper);
const showSpinner: Ref<boolean> = ref(true);

useResizeObserver(threeCanvasWrapper, (entries) => {
  if (!loadedCorrectly) return;
  updateCameraRendering(entries[0].contentRect.width, entries[0].contentRect.height);
});
useEventListener(window, 'keydown', onWindowKeydown);
useEventListener(window, 'beforeunload', onWindowBeforeUnload);

const toastEventEmitter = useUIEventEmitter<OpenToastUIEvent>('toast');

onMounted(initView);
onUnmounted(() => {
  if (!loadedCorrectly) return;
  unloadEditor();
});
onBeforeRouteLeave(() => {
  if (!EDITOR_STATE.value.planetEditedFlag) return true;
  warnSaveDialogRef.value?.open();
  return false;
});

async function initView() {
  const settings = await idb.settings.limit(1).first();

  // Set editor side immediately
  inspectorSide.value = settings!.inspectorSide;
  inspectorOrdering.value = settings!.inspectorOrdering;
  EDITOR_STATE.value.inspectorSide = settings!.inspectorSide;
  EDITOR_STATE.value.inspectorOrdering = settings!.inspectorOrdering;

  // Initialise with selected rendering backend (WebGL2/WebGPU)
  if (settings!.renderingBackend === 'webgpu') {
    await tryInitWithRenderingBackend('webgpu');
  } else {
    await tryInitWithRenderingBackend('webgl');
  }
}
async function tryInitWithRenderingBackend(backend: EditorBackendType) {
  const capabilities = getGraphicsCapabilities(backend);
  if (!capabilities.info.isAvailable) {
    showSpinner.value = false;
    if (backend === 'webgpu') {
      const errorMessage = capabilities.info.initError?.message ?? i18n.t('common.error.default_webgl_support');
      editorErrorDialogRef.value!.open(errorMessage, true);
    } else {
      const errorMessage = capabilities.info.initError?.message ?? i18n.t('common.error.default_webgpu_support');
      editorErrorDialogRef.value!.open(errorMessage);
    }
    return;
  }

  try {
    await loadPlanetAndInitEditor();
    loadedCorrectly = true;
    showSpinner.value = false;
  } catch (error) {
    EDITOR_STATE.value.status = EditorStatusCode.Error;
    if (error instanceof Error) {
      editorErrorDialogRef.value!.open(error, backend === 'webgpu');
    } else if (typeof error === 'string') {
      editorErrorDialogRef.value!.open(error);
    } else {
      editorErrorDialogRef.value!.open(i18n.t('common.error.default_unknown'));
    }
  }
}

async function saveAndRedirectToCodex() {
  await savePlanet();
  redirectToCodex();
}
function redirectToCodex() {
  EDITOR_STATE.value.planetEditedFlag = false; // set edit flag to false to force exit
  router.push('/');
}

async function handleEditorInitError(reloadWithFallback: boolean = false) {
  if (reloadWithFallback) {
    await DexieService.setRenderingBackendFallback();
    router.go(0);
  } else {
    redirectToCodex();
  }
}

async function loadPlanetAndInitEditor() {
  // https://stackoverflow.com/questions/3891641/regex-test-only-works-every-other-time
  if ((route.params.id as string) === 'new') {
    console.info('No planet ID found in the URL, assuming new planet');
    EDITOR_STATE.value.planetData = new PlanetData();
  } else {
    const idbPlanetData = await idb.planets.filter((p) => p.id === route.params.id).first();
    if (!idbPlanetData) {
      console.warn(`<Lagrange> Cannot find planet with ID: ${route.params.id}`);
      resetPlanetData(EDITOR_STATE.value.planetData);
      throw new Error(`Planet with ID [${route.params.id}] doesn't exist.`);
    }
    $planetEntityId.value = idbPlanetData.id;
    $planetEntityPreviewDataURL.value = idbPlanetData.preview;
    EDITOR_STATE.value.planetData = PlanetData.createFrom(idbPlanetData.data);
    console.info(
      `<Lagrange> Loaded planet [${EDITOR_STATE.value.planetData.planetName}] with ID: ${$planetEntityId.value}`,
    );
    console.debug(toRaw(EDITOR_STATE.value.planetData));
  }
  regeneratePRNGIfNecessary(true);
  patchMetaHead();

  await bootstrapEditor(
    threeCanvas.value!,
    threeCanvasSize.width.value,
    threeCanvasSize.height.value,
    globalThis.devicePixelRatio,
  );
}

// ------------------------------------------------------------------------------------------------

async function onWindowBeforeUnload(event: BeforeUnloadEvent) {
  if (EDITOR_STATE.value.planetEditedFlag) {
    event.preventDefault();
  }
}

async function onWindowKeydown(event: KeyboardEvent) {
  // Interrupt keybinds if a dialog is open,
  // or if the user has focus on an input or text area
  if (document.querySelector('dialog:modal')) {
    return;
  }
  const target = event.target as HTMLElement | null;
  const activeElement = document.activeElement as HTMLElement | null;
  if (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    activeElement instanceof HTMLInputElement ||
    activeElement instanceof HTMLTextAreaElement
  ) {
    return;
  }

  // Check keybinds for the associated action (ignore combinations)
  const keyBinds = await idb.keyBindings.toArray();
  const kb = keyBinds.find((k) => k.key === event.key.toUpperCase());
  if (!kb) return;
  if (event.shiftKey && kb.key !== 'SHIFT') return;
  if (event.ctrlKey && kb.key !== 'CONTROL') return;
  if (event.altKey && kb.key !== 'ALT') return;

  switch (kb.action) {
    case KeyBindingAction.ToggleLensFlare:
      EDITOR_STATE.value.planetData.lensFlareEnabled = !EDITOR_STATE.value.planetData.lensFlareEnabled;
      break;
    case KeyBindingAction.ToggleClouds:
      EDITOR_STATE.value.planetData.cloudsEnabled = !EDITOR_STATE.value.planetData.cloudsEnabled;
      break;
    case KeyBindingAction.ToggleAtmosphere:
      EDITOR_STATE.value.planetData.atmosphereEnabled = !EDITOR_STATE.value.planetData.atmosphereEnabled;
      break;
    case KeyBindingAction.ToggleBiomes:
      EDITOR_STATE.value.planetData.biomesEnabled = !EDITOR_STATE.value.planetData.biomesEnabled;
      break;
    case KeyBindingAction.TakeScreenshot: {
      await takePlanetScreenshot();
      break;
    }
    case KeyBindingAction.StepDollyIn: {
      dollyCamera('in');
      break;
    }
    case KeyBindingAction.StepDollyOut: {
      dollyCamera('out');
      break;
    }
  }
}

function patchMetaHead() {
  head!.patch({ title: `[${EDITOR_STATE.value.planetData.planetName}]` + ' · ' + i18n.t('main.$title') });
}

// ------------------------------------------------------------------------------------------------
async function toggleInspectorSide(side: 'left' | 'right') {
  inspectorSide.value = side;
  await setInspectorSide(side);
}
async function toggleInspectorOrdering(ordering: 'standard' | 'flipped') {
  inspectorOrdering.value = ordering;
  await setInspectorOrdering(ordering);
}

async function randPlanet() {
  showSpinner.value = true;
  await randomizePlanet();
  showSpinner.value = false;
}

async function savePlanet(asCopy: boolean = false) {
  showSpinner.value = true;
  EDITOR_STATE.value.planetEditedFlag = false;

  // -------- Generate planet preview -------- //
  const previewDataString = await exportPlanetPreview();

  // ----------- Save planet data ------------ //
  console.debug(toRaw(EDITOR_STATE.value.planetData));
  const localData = toRaw(JSON.stringify(EDITOR_STATE.value.planetData));
  const planetId = asCopy ? nanoid() : $planetEntityId.value.length > 0 ? $planetEntityId.value : nanoid();
  const idbData: IDBPlanet = {
    id: planetId,
    version: '2',
    data: JSON.parse(localData),
    preview: previewDataString.length > 0 ? previewDataString : $planetEntityPreviewDataURL.value,
  };
  await idb.planets.put(idbData, idbData.id);
  $planetEntityId.value = idbData.id;

  showSpinner.value = false;
  router.replace(`/planet-editor/${idbData.id}`);
  if (previewDataString.length > 0) {
    toastEventEmitter.emit({
      type: 'success',
      translationKey: 'toast.save_success',
      timeoutMillis: 3000,
    });
  } else {
    toastEventEmitter.emit({
      type: 'warn',
      translationKey: 'toast.save_partial_no_preview',
      timeoutMillis: 3000,
    });
  }
}

function exportPlanetTextures() {
  exportProgressDialogRef.value!.open('textures');
  extractPlanetTextures(exportProgressDialogRef.value!);
}

function exportPlanet() {
  exportProgressDialogRef.value!.open('gltf');
  exportPlanetToGLTF(exportProgressDialogRef.value!);
}
</script>

<style lang="scss">
#editor-header {
  position: absolute;
  .view-header-controls {
    gap: 0;
  }
}

#editor-root {
  flex: 1;
  overflow: hidden;

  #scene-canvas__wrapper {
    position: relative;
    width: 100%;
    height: 100%;
    min-width: 0;
    min-height: 0;
    overflow: hidden;

    #scene-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      background: transparent;
    }
  }
}
</style>
