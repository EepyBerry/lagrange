<template>
  <div id="header-nav">
    <LgvFloatingWrapper
      v-model="isNavMenuOpen"
      :anchor="{
        id: 'nav-menu-trigger',
        variant: 'icon',
        icon: 'material-symbols:menu',
        iconWidth: '1.5rem',
        a11yLabel: $t('a11y.action_nav_toggle'),
      }"
      :panel="{ id: 'nav-menu' }"
      placement="bottom-start"
      :middleware="[offset(8)]"
    >
      <div id="nav-menu">
        <LgvLink
          id="nav-link-codex"
          variant="dark"
          link-type="internal"
          icon="material-symbols:format-list-bulleted"
          icon-width="1.375rem"
          :href="uwuifyPath('/')"
        >
          {{ $t('codex.$title') }}
        </LgvLink>
        <LgvLink
          id="nav-link-editor"
          variant="dark"
          link-type="internal"
          icon="material-symbols:edit-document-outline"
          icon-width="1.375rem"
          :href="uwuifyPath('/planet-editor/new')"
        >
          {{ $t('editor.$title') }}
        </LgvLink>
      </div>
    </LgvFloatingWrapper>
    <div id="header-nav-logo-wrapper">
      <SVGAppLogoText />
    </div>
  </div>
</template>

<script setup lang="ts">
import SVGAppLogoText from '@components/global/svg/SVGAppLogoText.vue';
import { uwuifyPath } from '@core/extras.ts';
import { offset } from '@floating-ui/vue';
import LgvLink from '@lib/components/base/LgvLink.vue';
import LgvFloatingWrapper from '@lib/components/floating/LgvFloatingWrapper.vue';
import { ref, type Ref } from 'vue';

const isNavMenuOpen: Ref<boolean> = ref(false);
</script>

<style scoped lang="scss">
#header-nav {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 0.25rem;

  :deep(#nav-menu-trigger) {
    color: var(--lg-contrast);
    border-right: var(--lg-var-border-width) solid var(--lg-accent);
    padding: 0.5rem;
  }
  #header-nav-logo-wrapper {
    height: 100%;
    padding: 0 0.5rem;
    border-right: var(--lg-var-border-width) solid var(--lg-accent);
    display: flex;
    align-items: center;
  }
}
#nav-menu {
  z-index: 10;
  font-size: 0.875rem;
  box-shadow: 0 0 1rem var(--lg-black);
  a {
    border: none;
    justify-content: flex-start;
  }
}

:root[dir='rtl'] {
  #header-nav {
    :deep(#nav-menu-trigger) {
      border-right: none;
      border-left: var(--lg-var-border-width) solid var(--lg-accent);
    }
    #header-nav-logo-wrapper {
      border-right: none;
      padding: 0 0.375rem 0 0.75rem;
      border-left: var(--lg-var-border-width) solid var(--lg-accent);
    }
  }
}
</style>
