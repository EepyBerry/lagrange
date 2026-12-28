<template>
  <section id="editor-header">
    <AppHeaderNavigation />
    <div id="editor-header-actions-left">
      <LgvFloatingWrapper
        v-model="isLayoutMenuOpen"
        :anchor="{
          id: 'layout-menu-trigger',
          variant: 'icon',
          icon: 'material-symbols:space-dashboard-outline',
          a11yLabel: $t('main.header.menu_layout'),
        }"
        :panel="{ id: 'layout-menu' }"
        placement="bottom-start"
        :middleware="[offset(8)]"
      >
        <div id="layout-menu">
          <LgvButton
            variant="icon"
            :icon="inspectorSideIcon()"
            icon-width="1.375rem"
            :aria-label="$t('a11y.editor_inspector_side')"
            :title="$t('a11y.editor_inspector_side')"
            @click="toggleInspectorSide"
          />
          <LgvButton
            variant="icon"
            :icon="inspectorOrdering === 'standard' ? 'akar-icons:panel-top' : 'akar-icons:panel-bottom'"
            icon-width="1.25rem"
            :aria-label="$t('a11y.editor_inspector_ordering')"
            :title="$t('a11y.editor_inspector_ordering')"
            @click="toggleInspectorOrdering"
          />
        </div>
      </LgvFloatingWrapper>
    </div>
    <div id="editor-header-naming">
      <input
        v-if="planetNameEditMode"
        ref="planetNameInput"
        v-model="EDITOR_STATE.planetData.planetName"
        class="lg"
        type="text"
        minlength="0"
        maxlength="32"
        @keyup.enter="toggleEditMode"
        @focusout="toggleEditMode"
      />
      <p v-else @click="toggleEditMode">{{ EDITOR_STATE.planetData.planetName }}</p>

      <LgvButton
        variant="icon"
        :icon="planetNameEditMode ? 'mingcute:check-line' : 'mingcute:edit-2-line'"
        :a11y-label="$t(planetNameEditMode ? 'main.header.rename_confirm' : 'main.header.rename')"
        icon-width="1.25rem"
        @click="toggleEditMode"
      />
    </div>
    <div id="editor-header-actions-right">
      <LgvButton
        variant="icon"
        icon="tabler:reload"
        :a11y-label="$t('main.header.reset')"
        @click="resetDialog!.open()"
      />
      <LgvFloatingWrapper
        v-model="isRandomMenuOpen"
        :anchor="{
          id: 'randomize-menu-trigger',
          variant: 'icon',
          icon: 'mingcute:shuffle-2-fill',
          a11yLabel: $t('main.header.menu_random'),
        }"
        :panel="{ id: 'randomizer-menu' }"
        placement="bottom-end"
        :middleware="[offset(8)]"
      >
        <div id="randomizer-menu">
          <div class="seed-input">
            <label for="random-seed">Seed</label>
            <input id="random-seed" v-model="MathUtils.PRNG_SEED.value" type="text" />
          </div>
          <div class="actions">
            <LgvButton class="sm" icon="tabler:seeding" @click="MathUtils.regenerateSeed()">
              {{ $t('editor.$action_reseed') }}
            </LgvButton>
            <LgvButton class="sm success" icon="mingcute:shuffle-2-fill" @click="$emit('random')">
              {{ $t('editor.$action_random') }}
            </LgvButton>
          </div>
        </div>
      </LgvFloatingWrapper>
      <LgvFloatingWrapper
        v-model="isSaveMenuOpen"
        :anchor="{
          id: 'save-menu-trigger',
          variant: 'icon',
          icon: isSaveMenuOpen ? 'mdi:content-save-minus-outline' : 'mdi:content-save-plus-outline',
          a11yLabel: $t('main.header.menu_save'),
        }"
        :panel="{ id: 'save-menu' }"
        placement="bottom-end"
        :middleware="[offset(8)]"
      >
        <div id="save-menu">
          <LgvButton
            variant="dark"
            class="save-menu-button"
            icon="mingcute:save-2-line"
            @click="closeSaveMenuAndEmit('save')"
          >
            {{ $t('main.header.save') }}
          </LgvButton>
          <LgvButton
            v-if="!$route.path.endsWith('/new')"
            variant="dark"
            class="save-menu-button"
            icon="mingcute:copy-2-line"
            @click="closeSaveMenuAndEmit('copy')"
          >
            {{ $t('main.header.copy') }} </LgvButton
          ><LgvButton
            variant="dark"
            class="save-menu-button"
            icon="material-symbols:texture"
            @click="closeSaveMenuAndEmit('extract-textures')"
          >
            {{ $t('main.header.extract_textures') }}
          </LgvButton>
          <LgvButton
            variant="dark"
            class="save-menu-button"
            icon="simple-icons:gltf"
            @click="closeSaveMenuAndEmit('gltf')"
          >
            {{ $t('main.header.gltf') }}
          </LgvButton>
        </div>
      </LgvFloatingWrapper>
    </div>
  </section>
  <AppResetConfirmDialog ref="resetDialog" @confirm="$emit('reset')" />
</template>

<script setup lang="ts">
import AppHeaderNavigation from '@components/global/AppHeaderNavigation.vue';
import { useDirection } from '@core/composables/direction.composable.ts';
import { EDITOR_STATE } from '@core/editor/state/editor.state';
import * as MathUtils from '@core/utils/math-utils';
import { offset } from '@floating-ui/vue';
import { onMounted, ref, type Ref } from 'vue';
import { idb } from '@/dexie.config.ts';
import AppResetConfirmDialog from './dialogs/ResetConfirmDialog.vue';

// floating-ui start
const isLayoutMenuOpen: Ref<boolean> = ref(false);
const isRandomMenuOpen: Ref<boolean> = ref(false);
const isSaveMenuOpen: Ref<boolean> = ref(false);
// floating-ui end

const inspectorSide: Ref<'left' | 'right'> = ref('left');
const inspectorOrdering: Ref<'standard' | 'flipped'> = ref('standard');
const planetNameEditMode: Ref<boolean> = ref(false);
const planetNameInput: Ref<HTMLInputElement | null> = ref(null);
const resetDialog: Ref<{ open: () => void } | null> = ref(null);

const $emit = defineEmits([
  'inspector-side-change',
  'inspector-ordering-change',
  'rename',
  'reset',
  'save',
  'copy',
  'extract-textures',
  'gltf',
  'random',
]);

const direction = useDirection();

onMounted(async () => {
  const settings = await idb.settings.limit(1).first();
  inspectorSide.value = settings!.inspectorSide || 'left';
  inspectorOrdering.value = settings!.inspectorOrdering || 'standard';
});

// ----------------------------------------------------------------------------

const inspectorSideIcon = () => {
  switch (direction.value) {
    case 'ltr':
      return inspectorSide.value === 'left' ? 'material-symbols:dock-to-right' : 'material-symbols:dock-to-left';
    case 'rtl':
      return inspectorSide.value === 'left' ? 'material-symbols:dock-to-left' : 'material-symbols:dock-to-right';
  }
};

// ----------------------------------------------------------------------------

function closeSaveMenuAndEmit(evt: 'rename' | 'reset' | 'save' | 'copy' | 'extract-textures' | 'gltf' | 'random') {
  isSaveMenuOpen.value = false;
  $emit(evt);
}

function toggleInspectorSide() {
  inspectorSide.value = inspectorSide.value === 'left' ? 'right' : 'left';
  $emit('inspector-side-change', inspectorSide.value);
}
function toggleInspectorOrdering() {
  inspectorOrdering.value = inspectorOrdering.value === 'standard' ? 'flipped' : 'standard';
  $emit('inspector-ordering-change', inspectorOrdering.value);
}

function toggleEditMode() {
  planetNameEditMode.value = !planetNameEditMode.value;
  if (planetNameEditMode.value) {
    setTimeout(() => planetNameInput.value?.focus());
  } else {
    $emit('rename');
  }
}
</script>

<style scoped lang="scss">
#editor-header {
  z-index: 1;
  position: relative;
  height: 2.75rem;
  background: var(--lg-primary);
  border-bottom: var(--lg-var-border-width) solid var(--lg-accent);

  display: grid;
  grid-template-columns: auto auto 1fr auto;
  align-items: center;
  justify-content: space-between;

  #editor-header-link-codex {
    border-right: var(--lg-var-border-width) solid var(--lg-accent);
  }
  #editor-header-actions-left {
    padding: 0 0.5rem;
    border-right: var(--lg-var-border-width) solid var(--lg-accent);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  #editor-header-naming {
    width: 100%;
    border-radius: 2px;
    height: 2.5rem;
    padding: 0 0.5rem;

    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 0.5rem;

    input {
      width: 24ch;
      height: 2rem;
      font-size: 1rem;
    }
    p {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 24ch;
    }
  }
  #editor-header-actions-right {
    padding: 0 0.5rem;
    display: flex;
    border-left: var(--lg-var-border-width) solid var(--lg-accent);
    justify-self: flex-end;
  }
}
#layout-menu {
  display: flex;
  flex-direction: row;
}
#randomizer-menu {
  z-index: 10;
  padding: 0.5rem;
  box-shadow: 0 0 1rem var(--lg-black);

  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.5rem;

  .seed-input {
    display: flex;
    input {
      flex: 1;
    }
  }
  .actions {
    display: flex;
    gap: 0.5rem;
  }
}
#save-menu {
  z-index: 10;
  box-shadow: 0 0 1rem var(--lg-black);

  display: flex;
  flex-direction: column;

  button {
    border: none;
    justify-content: flex-start;
  }
}

@media screen and (max-width: 767px) {
  #editor-header {
    #editor-header-naming {
      min-width: 0;

      input {
        min-width: 0;
      }
    }
  }
}

:root[dir='rtl'] {
  #editor-header {
    #editor-header-actions-left {
      border-right: none;
      border-left: var(--lg-var-border-width) solid var(--lg-accent);
    }
    #editor-header-actions-right {
      border-left: none;
      border-right: var(--lg-var-border-width) solid var(--lg-accent);
    }
  }
}
</style>
