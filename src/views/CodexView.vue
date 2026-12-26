<template>
  <!-- gizmos -->
  <span class="blur" />

  <span id="codex-background"></span>
  <h1 class="a11y--visually-hidden">{{ $t('main.nav.codex') }}</h1>
  <CodexHeader @open-file="openFileDialog" @export="exportPlanets" />

  <!-- file input -->
  <label for="codex-header-controls-import" class="a11y--visually-hidden">{{ $t('main.header.import') }}</label>
  <input
    id="codex-header-controls-import"
    ref="fileInput"
    type="file"
    accept=".lagrange"
    multiple
    hidden
    @change="importPlanetFile"
  />

  <section id="codex-corners">
    <section v-if="ready" id="codex-grid" :class="{ empty: planets.length === 0 }">
      <template v-if="planets.length > 0">
        <PlanetCardElement
          v-for="planet of planets"
          :key="planet.id"
          ref="planetCardRef"
          :planet="planet"
          @info="openPlanetInfoDialog(planet)"
          @export="exportPlanet(planet)"
          @delete="openDeleteConfirmDialog(planet)"
        />
      </template>
      <template v-else>
        <iconify-icon icon="ph:planet-thin" width="16rem" />
        <span>{{ $t('codex.no_planets') }}</span>
      </template>
    </section>
    <OverlayLoader v-else :load="!ready" />
    <SvgGizmoBorderNotchFilled />
    <SVGGizmoBorderNotch class="tl" />
    <SVGGizmoBorderNotch class="bl" />
    <SVGGizmoBorderNotch class="br" />
  </section>
  <Teleport to="body">
    <AppPlanetInfoDialog ref="planetInfoDialogRef" />
    <AppDeleteConfirmDialog ref="deleteDialogRef" @confirm="(id) => deleteTargetedPlanet(id)" />
  </Teleport>
</template>

<script setup lang="ts">
import type { DeleteConfirmDialogExposes } from '@components/codex/dialogs/DeleteConfirmDialog.types.ts';
import type { PlanetInfoDialogExposes } from '@components/codex/dialogs/PlanetInfoDialog.types.ts';
import type { OpenToastUIEvent } from '@core/composables/ui-event.types.ts';
import CodexHeader from '@components/codex/CodexHeader.vue';
import OverlayLoader from '@components/global/elements/OverlayLoader.vue';
import SVGGizmoBorderNotch from '@components/global/svg/SVGGizmoBorderNotch.vue';
import SvgGizmoBorderNotchFilled from '@components/global/svg/SVGGizmoBorderNotchFilled.vue';
import { useUIEventEmitter, useUIEventListener } from '@core/composables/ui-event.composable.ts';
import { EXTRAS_METAL_SLUG_MODE } from '@core/extras';
import { readFileData } from '@core/helpers/import.helper';
import PlanetData from '@core/models/planet/planet-data.model.ts';
import { useHead } from '@unhead/vue';
import { saveAs } from 'file-saver';
import JSZip from 'jszip';
import { nanoid } from 'nanoid';
import * as pako from 'pako';
import { defineAsyncComponent, onMounted, ref, useTemplateRef, type Ref } from 'vue';
import { useI18n } from 'vue-i18n';
import PlanetCardElement from '@/components/codex/elements/PlanetCardElement.vue';
import { idb, type IDBPlanet } from '@/dexie.config';

const AppPlanetInfoDialog = defineAsyncComponent(() => import('@components/codex/dialogs/PlanetInfoDialog.vue'));
const AppDeleteConfirmDialog = defineAsyncComponent(() => import('@components/codex/dialogs/DeleteConfirmDialog.vue'));

const deleteDialogRef = useTemplateRef<DeleteConfirmDialogExposes>('deleteDialogRef');
const planetInfoDialogRef = useTemplateRef<PlanetInfoDialogExposes>('planetInfoDialogRef');
const fileInput = useTemplateRef('fileInput');
const planetCardRefs = useTemplateRef('planetCardRef');

const ready: Ref<boolean> = ref(false);
const planets: Ref<IDBPlanet[]> = ref([]);
const i18n = useI18n();

const toastEventEmitter = useUIEventEmitter<OpenToastUIEvent>('toast');
useUIEventListener<void>('data-clear', loadPlanets);

useHead({
  title: i18n.t('codex.$title') + ' · ' + i18n.t('main.$title'),
  meta: [{ name: 'description', content: 'Planet editor' }],
});

onMounted(async () => await loadPlanets());

async function loadPlanets() {
  ready.value = false;
  const idbPlanets = await idb.planets.orderBy('data._planetName').toArray();
  planets.value.splice(0);
  planets.value.push(...idbPlanets.map((pl) => ({ ...pl, data: PlanetData.createFrom(pl.data) })));
  ready.value = true;
}

// ------------------------------------------------------------------------------------------------

function openFileDialog() {
  fileInput.value?.click();
}

async function importPlanetFile(event: Event) {
  const files = (event.target as HTMLInputElement).files;
  if (!files || files?.length === 0) {
    console.warn('<Lagrange> At least one file should be specified!');
    return;
  }

  const readPromises = Array.from(files).map((f) => {
    const reader = new FileReader();
    return new Promise<IDBPlanet>((resolve, reject) => {
      reader.onload = async (e) => {
        const data = readFileData(e.target?.result as ArrayBuffer);
        if (data) {
          resolve(data);
        } else {
          reject();
        }
      };
      reader.readAsArrayBuffer(f);
    });
  });

  try {
    const newPlanets: PromiseSettledResult<IDBPlanet>[] = await Promise.allSettled(readPromises);
    const rejectedFiles = newPlanets.filter((p) => p.status === 'rejected');
    if (rejectedFiles.length === newPlanets.length) {
      toastEventEmitter.emit({
        type: 'warn',
        translationKey: 'toast.import_failure',
        timeoutMillis: 3000,
      });
      return;
    }

    const allAdded = await idb.planets.bulkAdd(
      newPlanets
        .filter((np) => np.status === 'fulfilled')
        .map((np: PromiseSettledResult<IDBPlanet>) => (np as PromiseFulfilledResult<IDBPlanet>).value)
        .map((np) => ({ ...np, id: nanoid(), timestamp: Date.now(), version: np.version ?? '1' })),
    );
    if (allAdded && rejectedFiles.length === 0) {
      toastEventEmitter.emit({
        type: 'success',
        translationKey: 'toast.import_success',
        timeoutMillis: 3000,
      });
    } else {
      toastEventEmitter.emit({
        type: 'warn',
        translationKey: 'toast.import_partial',
        timeoutMillis: 3000,
      });
    }
  } catch (err) {
    console.warn('<Lagrange> Failed to import all planet files', err);
    toastEventEmitter.emit({
      type: 'warn',
      translationKey: 'toast.import_partial',
      timeoutMillis: 3000,
    });
  } finally {
    await loadPlanets();
    fileInput.value!.value = '';
  }
}

async function exportPlanets() {
  const idbZip = new JSZip();
  for (const planet of planets.value) {
    const json = JSON.stringify(planet);
    const deflated = pako.deflate(json);
    const planetFilename = planet.data.planetName.replaceAll(' ', '_') + '.lagrange';
    idbZip.file(planetFilename, deflated);
  }
  const generatedZip = await idbZip.generateAsync({ type: 'blob' });
  saveAs(generatedZip, `lagrange-${import.meta.env.APP_VERSION}-planets-${new Date().toISOString()}.zip`);
}

function exportPlanet(planet: IDBPlanet) {
  const jsonParams = JSON.stringify(planet);
  const gzipParams = pako.deflate(jsonParams);
  const planetFilename = planet.data.planetName.replaceAll(' ', '_');
  saveAs(new Blob([gzipParams as BufferSource]), `${planetFilename}.lagrange`);
}

async function openPlanetInfoDialog(planet: IDBPlanet) {
  planetInfoDialogRef.value?.open(planet);
}

async function openDeleteConfirmDialog(planet: IDBPlanet) {
  deleteDialogRef.value?.open(planet);
}

async function deleteTargetedPlanet(id: string) {
  const settings = await idb.settings.limit(1).first();
  if (EXTRAS_METAL_SLUG_MODE.value && settings!.enableAnimations && settings?.enableEffects) {
    await planetCardRefs.value!.find((c) => c!.planet.id === id)?.obliteratePlanet();
    try {
      await idb.planets.delete(id);
      toastEventEmitter.emit({
        type: 'success',
        translationKey: 'toast.extras_obliterate_success',
        timeoutMillis: 3000,
      });
    } catch (_) {
      toastEventEmitter.emit({
        type: 'warn',
        translationKey: 'toast.extras_obliterate_failure',
        timeoutMillis: 3000,
      });
    } finally {
      await loadPlanets();
    }
  } else {
    try {
      await idb.planets.delete(id);
      toastEventEmitter.emit({
        type: 'warn',
        translationKey: 'toast.delete_success',
        timeoutMillis: 3000,
      });
    } catch (err) {
      console.error(`<Lagrange> Failed to delete planet with id ${id}`, err);
      toastEventEmitter.emit({
        type: 'warn',
        translationKey: 'toast.delete_failure',
        timeoutMillis: 3000,
      });
    } finally {
      await loadPlanets();
    }
  }
}
</script>

<style lang="scss">
#codex-background {
  z-index: -1;
  position: fixed;
  inset: 0;
  background-image: url('/background/space-1920w.jpg');
  background-size: 50%;
  background-position: center;
  background-repeat: repeat;
}
#codex-corners {
  flex: 1;
  position: relative;
  overflow-x: hidden;
  overflow-y: auto;
  display: grid;
}
#codex-grid {
  flex: 1;
  padding: 1rem 1rem 5rem;
  position: relative;
  overflow-x: hidden;
  overflow-y: auto;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
  gap: 2rem;

  &.empty {
    font-style: italic;
    text-align: center;

    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    flex-grow: 1;

    span {
      padding: 0 1rem 4.75rem;
    }
  }
}
#codex-footer {
  display: inline-flex;
  padding: 0 1rem 1rem;
  flex-direction: column;
  justify-content: center;
  width: 100%;
}

.blur {
  z-index: 1;
  position: fixed;
  inset: 2.75rem -4rem 0;
  box-shadow: inset 0 0 3rem 1rem var(--lg-black);
  pointer-events: none;
  user-select: none;
}

@media screen and (max-width: 1199px) {
  #codex-background {
    background-image: url('/background/space-960w.jpg');
  }
}
@media screen and (max-width: 767px) {
  #codex-background {
    background-image: url('/background/space-540w.jpg');
  }
  #codex-grid {
    margin-bottom: 0.5rem;
  }
  #codex-footer {
    padding: 0 0.5rem 0.5rem;
  }
}
</style>
