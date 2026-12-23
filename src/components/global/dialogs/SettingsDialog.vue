<template>
  <LgvDialog
    id="dialog-settings"
    ref="dialogRef"
    :show-title="true"
    :closeable="true"
    :aria-label="$t('a11y.dialog_settings')"
    @close="handleClose()"
  >
    <template #title>
      <iconify-icon class="accent" icon="mingcute:settings-3-line" width="1.5rem" aria-hidden="true" />
      {{ $t('dialog.settings.$title') }}
    </template>
    <template #content>
      <div id="settings-container">
        <LgvCollapsibleSection id="section-general" icon="mingcute:tool-line" expand>
          <template #title>{{ $t('dialog.settings.general') }}</template>
          <template #content>
            <ParameterGrid>
              <ParameterDivider />
              <!-- cat mode toggle -->
              <ParameterSelect v-if="EXTRAS_CAT_MODE" id="language-cat" v-model="catModeOverride" disabled>
                {{ $t('dialog.settings.general_language') }}
                <template #options>
                  <option value="en-UwU" selected>Uwuish [en-UwU]</option>
                </template>
              </ParameterSelect>
              <ParameterSelect v-else id="language" v-model="appSettings.locale">
                {{ $t('dialog.settings.general_language') }}:
                <template #options>
                  <option value="en-US">English [en-US]</option>
                  <option value="fr-FR">Français [fr-FR]</option>
                  <option value="de-DE">Deutsch [de-DE]</option>
                  <option value="_" disabled>{{ $t('common.more_coming_soon') }}</option>
                </template>
              </ParameterSelect>
              <ParameterSelect id="settings-font" v-model="appSettings.font">
                {{ $t('dialog.settings.general_font') }}:
                <template #options>
                  <option value="default">{{ $t('dialog.settings.general_font_default') }}</option>
                  <option value="retro">{{ $t('dialog.settings.general_font_retro') }}</option>
                  <option value="monospace">{{ $t('dialog.settings.general_font_monospace') }}</option>
                  <option value="lowvision">{{ $t('dialog.settings.general_font_lowvision') }}</option>
                  <option value="dyslexia">{{ $t('dialog.settings.general_font_dyslexia') }}</option>
                </template>
              </ParameterSelect>
              <ParameterRadio>
                <template #title> {{ $t('dialog.settings.general_theme') }}: </template>
                <template #options>
                  <ParameterRadioOption
                    :inputId="'0'"
                    v-model="appSettings.theme"
                    name="theme-select"
                    value="default"
                    icon="majesticons:comet"
                    :button-aria-label="$t('a11y.general_theme_default')"
                  >
                    {{ $t('dialog.settings.general_theme_default') }}
                  </ParameterRadioOption>
                  <ParameterRadioOption
                    :inputId="'1'"
                    v-model="appSettings.theme"
                    name="theme-select"
                    value="supernova"
                    icon="ph:star-four"
                    :button-aria-label="$t('a11y.general_theme_supernova')"
                  >
                    {{ $t('dialog.settings.general_theme_supernova') }}
                  </ParameterRadioOption>
                  <ParameterRadioOption
                    :inputId="'2'"
                    v-model="appSettings.theme"
                    name="theme-select"
                    value="voyager"
                    icon="hugeicons:satellite-02"
                    :button-aria-label="$t('a11y.general_theme_voyager')"
                  >
                    {{ $t('dialog.settings.general_theme_voyager') }}
                  </ParameterRadioOption>
                </template>
              </ParameterRadio>
              <ParameterDivider />
              <ParameterCheckbox
                id="settings-init"
                v-model="appSettings.showInitDialog"
                :true-value="true"
                :false-value="false"
              >
                {{ $t('dialog.settings.general_init_dialog') }}:
              </ParameterCheckbox>
            </ParameterGrid>
          </template>
        </LgvCollapsibleSection>

        <LgvCollapsibleSection id="section-editor" icon="ph:planet">
          <template #title>
            {{ $t('dialog.settings.editor') }}
          </template>
          <template #content>
            <div class="settings-editor">
              <ParameterGrid>
                <ParameterSlider
                  id="settings-fov"
                  :modelValue="appSettings.cameraFOV"
                  @update:modelValue="
                    appSettings.cameraFOV = $event as number;
                    setCameraFOV($event as number);
                  "
                  :min="30"
                  :max="90"
                >
                  {{ $t('dialog.settings.editor_fov') }}
                </ParameterSlider>
                <ParameterSelect
                  :id="'skybox'"
                  :modelValue="appSettings.skybox"
                  @update:modelValue="
                    appSettings.skybox = $event as SkyboxName;
                    swapEditorSkybox();
                  "
                >
                  {{ $t('dialog.settings.editor_skybox') }}:
                  <template #options>
                    <option value="deepspace">{{ $t('dialog.settings.editor_skybox_deepspace') }}</option>
                    <option value="crimsonquadrant">{{ $t('dialog.settings.editor_skybox_crimsonquadrant') }}</option>
                    <option value="embergreenexpanse">
                      {{ $t('dialog.settings.editor_skybox_embergreenexpanse') }}
                    </option>
                    <option value="shiningstars">{{ $t('dialog.settings.editor_skybox_shiningstars') }}</option>
                    <option value="jadenebula">
                      {{ $t('dialog.settings.editor_skybox_jadenebula') }}
                    </option>
                    <option value="edgeoftheuniverse">
                      {{ $t('dialog.settings.editor_skybox_edgeoftheuniverse') }}
                    </option>
                    <option value="chromakey">
                      {{ $t('dialog.settings.editor_skybox_chromakey') }}
                    </option>
                  </template>
                </ParameterSelect>
                <ParameterDivider bordered />
                <ParameterRadio>
                  <!-- eslint-disable-next-line vue/no-v-html -->
                  <template #title><span v-html="$t('dialog.settings.editor_rendering_backend')"></span>:</template>
                  <template #options>
                    <ParameterRadioOption
                      :inputId="'webgl'"
                      v-model="appSettings.renderingBackend"
                      name="rendering-backend-select"
                      :value="'webgl'"
                      :button-aria-label="$t('a11y.editor_rendering_backend_webgl')"
                    >
                      <iconify-icon class="icon" icon="simple-icons:webgl" width="2rem" aria-hidden="true" />
                      {{ $t('dialog.settings.editor_rendering_backend_webgl') }}
                    </ParameterRadioOption>
                    <ParameterRadioOption
                      :inputId="'webgpu'"
                      v-model="appSettings.renderingBackend"
                      name="rendering-backend-select"
                      :value="'webgpu'"
                      :button-aria-label="$t('a11y.editor_rendering_backend_webgpu')"
                      :disabled="!getGraphicsCapabilities('webgpu').info.isAvailable"
                    >
                      <iconify-icon class="icon" icon="simple-icons:webgpu" width="1.5rem" aria-hidden="true" />
                      {{ $t('dialog.settings.editor_rendering_backend_webgpu') }}
                    </ParameterRadioOption>
                  </template>
                </ParameterRadio>
                <LgvNotification :type="appSettings.renderingBackend === 'webgl' ? 'info' : 'warn'">
                  {{
                    appSettings.renderingBackend === 'webgl'
                      ? $t('dialog.settings.editor_rendering_backend_webgl_notification')
                      : $t('dialog.settings.editor_rendering_backend_webgpu_notification')
                  }}
                </LgvNotification>
                <LgvNotification v-if="!getGraphicsCapabilities('webgpu').info.isAvailable" type="warn">
                  {{ $t('dialog.settings.editor_rendering_backend_webgpu_unavailable') }}
                </LgvNotification>
                <ParameterDivider bordered />
                <ParameterRadio>
                  <template #title> {{ $t('dialog.settings.editor_baking_resolution') }}: </template>
                  <template #options>
                    <ParameterRadioOption
                      :inputId="'256'"
                      v-model="appSettings.bakingResolution"
                      name="baking-res-select"
                      :value="256"
                      :button-aria-label="$t('a11y.editor_baking_resolution_256')"
                      :disabled="getGraphicsCapabilities(appSettings.renderingBackend).maxTextureSize < 512"
                      >256</ParameterRadioOption
                    >
                    <ParameterRadioOption
                      :inputId="'512'"
                      v-model="appSettings.bakingResolution"
                      name="baking-res-select"
                      :value="512"
                      :button-aria-label="$t('a11y.editor_baking_resolution_512')"
                      :disabled="getGraphicsCapabilities(appSettings.renderingBackend).maxTextureSize < 1024"
                      >512</ParameterRadioOption
                    >
                    <ParameterRadioOption
                      :inputId="'1024'"
                      v-model="appSettings.bakingResolution"
                      name="baking-res-select"
                      :value="1024"
                      :button-aria-label="$t('a11y.editor_baking_resolution_1k')"
                      :disabled="getGraphicsCapabilities(appSettings.renderingBackend).maxTextureSize < 2048"
                      >1024</ParameterRadioOption
                    >
                    <ParameterRadioOption
                      :inputId="'2048'"
                      v-model="appSettings.bakingResolution"
                      name="baking-res-select"
                      :value="2048"
                      :button-aria-label="$t('a11y.editor_baking_resolution_2k')"
                      :disabled="getGraphicsCapabilities(appSettings.renderingBackend).maxTextureSize < 4096"
                      >2048</ParameterRadioOption
                    >
                    <ParameterRadioOption
                      :inputId="'4096'"
                      v-model="appSettings.bakingResolution"
                      name="baking-res-select"
                      :value="4096"
                      :button-aria-label="$t('a11y.editor_baking_resolution_4k')"
                      :disabled="getGraphicsCapabilities(appSettings.renderingBackend).maxTextureSize < 8192"
                      >4096</ParameterRadioOption
                    >
                    <ParameterRadioOption
                      :inputId="'8192'"
                      v-model="appSettings.bakingResolution"
                      name="baking-res-select"
                      :value="8192"
                      :button-aria-label="$t('a11y.editor_baking_resolution_8k')"
                      :disabled="getGraphicsCapabilities(appSettings.renderingBackend).maxTextureSize < 16384"
                      >8192</ParameterRadioOption
                    >
                  </template>
                </ParameterRadio>
                <ParameterCheckbox
                  id="settings-baking-pixelize"
                  v-model="appSettings.bakingPixelize"
                  :true-value="true"
                  :false-value="false"
                >
                  {{ $t('dialog.settings.editor_baking_pixelize') }}:
                </ParameterCheckbox>
              </ParameterGrid>
            </div>
          </template>
        </LgvCollapsibleSection>

        <LgvCollapsibleSection id="section-keybinds" icon="mingcute:hotkey-line">
          <template #title>
            {{ $t('common.keybinds.$title') }}
          </template>
          <template #content>
            <ParameterGrid>
              <ParameterCheckbox
                id="settings-camera-mouse-controls"
                true-value="inverted"
                false-value="standard"
                :modelValue="appSettings.cameraMouseControlsScheme"
                @update:modelValue="
                  appSettings.cameraMouseControlsScheme = $event as CameraMouseControlsScheme;
                  updateCameraMouseControlsScheme();
                "
              >
                {{ $t('common.keybinds.camera_mouse_controls') }}:
              </ParameterCheckbox>
              <ParameterDivider bordered />
              <ParameterKeyBinding
                icon="mingcute:zoom-in-line"
                :key-bind="getKeybind(keyBinds, KeyBindingAction.StepDollyIn)"
                :selected="selectedAction === KeyBindingAction.StepDollyIn"
                @toggle="toggleAction(KeyBindingAction.StepDollyIn)"
              >
                {{ $t('common.keybinds.step_dolly_in') }}
              </ParameterKeyBinding>
              <ParameterKeyBinding
                icon="mingcute:zoom-out-line"
                :key-bind="getKeybind(keyBinds, KeyBindingAction.StepDollyOut)"
                :selected="selectedAction === KeyBindingAction.StepDollyOut"
                @toggle="toggleAction(KeyBindingAction.StepDollyOut)"
              >
                {{ $t('common.keybinds.step_dolly_out') }}
              </ParameterKeyBinding>
              <ParameterDivider bordered />
              <ParameterKeyBinding
                icon="mingcute:sun-line"
                :key-bind="getKeybind(keyBinds, KeyBindingAction.ToggleLensFlare)"
                :selected="selectedAction === KeyBindingAction.ToggleLensFlare"
                @toggle="toggleAction(KeyBindingAction.ToggleLensFlare)"
              >
                {{ $t('common.keybinds.lensflare') }}
              </ParameterKeyBinding>
              <ParameterKeyBinding
                icon="mingcute:mountain-2-line"
                :key-bind="getKeybind(keyBinds, KeyBindingAction.ToggleBiomes)"
                :selected="selectedAction === KeyBindingAction.ToggleBiomes"
                @toggle="toggleAction(KeyBindingAction.ToggleBiomes)"
              >
                {{ $t('common.keybinds.biomes') }}
              </ParameterKeyBinding>
              <ParameterKeyBinding
                icon="mingcute:clouds-line"
                :key-bind="getKeybind(keyBinds, KeyBindingAction.ToggleClouds)"
                :selected="selectedAction === KeyBindingAction.ToggleClouds"
                @toggle="toggleAction(KeyBindingAction.ToggleClouds)"
              >
                {{ $t('common.keybinds.clouds') }}
              </ParameterKeyBinding>
              <ParameterKeyBinding
                icon="material-symbols:line-curve-rounded"
                :key-bind="getKeybind(keyBinds, KeyBindingAction.ToggleAtmosphere)"
                :selected="selectedAction === KeyBindingAction.ToggleAtmosphere"
                @toggle="toggleAction(KeyBindingAction.ToggleAtmosphere)"
              >
                {{ $t('common.keybinds.atmosphere') }}
              </ParameterKeyBinding>
              <ParameterKeyBinding
                icon="mingcute:screenshot-line"
                :key-bind="getKeybind(keyBinds, KeyBindingAction.TakeScreenshot)"
                :selected="selectedAction === KeyBindingAction.TakeScreenshot"
                @toggle="toggleAction(KeyBindingAction.TakeScreenshot)"
              >
                {{ $t('common.keybinds.screenshot') }}
              </ParameterKeyBinding>
            </ParameterGrid>
          </template>
        </LgvCollapsibleSection>

        <LgvCollapsibleSection id="section-a11y" icon="material-symbols:accessibility-new-rounded">
          <template #title>
            {{ $t('dialog.settings.a11y') }}
          </template>
          <template #content>
            <div class="settings-a11y">
              <ParameterGrid>
                <ParameterCheckbox
                  id="settings-effects"
                  v-model="appSettings.enableEffects"
                  :true-value="true"
                  :false-value="false"
                >
                  {{ $t('dialog.settings.a11y_effects') }}:
                </ParameterCheckbox>
                <ParameterCheckbox
                  id="settings-anim"
                  v-model="appSettings.enableAnimations"
                  :true-value="true"
                  :false-value="false"
                >
                  {{ $t('dialog.settings.a11y_animations') }}:
                </ParameterCheckbox>
              </ParameterGrid>
            </div>
          </template>
        </LgvCollapsibleSection>

        <LgvCollapsibleSection id="section-a11y" icon="mingcute:star-2-line">
          <template #title>
            {{ $t('dialog.settings.extras') }}
          </template>
          <template #content>
            <div class="settings-extras">
              <ParameterGrid>
                <ParameterCheckbox
                  id="settings-crt-effect"
                  v-model="appSettings.extrasCRTEffect"
                  :true-value="true"
                  :false-value="false"
                >
                  {{ $t('dialog.settings.extras_crt_effect') }}:
                </ParameterCheckbox>
                <ParameterCheckbox
                  id="settings-hologram-effect"
                  v-model="appSettings.extrasHologramEffect"
                  :true-value="true"
                  :false-value="false"
                >
                  {{ $t('dialog.settings.extras_hologram_effect') }}:
                </ParameterCheckbox>
                <ParameterCheckbox
                  id="settings-metal-slug-mode"
                  v-model="appSettings.extrasMetalSlugMode"
                  :true-value="true"
                  :false-value="false"
                >
                  {{ $t('dialog.settings.extras_metal_slug_mode') }}:
                </ParameterCheckbox>
                <LgvNotification type="warn">
                  {{ $t('dialog.settings.extras_metal_slug_mode_warning') }}
                </LgvNotification>
                <ParameterCheckbox
                  id="settings-special-days"
                  v-model="appSettings.extrasShowSpecialDays"
                  :true-value="true"
                  :false-value="false"
                >
                  {{ $t('dialog.settings.extras_special_days') }}:
                </ParameterCheckbox>
              </ParameterGrid>
            </div>
          </template>
        </LgvCollapsibleSection>

        <LgvCollapsibleSection id="section-advanced" icon="mingcute:alert-diamond-line">
          <template #title>
            {{ $t('dialog.settings.advanced') }}
          </template>
          <template #content>
            <div id="settings-advanced">
              <ParameterGrid>
                <p>{{ $t('dialog.settings.advanced_io') }}:</p>
                <div id="actions-io">
                  <LgvButton class="sm" icon="mingcute:upload-line" @click="fileInput?.click()">
                    {{ $t('dialog.settings.advanced_import') }}
                  </LgvButton>
                  <label for="actions-input-import" class="a11y--visually-hidden">{{
                    $t('dialog.settings.advanced_import')
                  }}</label>
                  <input
                    id="actions-input-import"
                    ref="fileInput"
                    type="file"
                    accept=".json"
                    hidden
                    @cancel="(evt: Event) => evt.stopImmediatePropagation()"
                    @change="importData"
                  />
                  <LgvButton class="sm" icon="mingcute:download-line" @click="exportData">
                    {{ $t('dialog.settings.advanced_export') }}
                  </LgvButton>
                </div>
                <p>{{ $t('dialog.settings.advanced_persist') }}:</p>
                <LgvButton
                  class="sm"
                  icon="mingcute:download-line"
                  :disabled="persistStorage || failedToPersist"
                  @click="tryPersistStorage"
                >
                  {{
                    $t(
                      'dialog.settings.advanced_persist_' +
                        (persistStorage ? 'success' : failedToPersist ? 'failure' : 'prompt'),
                    )
                  }}
                </LgvButton>
                <LgvNotification type="info">
                  {{ $t('dialog.settings.advanced_persist_info') }}
                </LgvNotification>
                <p id="settings-advanced-danger-zone">{{ $t('dialog.settings.advanced_danger_zone') }}</p>
                <LgvButton
                  class="sm warn clear-data"
                  icon="mingcute:delete-2-line"
                  icon-width="1.25rem"
                  @click="confirmDialogRef?.open()"
                >
                  {{ $t('dialog.settings.advanced_clear_data') }}
                </LgvButton>
              </ParameterGrid>
            </div>
          </template>
        </LgvCollapsibleSection>
      </div>
    </template>
  </LgvDialog>
  <AppClearDataConfirmDialog ref="confirmDialogRef" @confirm="clearAllData" />
</template>

<script setup lang="ts">
import type { ClearDataConfirmDialogExposes } from '@components/global/dialogs/ClearDataConfirmDialog.types.ts';
import type { SettingsDialogExposes } from '@components/global/dialogs/SettingsDialog.types.ts';
import type { OpenToastUIEvent } from '@core/composables/ui-event.types.ts';
import type { LgvDialogExposes } from '@lib/components/base/LgvDialog.types.ts';
import ParameterCheckbox from '@components/global/parameters/ParameterCheckbox.vue';
import ParameterDivider from '@components/global/parameters/ParameterDivider.vue';
import ParameterGrid from '@components/global/parameters/ParameterGrid.vue';
import ParameterKeyBinding from '@components/global/parameters/ParameterKeyBinding.vue';
import ParameterRadio from '@components/global/parameters/ParameterRadio.vue';
import ParameterRadioOption from '@components/global/parameters/ParameterRadioOption.vue';
import ParameterSelect from '@components/global/parameters/ParameterSelect.vue';
import ParameterSlider from '@components/global/parameters/ParameterSlider.vue';
import { getGraphicsCapabilities } from '@core/capabilities/capabilities.ts';
import { useUIEventEmitter } from '@core/composables/ui-event.composable.ts';
import { setCameraControlScheme, setCameraFOV, swapSceneSkybox } from '@core/editor/editor.service.ts';
import {
  EXTRAS_CAT_MODE,
  EXTRAS_CRT_EFFECT,
  EXTRAS_HOLOGRAM_EFFECT,
  EXTRAS_METAL_SLUG_MODE,
  EXTRAS_SPECIAL_DAYS,
} from '@core/extras';
import { readFileSettings } from '@core/helpers/import.helper';
import { mapLocale } from '@core/utils/utils';
import LgvButton from '@lib/components/base/LgvButton.vue';
import LgvDialog from '@lib/components/base/LgvDialog.vue';
import LgvNotification from '@lib/components/custom/LgvNotification.vue';
import LgvCollapsibleSection from '@lib/components/layout/LgvCollapsibleSection.vue';
import { saveAs } from 'file-saver';
import { defineAsyncComponent, onMounted, ref, useTemplateRef, watch, type Ref } from 'vue';
import { useI18n } from 'vue-i18n';
import * as DexieService from '@/core/services/dexie.service';
import { getKeybind } from '@/core/utils/dexie-utils';
import {
  type CameraMouseControlsScheme,
  idb,
  type IDBKeyBinding,
  type IDBSettings,
  KeyBindingAction,
  type SkyboxName,
} from '@/dexie.config';
import { I18N_RTL_LANGS } from '@/i18n.config.ts';

const AppClearDataConfirmDialog = defineAsyncComponent(
  () => import('@components/global/dialogs/ClearDataConfirmDialog.vue'),
);

const i18n = useI18n();
const catModeOverride = ref('en-UwU');

const dialogRef = useTemplateRef<LgvDialogExposes>('dialogRef');
const confirmDialogRef = useTemplateRef<ClearDataConfirmDialogExposes>('confirmDialogRef');
defineExpose<SettingsDialogExposes>({ open });

const fileInput = useTemplateRef('fileInput');
const appSettings: Ref<IDBSettings> = ref({
  id: 0,
  locale: 'en-US',
  theme: '',
  font: '',
  showInitDialog: true,
  renderingBackend: 'webgl',
  inspectorSide: 'left',
  inspectorOrdering: 'standard',
  cameraFOV: 50,
  skybox: 'deepspace',
  cameraMouseControlsScheme: 'standard',
  bakingResolution: 2048,
  bakingPixelize: false,
  enableAnimations: true,
  enableEffects: true,
  extrasCRTEffect: false,
  extrasHologramEffect: false,
  extrasMetalSlugMode: false,
  extrasShowSpecialDays: true,
});
const persistStorage: Ref<boolean> = ref(false);
const failedToPersist: Ref<boolean> = ref(false);
const selectedAction: Ref<string | null> = ref(null);
const keyBinds: Ref<IDBKeyBinding[]> = ref([]);

const toastEventEmitter = useUIEventEmitter<OpenToastUIEvent>('toast');
const dataClearEventEmitter = useUIEventEmitter('data-clear');

let dataLoaded = false;

onMounted(async () => {
  if (navigator.storage) {
    persistStorage.value = await navigator.storage.persisted();
  }
});
watch(() => appSettings.value, updateSettings, { deep: true });

async function open() {
  dialogRef.value?.open();
  if (!dataLoaded) {
    await loadData();
    dataLoaded = true;
  }
}
function handleClose() {
  if (selectedAction.value) {
    const kbIdx = keyBinds.value.findIndex((k) => k.action === selectedAction.value);
    keyBinds.value[kbIdx].key = '[unset]';
    toggleAction(selectedAction.value);
  }
}

// ------------------------------------------------------------------------------------------------

async function loadData() {
  const settings = await idb.settings.limit(1).first();
  const kb = await idb.keyBindings.toArray();
  appSettings.value!.locale = i18n.locale.value;
  appSettings.value = settings!;
  keyBinds.value.splice(0);
  keyBinds.value.push(...kb);
}

async function importData(event: Event) {
  const files = (event.target as HTMLInputElement).files;
  if (!files || files?.length === 0) {
    console.warn('<Lagrange> At least one file should be specified!');
    return;
  }
  const data = await readFileSettings(files[0]);
  appSettings.value = data.settings!;
  keyBinds.value.splice(0);
  keyBinds.value.push(...data.keyBindings);
  await updateSettings().then(() =>
    toastEventEmitter.emit({
      type: 'success',
      translationKey: 'toast.settings_import_success',
      timeoutMillis: 3000,
    }),
  );
}

async function exportData() {
  const settings = await idb.settings.limit(1).first();
  const keyBindings = await idb.keyBindings.toArray();
  saveAs(new Blob([JSON.stringify({ settings, keyBindings }, null, 2)]), 'lagrange_settings.json');
}

async function clearAllData() {
  await DexieService.clearData();
  await loadData();
  dataClearEventEmitter.emit();
}

function toggleAction(action: string): void {
  if (selectedAction.value === action) {
    globalThis.removeEventListener('keydown', setSelectedActionKey);
    dialogRef.value?.ignoreNativeEvents(false);
    selectedAction.value = null;
  } else {
    selectedAction.value = action;
    dialogRef.value?.ignoreNativeEvents(true);
    globalThis.addEventListener('keydown', setSelectedActionKey);
  }
}

async function updateSettings() {
  // Check if the currently selected language is LTR or RTL
  const isRightToLeftLanguage = I18N_RTL_LANGS.includes(appSettings.value!.locale);
  document.documentElement.setAttribute('dir', isRightToLeftLanguage ? 'rtl' : 'ltr');
  document.documentElement.setAttribute('lang', appSettings.value.locale);
  document.documentElement.dataset.theme = appSettings.value.theme;
  document.documentElement.dataset.font = appSettings.value.font;
  document.documentElement.dataset.effects = appSettings.value.enableEffects ? 'on' : 'off';
  document.documentElement.dataset.animations = appSettings.value.enableAnimations ? 'on' : 'off';

  EXTRAS_CRT_EFFECT.value = appSettings.value.extrasCRTEffect!;
  EXTRAS_HOLOGRAM_EFFECT.value = appSettings.value.extrasHologramEffect!;
  EXTRAS_METAL_SLUG_MODE.value = appSettings.value.extrasMetalSlugMode!;
  EXTRAS_SPECIAL_DAYS.value = appSettings.value.extrasShowSpecialDays!;
  if (!EXTRAS_CAT_MODE.value) {
    i18n.locale.value = appSettings.value.locale;
  }

  await idb.settings.update(appSettings.value.id, {
    ...appSettings.value,
    locale: mapLocale(appSettings.value.locale),
  });
}

async function tryPersistStorage() {
  const persisted = await navigator.storage.persist();
  failedToPersist.value = !persisted;
  persistStorage.value = persisted;
}

// ------------------------------------------------------------------------------------------------

function swapEditorSkybox() {
  swapSceneSkybox(appSettings.value!.skybox);
}
function updateCameraMouseControlsScheme() {
  setCameraControlScheme(appSettings.value!.cameraMouseControlsScheme as CameraMouseControlsScheme);
}

async function setSelectedActionKey(event: KeyboardEvent) {
  const kbidx = keyBinds.value.findIndex((k) => k.action === selectedAction.value);
  if (['Escape', 'Enter'].includes(event.key)) {
    toggleAction(keyBinds.value[kbidx].action);
    return;
  }

  const alreadyAssignedActions = keyBinds.value.filter((k) => k.key === event.key.toUpperCase());
  if (alreadyAssignedActions.length > 0) {
    alreadyAssignedActions.forEach((k) => (k.key = '[unset]'));
  }

  await idb.keyBindings
    .bulkUpdate([
      { key: keyBinds.value[kbidx].id, changes: { key: event.key.toUpperCase() } },
      ...alreadyAssignedActions.map((k) => ({ key: k.id, changes: { key: k.key } })),
    ])
    .then(() => (keyBinds.value[kbidx].key = event.key.toUpperCase()))
    .catch((e) => console.error('<Lagrange> (Dexie) Keybinds failed to update', e));
  toggleAction(keyBinds.value[kbidx].action);
}
</script>

<style scoped lang="scss">
#dialog-settings {
  min-width: 36rem;
  max-width: 36rem;
  height: 80%;

  :deep(.dialog-content) {
    background: var(--lg-panel);
  }

  #settings-container {
    margin-top: 0.5rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;

    #settings-general,
    #settings-editor,
    #settings-a11y,
    #settings-advanced {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.75rem;
    }
  }
  #settings-advanced {
    p {
      font-size: 0.875rem;
      font-weight: 500;
    }
    #actions-io {
      display: flex;
      gap: 0.5rem;
      & > * {
        flex: 1;
      }
    }
    #settings-advanced-danger-zone {
      grid-column: span 2;
      margin: 1rem 0;
      text-align: center;
      font-size: 1.25rem;
      font-weight: 500;
      background: var(--lg-panel);
      border-radius: 0.25rem;
      border: 1px solid var(--lg-accent);
    }
  }
  #setting-persist button {
    grid-column: 2;
    padding: 0 0.5rem;
  }
  .collapsible-section {
    border-left: none;
    border-right: none;
  }
  .notification,
  button.clear-data {
    grid-column: span 2;
  }
}

@media screen and (max-width: 767px) {
  #dialog-settings {
    min-width: 0;
    max-width: calc(100% - 1rem);
    width: 100%;
  }
}

@media screen and (max-width: 567px) {
  #dialog-settings {
    min-width: 6rem;
    width: 100%;
  }
}
</style>
