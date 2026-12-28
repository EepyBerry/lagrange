<script setup lang="ts"></script>
<template>
  <footer>
    <div>
      <slot />
    </div>
  </footer>
</template>

<style scoped lang="scss">
footer {
  $flat-angle: 1.25rem;
  z-index: 10;
  position: fixed;
  bottom: -1px;
  right: -1px;
  padding: var(--lg-var-border-width) 0 0 var(--lg-var-border-width);

  background: var(--lg-accent);
  clip-path: polygon($flat-angle 0, 100% 0, 100% 100%, 0 100%);

  display: flex;
  align-self: center;
  align-items: center;
  justify-content: center;

  & > div {
    padding: 0.125rem 0.75rem 0.125rem $flat-angle;
    background: var(--lg-primary);
    clip-path: inherit;

    display: flex;
    align-self: center;
    align-items: center;
    justify-content: center;
    gap: 0.25rem;
  }
}

:root[dir='rtl'] {
  footer {
    $flat-angle: 1.25rem;
    right: unset;
    left: -1px;
    padding: var(--lg-var-border-width) var(--lg-var-border-width) 0 0;
    clip-path: polygon(0 0, calc(100% - $flat-angle) 0, 100% 100%, 0 100%);

    & > div {
      padding: 0.125rem $flat-angle 0.125rem 0.75rem;
    }
  }
}
</style>
