<template>
  <main>
    <RouterView />
  </main>
  <AppToastBar />
  <LgvFooter>
    <LgvButton
      variant="icon"
      icon="ph:info"
      icon-width="1.75rem"
      :a11y-label="$t('main.footer.about')"
      @click="infoDialog!.open()"
    />
    <LgvButton
      variant="icon"
      icon="ph:sliders"
      icon-width="1.75rem"
      :a11y-label="$t('main.footer.settings')"
      @click="settingsDialog!.open()"
    />
    <LgvLink
      variant="icon"
      link-type="external"
      href="https://github.com/EepyBerry/lagrange"
      icon="mynaui:github"
      icon-width="1.75rem"
    >
      <span class="a11y--visually-hidden">{{ $t('main.footer.github') }}</span>
    </LgvLink>
  </LgvFooter>
  <ExtraSpecialDayElement />
  <AppInitDialog
    ref="initDialog"
    :keybinds="keybinds"
    @mounted="openInitDialog"
    @disable-init-dialog="disableInitDialog"
    @enable-persistence="enablePersistence"
  />
  <AppAboutDialog ref="infoDialog" />
  <AppSettingsDialog ref="settingsDialog" />
</template>

<script setup lang="ts">
import type { OpenToastUIEvent } from '@core/composables/ui-event.types.ts';
import type { LgvDialogExposes } from '@lib/components/base/LgvDialog.types.ts';
import AppToastBar from '@components/global/AppToastBar.vue';
import ExtraSpecialDayElement from '@components/global/extras/ExtraSpecialDayElement.vue';
import { initGraphicsCapabilities } from '@core/capabilities/capabilities.ts';
import { useUIEventEmitter } from '@core/composables/ui-event.composable.ts';
import LgvButton from '@lib/components/base/LgvButton.vue';
import LgvFooter from '@lib/components/base/LgvFooter.vue';
import LgvLink from '@lib/components/base/LgvLink.vue';
import { useHead } from '@unhead/vue';
import { defineAsyncComponent, onMounted, ref, useTemplateRef, type Ref } from 'vue';
import { useI18n } from 'vue-i18n';
import * as DexieService from '@/core/services/dexie.service';
import { idb, type IDBKeyBinding, type IDBSettings } from '@/dexie.config';
import { I18N_RTL_LANGS } from '@/i18n.config.ts';
import {
  EXTRAS_CAT_MODE,
  EXTRAS_CRT_EFFECT,
  EXTRAS_HOLOGRAM_EFFECT,
  EXTRAS_METAL_SLUG_MODE,
  EXTRAS_SPECIAL_DAYS,
} from './core/extras';
import { mapLocale } from './core/utils/utils';

const AppInitDialog = defineAsyncComponent(() => import('@components/global/dialogs/InitDialog.vue'));
const AppAboutDialog = defineAsyncComponent(() => import('@components/global/dialogs/AboutDialog.vue'));
const AppSettingsDialog = defineAsyncComponent(() => import('@components/global/dialogs/SettingsDialog.vue'));

const i18n = useI18n();
useHead({
  title: i18n.t('main.$title'),
  meta: [{ name: 'description', content: 'A procedural planet-building application!' }],
});

const initDialog = useTemplateRef<LgvDialogExposes>('initDialog');
const infoDialog: Ref<{ open: () => void; close: () => void } | null> = ref(null);
const settingsDialog: Ref<{ open: () => void; close: () => void } | null> = ref(null);

const keybinds: Ref<IDBKeyBinding[]> = ref([]);
const settings: Ref<IDBSettings | undefined> = ref(undefined);

const toastEventEmitter = useUIEventEmitter<OpenToastUIEvent>('toast');

onMounted(async () => {
  // init graphics capabilities
  await initGraphicsCapabilities();

  // Init IndexedDB via Dexie
  await DexieService.initStoragePersistence();
  await initDexie();
  initDocumentAttributes();

  // Set locale
  const url = new URL(globalThis.location.href);
  const params = new URLSearchParams(url.search);
  const queryParams = Object.fromEntries(params);
  if (queryParams.uwu !== undefined) {
    EXTRAS_CAT_MODE.value = true;
    i18n.locale.value = 'en-UwU';
  } else if (i18n.availableLocales.includes(settings.value!.locale)) {
    i18n.locale.value = settings.value!.locale;
    await idb.settings.update(settings.value!.id, { locale: mapLocale(i18n.locale.value) });
  } else {
    i18n.locale.value = 'en-US'; // fallback
    await idb.settings.update(settings.value!.id, { locale: mapLocale(i18n.locale.value) });
  }

  // Set initial global values
  EXTRAS_CRT_EFFECT.value = settings.value!.extrasCRTEffect ?? false;
  EXTRAS_HOLOGRAM_EFFECT.value = settings.value!.extrasHologramEffect ?? false;
  EXTRAS_METAL_SLUG_MODE.value = settings.value!.extrasMetalSlugMode ?? false;
  EXTRAS_SPECIAL_DAYS.value = settings.value!.extrasShowSpecialDays ?? true;
});

function openInitDialog() {
  if (settings.value?.showInitDialog) {
    initDialog.value?.open();
  }
}

async function initDexie() {
  settings.value = await DexieService.initSettings();
  keybinds.value = await DexieService.initKeyBindings();
}

function initDocumentAttributes() {
  const isRightToLeftLanguage = I18N_RTL_LANGS.includes(settings.value!.locale);
  document.documentElement.setAttribute('dir', isRightToLeftLanguage ? 'rtl' : 'ltr');
  document.documentElement.setAttribute('lang', settings.value!.locale);
  document.documentElement.dataset.theme = settings.value!.theme;
  document.documentElement.dataset.font = settings.value!.font;
  document.documentElement.dataset.effects = settings.value!.enableEffects ? 'on' : 'off';
  document.documentElement.dataset.animations = settings.value!.enableAnimations ? 'on' : 'off';
}

async function disableInitDialog() {
  await idb.settings.update(settings.value!.id, { showInitDialog: false }).catch((err) => console.error(err));
}

async function enablePersistence() {
  if (!navigator.storage) {
    toastEventEmitter.emit({
      type: 'warn',
      translationKey: 'toast.storage_failure_none',
      timeoutMillis: 3000,
    });
    return;
  }
  const enabled = await navigator.storage.persist();
  if (enabled) {
    toastEventEmitter.emit({
      type: 'success',
      translationKey: 'toast.storage_success',
      timeoutMillis: 3000,
    });
  } else {
    toastEventEmitter.emit({
      type: 'warn',
      translationKey: 'toast.storage_failure_rules',
      timeoutMillis: 3000,
    });
  }
}
</script>

<style scoped lang="scss">
main {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: transparent;
}
</style>
