import type { Middleware, Placement } from '@floating-ui/vue';
import type { MaybeRef } from 'vue';

export type LgvFloatingPanelExposes = {
  setPanelVisibility: (value: boolean) => void;
};

export type LgvFloatingPanelParams = {
  anchor?: MaybeRef;
  panelId: string;
  placement: Placement;
  middleware: Middleware[];
};
