import type { DBCoreMutateRequest } from 'dexie';
import type { IDBKeyBinding, KeyBindingAction } from '@/dexie.config.ts';

export type RequestMutatorFn<T extends DBCoreMutateRequest> = (req: T) => void;

export function mutateDBCoreRequestOn<T extends DBCoreMutateRequest>(
  req: T,
  mutate: RequestMutatorFn<T>,
  predicate: boolean,
) {
  if (!predicate) return;
  mutate(req);
}

export function getKeybind(keybinds: IDBKeyBinding[], action: KeyBindingAction) {
  return keybinds.find((kb) => kb.action === action);
}
