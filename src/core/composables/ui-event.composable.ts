type UIEventCallback<T = unknown> = (args: T) => void;
class UIEventBus {
  static readonly EVENT_GROUPS = new Map<string, UIEventCallback[]>();
}

export function useUIEventEmitter<T = void>(groupId: string) {
  if (!UIEventBus.EVENT_GROUPS.has(groupId)) {
    UIEventBus.EVENT_GROUPS.set(groupId, []);
  }

  function emit(args: T) {
    const callbacks = UIEventBus.EVENT_GROUPS.get(groupId);
    if (callbacks) {
      callbacks.forEach((callback) => callback(args));
    } else {
      console.warn(`<Lagrange> UIEvent warning: no callbacks registered for event group: ${groupId}`, args);
    }
  }

  return { emit };
}

export function useUIEventListener<T = void>(groupId: string, callback: UIEventCallback<T>) {
  const callbacks = UIEventBus.EVENT_GROUPS.get(groupId);
  if (callbacks) {
    callbacks.push(callback as UIEventCallback);
  } else {
    UIEventBus.EVENT_GROUPS.set(groupId, [callback as UIEventCallback]);
  }
}
