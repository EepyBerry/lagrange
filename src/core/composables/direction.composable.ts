import { useMutationObserver } from '@vueuse/core';
import { ref, type Ref } from 'vue';

export type Direction = 'ltr' | 'rtl';
const direction: Ref<Direction> = ref((document.documentElement.getAttribute('dir') as Direction) ?? 'ltr');

useMutationObserver(
  document.documentElement,
  () => (direction.value = (document.documentElement.getAttribute('dir') as Direction) ?? 'ltr'),
  { attributeFilter: ['dir'] },
);

export function useDirection() {
  return direction;
}
