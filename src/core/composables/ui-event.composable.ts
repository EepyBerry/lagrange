import { ref } from 'vue';

type UIEventCallback<T = unknown> = (args: T) => void;

const eventGroups = ref(new Map<string, UIEventCallback[]>());

export function useUIEventEmitter<T = void>(groupId: string) {
  if (!eventGroups.value.has(groupId)) {
    eventGroups.value.set(groupId, []);
  }

  function emit(args: T) {
    const callbacks = eventGroups.value.get(groupId);
    if (callbacks) {
      callbacks.forEach((callback) => callback(args));
    } else {
      console.warn(`<Lagrange> UIEvent warning: no callbacks registered for event group: ${groupId}`, args);
    }
  }

  return { emit };
}

export function useUIEventListener<T = void>(groupId: string, callback: UIEventCallback<T>) {
  const callbacks = eventGroups.value.get(groupId);
  if (callbacks) {
    callbacks.push(callback as UIEventCallback);
  } else {
    eventGroups.value.set(groupId, [callback as UIEventCallback]);
  }
}
