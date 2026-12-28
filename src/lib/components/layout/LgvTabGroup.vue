<template>
  <div class="lgv tabgroup">
    <nav
      class="tabgroup-tabs"
      :style="
        direction === 'rtl'
          ? { marginLeft: `-${($props.tabs.length - 1) * 12}px` }
          : { marginRight: `-${($props.tabs.length - 1) * 12}px` }
      "
    >
      <div
        v-for="(tab, i) in $props.tabs"
        :key="tab.name"
        class="tab-link__wrapper"
        :style="{
          zIndex: $props.tabs.length - i,
          transform: `translateX(${direction === 'rtl' ? i * 12 : i * -12}px)`,
        }"
      >
        <LgvButton
          :tabindex="getTabIndex(tab.name)"
          variant="dark"
          class="tab-link"
          :icon="tab.icon"
          :icon-width="tab.iconWidth"
          :class="{ active: selectedTab === i }"
          :title="tab.title"
          :disabled="tab.disabled ?? false"
          @click="selectedTab = i"
        >
          <span class="tab-link__text">{{ tab.title }}</span>
        </LgvButton>
      </div>
    </nav>
    <div class="tabgroup-content">
      <section
        class="tabgroup-content__tab"
        v-for="(tab, i) in $props.tabs"
        :key="tab.name"
        :class="`tab-${i}`"
        v-show="selectedTab === i"
      >
        <slot :name="`tab-${tab.name}`">TABGROUP_TAB_CONTENT</slot>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { LgvTabGroupExposes, LgvTabGroupProps } from '@lib/components/layout/LgvTabGroup.types.ts';
import { useDirection } from '@core/composables/direction.composable.ts';
import { computed, ref, type Ref } from 'vue';

const direction = useDirection();

const $props = defineProps<LgvTabGroupProps>();
defineExpose<LgvTabGroupExposes>({ reset: () => (selectedTab.value = 0) });

const selectedTab: Ref<number> = ref(0);
const tabIndexes = computed(() =>
  $props.tabs.filter((t) => !t.disabled).map((b, i) => ({ tab: b.name, tabindex: i + 1 })),
);

function getTabIndex(tabName: string): number {
  return tabIndexes.value.find((t) => t.tab === tabName)?.tabindex ?? -1;
}
</script>

<style scoped lang="scss">
.lgv.tabgroup {
  $button-corner-length: 12px;

  overflow: hidden;
  border-top: var(--lg-var-border-width) solid var(--lg-accent);

  display: grid;
  grid-template-rows: auto 1fr;

  & > .tabgroup-tabs {
    grid-row: 1;
    position: relative;
    overflow: hidden;

    display: flex;
    align-items: flex-start;
    justify-content: flex-start;

    & > .tab-link__wrapper {
      flex: 1;
      overflow: visible;

      padding-right: var(--lg-var-border-width);
      background: var(--lg-accent);
      clip-path: polygon(0 0, calc(100% - $button-corner-length) 0, 100% $button-corner-length, 100% 100%, 0 100%);

      & > button.tab-link {
        position: relative;
        padding-left: 12px;
        width: 100%;

        overflow: visible;
        border: none;
        border-bottom: var(--lg-var-border-width) solid var(--lg-accent);
        font-weight: 700;
        text-transform: uppercase;

        clip-path: inherit;
        user-select: none;

        &:hover > .tab-link__notch {
          position: absolute;
          top: 0;
          left: -$button-corner-length;
          width: $button-corner-length;
          height: $button-corner-length;
          background: red;
        }

        &.active {
          pointer-events: none;
          box-shadow: none;
          color: var(--lg-tab-group-button-active-text);
          border-bottom-color: var(--lg-primary-static);
        }

        &[disabled] {
          background: var(--lg-panel);
        }

        & > * {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      }
    }
    & > .tab-link__wrapper:first-child > button.tab-link {
      padding-left: 0;
    }
    & > .tab-link__wrapper:last-child {
      clip-path: none;
      padding-right: 0;
      & > button.tab-link {
        clip-path: none;
      }
    }
  }
  & > .tabgroup-content {
    grid-row: 2;
    padding: calc(0.5rem + 1px) 0.5rem 0.5rem;
    overflow-y: auto;
    background: var(--lg-primary);

    display: flex;
    flex-direction: column;
    align-items: center;

    & > .tabgroup-content__tab {
      width: 100%;
      display: flex;
      flex-direction: column;
    }
  }
}

@media screen and (prefers-reduced-motion) {
  .lgv.tabgroup > .tabgroup-tabs > .tabgroup-tabs__caret {
    transition: none;
  }
}

@media screen and (max-width: 767px) {
  button.tab-link > :deep(.__text) {
    display: none;
  }
}

:root[dir='rtl'] {
  .lgv.tabgroup > .tabgroup-tabs {
    & > .tab-link__wrapper {
      $button-corner-length: 12px;
      clip-path: polygon($button-corner-length 0, 100% 0, 100% 100%, 0 100%, 0 $button-corner-length);
      padding-right: 0;
      padding-left: var(--lg-var-border-width);
    }
    & > .tab-link__wrapper:first-child > button.tab-link {
      padding-right: 0;
    }
    & > .tab-link__wrapper:last-child {
      padding-left: 0;
      clip-path: none;
    }

    & > button.tab-link {
      padding-left: 0;
      padding-right: 12px;
    }
  }
}
</style>
