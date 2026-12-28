<template>
  <dialog ref="dialog" @abort="close" :class="{ warn: isWarn }">
    <span class="deco" aria-hidden="true" />
    <span class="deco" aria-hidden="true" />
    <span class="deco" aria-hidden="true" />
    <div>
      <section class="dialog-header">
        <h2 v-if="showTitle" class="dialog-title">
          <slot name="title">DIALOG_TITLE</slot>
        </h2>
        <span v-else class="filler" />
        <div v-if="closeable" class="dialog-close-anchor">
          <LgvButton
            :tabindex="dialog?.open ? '0' : undefined"
            variant="icon"
            class="dialog-close"
            icon="material-symbols:close"
            icon-width="1.75rem"
            :a11y-label="$t('a11y.action_close_dialog')"
            @click="close"
          />
        </div>
      </section>
      <section class="dialog-content" tabindex="-1">
        <div class="dialog-content__layout">
          <span class="dialog-content__spacing" v-if="showSpacing" />
          <div class="dialog-content__main" :style="{ gridColumn: showSpacing ? '2' : 'span 2' }">
            <slot name="content">DIALOG_CONTENT</slot>
          </div>
        </div>
      </section>
      <section v-if="showActions" class="dialog-actions">
        <slot name="actions">DIALOG_ACTIONS</slot>
      </section>
    </div>
  </dialog>
</template>

<script setup lang="ts">
import type { LgvDialogExposes } from '@lib/components/base/LgvDialog.types.ts';
import { useEventListener } from '@vueuse/core';
import { onMounted, ref, useTemplateRef } from 'vue';

const dialog = useTemplateRef('dialog');

const ignoresNativeEvents = ref(false);
const handleCancel = (evt: Event) => {
  evt.preventDefault();
  if (ignoresNativeEvents.value) {
    return;
  }
  close();
};
const handleClick = (evt: Event) => {
  if (!$props.preventClickClose && evt.target === dialog.value) {
    close();
  }
};

const $emit = defineEmits(['mounted', 'open', 'close']);
defineExpose<LgvDialogExposes>({ open, close, ignoreNativeEvents, isOpen: dialog.value?.open ?? false });

const $props = defineProps<{
  showSpacing?: boolean;
  showTitle?: boolean;
  showActions?: boolean;
  closeable?: boolean;
  preventClickClose?: boolean;
  isWarn?: boolean;
}>();

useEventListener('click', handleClick);
useEventListener('cancel', handleCancel);

onMounted(() => $emit('mounted'));

function open() {
  dialog.value?.showModal();
  $emit('open');
}
function close() {
  dialog.value?.close();
  $emit('close');
}

function ignoreNativeEvents(enabled: boolean) {
  ignoresNativeEvents.value = enabled;
}
</script>

<style scoped lang="scss">
dialog,
dialog::backdrop {
  overflow: hidden;
  overscroll-behavior: contain;
}
dialog[open] {
  $outer-corner-length: 18px;
  $inner-corner-length: 21px;
  position: fixed;
  overflow: hidden;
  padding: var(--lg-var-border-width);
  margin: auto;

  border: none;
  color: var(--lg-text);
  background: var(--lg-accent);
  clip-path: polygon(
    0 $outer-corner-length,
    $outer-corner-length 0,
    100% 0,
    100% calc(100% - $outer-corner-length),
    calc(100% - $outer-corner-length) 100%,
    0 100%
  );

  display: flex;
  flex-direction: column;

  .deco {
    background: var(--lg-accent);
  }

  .dialog-close-anchor {
    z-index: 1;
    padding-left: 2px;

    display: flex;
    align-items: center;
    justify-content: flex-end;
    background: var(--lg-accent);
    clip-path: polygon(0 0, 100% 0, 100% 100%, 10px 100%, 0 calc(100% - 10px));

    button.dialog-close:hover,
    button.dialog-close:focus {
      iconify-icon {
        transform: scale(1.125);
      }
    }
  }

  & > div {
    height: 100%;
    background: var(--lg-primary);
    clip-path: inherit;

    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 0;

    .dialog-header {
      font-weight: 700;
      color: var(--lg-text);

      display: flex;
      align-items: center;
      justify-content: space-between;

      .dialog-title {
        font-size: 1.25rem;
        text-transform: uppercase;
        padding: 0.5rem 4rem 0.5rem 0.75rem;
      }
    }

    .dialog-content {
      flex: 1;
      overflow-y: auto;

      background: var(--lg-panel);
      font-size: 1rem;

      display: flex;
      flex-direction: column;

      & > .dialog-content__layout {
        overflow: hidden;
        border-top: var(--lg-var-border-width) solid var(--lg-accent);

        display: grid;
        grid-template-columns: auto 1fr;

        & > .dialog-content__spacing {
          width: 20px;
          border-right: var(--lg-var-border-width) solid var(--lg-accent);
        }

        & > .dialog-content__main {
          position: relative;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
        }
      }
    }

    .dialog-actions {
      padding: 4px;
      border-top: var(--lg-var-border-width) solid var(--lg-accent);

      display: flex;
      justify-content: center;
      gap: 4px;
      & > :is(a, button) {
        flex-grow: 1;
      }
      & > :is(a, button):last-child {
        clip-path: polygon(0 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%);
      }
    }
  }
}

dialog[open]::backdrop {
  background: rgb(0 0 0 / 50%);
}

dialog[open].warn {
  background: var(--lg-warn);
  .deco {
    background: var(--lg-warn);
  }
  .dialog-close-anchor {
    background: var(--lg-warn);
    button.dialog-close {
      filter: drop-shadow(0 1px 1px var(--lg-warn-panel));
    }
  }
  & > div {
    background: var(--lg-warn-panel);
    .dialog-header,
    .dialog-actions {
      background: var(--lg-warn-panel);
      scrollbar-color: var(--lg-warn) var(--lg-warn-panel);
      border-color: var(--lg-warn);
    }
    .dialog-content {
      background: var(--lg-warn-dark);
      scrollbar-color: var(--lg-warn) var(--lg-warn-panel);
      border-color: var(--lg-warn);

      & > .dialog-content__layout {
        border-top: var(--lg-var-border-width) solid var(--lg-warn);
        & > .dialog-content__spacing {
          border-color: var(--lg-warn);
        }
      }
    }
  }
}

dialog[open] > .deco {
  z-index: 1;
  $height: 3px;
  position: absolute;
  top: 1px;
  left: 0;
  height: $height;
  width: 2rem;

  $leftmost-notch-clip: polygon(0 0, 100% 0, calc(100% - $height) 100%, 0 100%);
  $full-notch-clip: polygon(
    0 0,
    100% 0,
    100% calc(100% - $height),
    calc(100% - $height) 100%,
    $height 100%,
    0 calc(100% - $height)
  );

  &:first-child {
    left: 0.5rem;
    clip-path: $leftmost-notch-clip;
  }
  &:nth-child(2) {
    left: 3rem;
    clip-path: $full-notch-clip;
  }
  &:nth-child(3) {
    left: 5.5rem;
    clip-path: $full-notch-clip;
  }
}

@media screen and (max-width: 767px) {
  dialog[open] > div > .dialog-header > .dialog-title {
    font-size: 1.5rem;
  }
  dialog[open] > div > .dialog-content {
    font-size: 1rem;
  }
}
@media screen and (max-width: 567px) {
  dialog[open] {
    width: 100%;
    min-width: 0;

    .dialog-actions {
      flex-direction: column;
      gap: 1rem;
    }
  }
}

:root[dir='rtl'] {
  dialog[open] {
    $outer-corner-length: 18px;
    $inner-corner-length: 21px;
    clip-path: polygon(
      0 0,
      calc(100% - $outer-corner-length) 0,
      100% $outer-corner-length,
      100% 100%,
      $outer-corner-length 100%,
      0 calc(100% - $outer-corner-length)
    );

    .dialog-close-anchor {
      padding-left: 0;
      padding-right: 2px;
      clip-path: polygon(0 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%);
    }

    & > div {
      .dialog-header > .dialog-title {
        padding: 0.5rem 0.75rem 0.5rem 4rem;
      }
      .dialog-content > .dialog-content__layout > .dialog-content__spacing {
        border-right: none;
        border-left: var(--lg-var-border-width) solid var(--lg-accent);
      }
      .dialog-actions > :is(a, button):last-child {
        //clip-path: polygon(0 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%);
        clip-path: polygon(0 0, 100% 0, 100% 100%, 16px 100%, 0 calc(100% - 16px));
      }
    }
  }

  dialog[open] > .deco {
    $height: 3px;
    $rightmost-notch-clip: polygon(0 0, 100% 0, 100% 100%, $height 100%);
    &:first-child {
      left: unset;
      right: 0.5rem;
      clip-path: $rightmost-notch-clip;
    }
    &:nth-child(2) {
      left: unset;
      right: 3rem;
    }
    &:nth-child(3) {
      left: unset;
      right: 5.5rem;
    }
  }
}
</style>
